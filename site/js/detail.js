/* HomePlate: full-width game, team and player pages.

   A page is one "route": { kind: 'game' | 'team' | 'player', lg, id }. Routes live in the URL hash
   (#/game/nhl/401891810), so the browser's back button, a bookmark or a shared link all work, also from
   file:// and as a new-tab page. The routing is kept in three small functions (parse, hashOf, show) so a
   path-based router can call HP.detail.show(route) and HP.detail.hide() directly instead.

   Anything on the dashboard opens a page with a [data-nav="kind|lg|id"] attribute; this file handles the
   click. Pages link to each other the same way: a game to its teams, a team to its players and games. */
(function (HP) {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => HP.esc(s);
  const LG = (id) => HP.leagues[id];
  const KINDS = ['game', 'team', 'player', 'stats']; // stats: the id is ESPN's group ('defensive'), the address says what the tab does ('goalies')
  const KIND_LABEL = { game: 'Game', team: 'Team', player: 'Player', stats: 'Stats' };
  const ID_RE = /^[A-Za-z0-9_-]{1,24}$/;

  const st = { route: null, trail: [], token: 0, opener: null, scrollY: 0, timer: 0, dirty: false, boxTeam: '', plays: 'all', playsAll: false, open: new Set(), late: {}, tables: {}, shown: {}, pick: {}, fromDash: false, closing: false, going: null, up: null, refocus: '', finals: new Set(), down: null, arranging: false, sortable: null, missed: false, shotsOff: new Set() };

  /* ---------- routes ---------- */
  /** '#/team/nhl/29' → { kind: 'team', lg: 'nhl', id: '29' }, or null for anything that isn't a valid page. */
  function parse(hash) {
    const m = /^#\/([a-z]+)\/([a-z0-9]+)\/([^/]+)$/.exec(String(hash || ''));
    if (!m || !KINDS.includes(m[1]) || !Object.prototype.hasOwnProperty.call(HP.leagues, m[2]) || HP.leagues[m[2]].special || !ID_RE.test(m[3])) return null;
    if (m[1] === 'player' && HP.leagues[m[2]].noPlayers) return null;
    const id = m[1] === 'stats' ? LG(m[2]).statGroupFrom(m[3]) : m[3];
    return id ? { kind: m[1], lg: m[2], id } : null;
  }
  const hashOf = (r) => `#/${r.kind}/${r.lg}/${r.kind === 'stats' && LG(r.lg) && LG(r.lg).statSlug ? LG(r.lg).statSlug(r.id) : r.id}`;
  const same = (a, b) => !!a && !!b && a.kind === b.kind && a.lg === b.lg && a.id === b.id;

  /* The trail is the path to the open page: [{ kind, lg, id, name, d }], the open one last, where d is how many history entries
     that page sits above the one underneath the first page. Each page's history entry keeps its own copy, so Back, Forward and
     a reload all show the breadcrumb that belongs there. */
  const last = (trail) => trail[trail.length - 1];
  const current = () => last(st.trail);
  const isTrail = (t) => Array.isArray(t) && t.length > 0 && t.every((x) => x && parse(hashOf(x)) && Number.isInteger(x.d) && x.d >= 0);
  const savedTrail = (r) => {
    const s = history.state && history.state.hpPage;
    return s && isTrail(s.trail) && same(last(s.trail), r) ? s : null;
  };
  const copy = (trail) => trail.map((x) => Object.assign({}, x));
  function saveTrail() {
    if (!same(parse(location.hash), current())) return; // the address has moved on: that entry is not this page's
    try { history.replaceState(Object.assign({}, history.state, { hpPage: { trail: st.trail, fromDash: st.fromDash } }), '', hashOf(current())); } catch (e) { /* the breadcrumb still works until a reload */ }
  }
  /** The trail for a page about to be shown. A page already on the way here cuts the trail back to it, so it never loops. */
  function follow(r) {
    const saved = savedTrail(r);
    if (saved) { st.trail = copy(saved.trail); st.fromDash = !!saved.fromDash; return; }
    const from = st.route && current();
    const d = from ? from.d + 1 : st.fromDash ? 1 : 0;
    const at = st.trail.findIndex((x) => same(x, r));
    let before = at >= 0 ? st.trail.slice(0, at) : st.trail;
    // The team above a player reached directly is its parent, not a step further: going there takes the player's place.
    if (at < 0 && from && same(st.up, r)) before = [];
    // The stat tables are tabs of one page, not a path through several.
    if (at < 0 && from && r.kind === 'stats' && from.kind === 'stats' && from.lg === r.lg) before = before.slice(0, -1);
    const team = r.kind === 'team' && LG(r.lg).teamById(r.id);
    st.trail = before.concat({ kind: r.kind, lg: r.lg, id: r.id, name: at >= 0 ? st.trail[at].name : team ? team.name : '', d });
    saveTrail();
  }

  /** Go to a page (adds a history entry, so Back returns to where you were). */
  function open(kind, lg, id) {
    const r = { kind, lg, id: String(id) };
    if (!parse(hashOf(r))) return;
    if (same(r, st.route)) return;
    if (!st.route) { st.opener = document.activeElement; st.fromDash = true; }
    location.hash = hashOf(r); // the hashchange handler shows it
  }

  /** Leave the page and show the dashboard again. The history entries made on the way in are
      unwound, so the browser's Back button leaves the app's pages behind instead of reopening them. */
  function close() {
    if (!st.route) return;
    const { d } = current(), { going } = st;
    hide();
    if (going) { going.close = true; st.going = going; } else unwind(d); // a jump on its way lands first (in onHash), then the rest is unwound
  }
  function unwind(n) {
    if (n > 0) {
      st.closing = true;
      setTimeout(() => { st.closing = false; }, 600);
      history.go(-n);
    } else if (location.hash) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
  }

  /** Go back through history to the page this trail ends with. The jump finishes later (in onHash), so a second click before then is ignored. */
  function goTo(trail) {
    if (!isTrail(trail) || st.going) return;
    const going = st.going = { trail, fromDash: st.fromDash, close: false };
    const drop = () => { if (st.going === going) st.going = null; };
    setTimeout(() => { if (going.close) setTimeout(drop, 5000); else drop(); }, 600); // a close waits longer: a late jump must not reopen the page
    history.go(last(trail).d - current().d);
  }

  /* ---------- small helpers ---------- */
  const ui = () => HP.ui;
  const S = () => HP.settings.get();
  const dash = '–';
  const nav = (kind, lg, id, html, cls = '') => (kind === 'player' && LG(lg).noPlayers ? html : `<button type="button" class="dt-lnk ${cls}" data-nav="${esc(kind)}|${esc(lg)}|${esc(id)}">${html}</button>`);
  const heading = (t, right = '') => `<div class="card-h"><h2>${esc(t)}</h2>${right ? `<div class="right">${right}</div>` : ''}</div>`;
  const card = (t, body, right = '', cls = '') => `<section class="card dt-card ${cls}" aria-label="${esc(t)}">${heading(t, right)}${body}</section>`;
  const fail = (e) => `<div class="err">Couldn't load this right now (${esc((e && e.message) || 'network error')}). <button type="button" class="pill-btn" data-dact="retry">Try again</button></div>`;
  const fullKey = (lg, id) => `${lg}:gamefull14:${id}`; // the key gameFull (leagues/espn.js) saves a game page under
  const hidden = (g) => HP.hidesGame(g) && !ui().revealed.has(`${g.league}:${g.id}`) && (g.state === 'in' || g.state === 'post' || !!g.halted);
  const startsAt = (g) => { const d = new Date(g.date); return `${HP.fmtDayLabel(d)}, ${HP.fmtGameTime(g, ui().h24())}`; };

  function avatar(src, cls = '', eager = false) {
    const u = HP.safeUrl(src);
    return u ? `<img class="avatar ${cls}" src="${esc(u)}" alt=""${eager ? '' : ' loading="lazy"'} decoding="async">` : `<span class="avatar ${cls}"></span>`;
  }

  /** Names a table or its key on the page that is open, so a redraw keeps how it was sorted. */
  const tkey = (label) => { const r = st.route || {}; return `${r.kind}/${r.lg}/${r.id}/${label}`; }; // a part that loads late can be drawn after the page has closed, and is then dropped
  /** A table with a caption-less label; cells are already-escaped HTML. Its headings sort it, except the columns listed in `nosort`. */
  function table(label, heads, rows, cls = '', nosort = '') {
    return `<div class="st-wrap dt-scroll" tabindex="0" role="group" aria-label="${esc(label)}"><table class="st ${cls}" aria-label="${esc(label)}" data-sort="${esc(tkey(label))}" data-nosort="${nosort}"><thead><tr>${heads.map((h, i) => `<th${i === 0 ? ' scope="col"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  }

  /* ---------- injuries and contracts ---------- */
  const injuryChip = (i) => `<span class="chip ${/day-to-day|questionable|probable/i.test(i.status) ? 'warn' : 'loss'}">${esc(i.status)}</span>`;
  /** "Left Leg Achilles Tendinitis", "Lower Body" and the like: only what ESPN says. */
  const injuryWhat = (i) => [i.side, i.type, i.detail].filter(Boolean).join(' ');
  /** ESPN's estimate, shown only while it is still ahead. Read as a calendar day, so no time zone moves it. */
  function returnDay(i) {
    if (!i.returns) return '';
    const [y, m, d] = i.returns.split('-').map(Number);
    const day = new Date(y, m - 1, d);
    return day >= new Date(new Date().setHours(0, 0, 0, 0)) ? HP.fmtShortDate(day) : '';
  }
  const injuryRow = (lg, p, pic) => `<div class="dt-ld">${pic}<div class="grow">${nav('player', lg, p.id, esc(p.name))}<div class="t2">${esc([p.pos, injuryWhat(p.injury)].filter(Boolean).join(' · '))}</div></div>${injuryChip(p.injury)}</div>`;
  const facts = (list) => `<div class="dt-facts">${list.filter(([, v]) => v).map(([k, v]) => `<span class="stat"><b>${esc(v)}</b><small>${esc(k)}</small></span>`).join('')}</div>`;
  const money = (n) => (n >= 1e6 ? `$${+(n / 1e6).toFixed(2)}M` : `$${Math.round(n / 1000)}K`);

  /** The player's injury. ESPN's comment can give away a result, so spoiler-free mode holds it back with the other news. */
  function injuryCard(i, note, hide) {
    if (!i) return '';
    const said = i.comment && !hide && !(note && note.story.includes(i.comment.slice(0, 60))) ? `<p>${esc(i.comment)}</p>` : '';
    return card('Injury', `<div class="card-b">${facts([['Status', i.status], ['Reason', injuryWhat(i)], ['Expected return', returnDay(i)], ['Updated', i.date ? HP.fmtShortDate(new Date(i.date)) : '']])}${said}</div>`, '', 'dt-wide');
  }

  /** ESPN's "years left" means different things by league, so it is shown only where there is no "signed through" year. */
  function contractCard(c, sport) {
    if (!c) return '';
    const season = sport === 'basketball' ? `${c.season - 1}-${String(c.season).slice(-2)}` : String(c.season);
    return card('Contract', `<div class="card-b">${facts([[`${season} salary`, money(c.salary)], ['Signed through', c.signedThrough || ''], ['Years left', c.signedThrough ? '' : c.yearsLeft || '']])}</div>`, '', 'dt-wide');
  }

  /** Who is hurt, team by team, for a game that isn't over. ESPN's game feed can come with a team's list empty while that team's
      roster has the injuries, so the rosters (what the team pages read) are asked too, and the game feed adds anyone they don't name. */
  async function gameInjuries(L, g, listed, arrived) {
    const slow = [];
    const out = await Promise.all([g.away, g.home].map(async (t) => {
      // A slow roster must not hold the page back: it is drawn without it, and again (from the cache) when it arrives.
      const asked = L.roster(t.id).catch(() => []);
      const late = new Promise((ok) => setTimeout(ok, 4000, null));
      let roster = await Promise.race([asked, late]);
      if (!roster) { roster = []; slow.push(asked); }
      const said = (listed.find((x) => x.teamId === t.id) || { rows: [] }).rows; // says more about each injury than a roster does
      const rows = roster.filter((p) => p.injury && !said.some((q) => q.id === p.id));
      return { t, rows: said.concat(rows) };
    }));
    // One redraw, once every late roster is in (asking again while one is still on its way would fetch it twice).
    if (slow.length) Promise.all(slow).then((lists) => { if (lists.some((x) => x.length)) arrived(); });
    return out;
  }

  /* ---------- folded lists, team stats and moves ---------- */
  const LEADERS_SHOWN = 4;
  /* Hockey's penalty minutes are listed after goalie numbers in ESPN's feed: they move up beside plus/minus, and six categories show. */
  function teamLeaderOrder(list, sport) {
    if (sport !== 'hockey') return { list, shown: LEADERS_SHOWN };
    const pim = list.find((c) => c.key === 'penaltyMinutes');
    const rest = list.filter((c) => c !== pim);
    const at = rest.findIndex((c) => c.key === 'plusMinus');
    if (pim) rest.splice(at < 0 ? LEADERS_SHOWN - 1 : at + 1, 0, pim);
    return { list: rest, shown: 6 };
  }
  const moreButton = (k, more, less, cls = '') => `<div class="dt-more ${cls}"><button type="button" class="pill-btn" data-dact="more" data-v="${k}" aria-expanded="${st.open.has(k)}">${esc(st.open.has(k) ? less : more)}</button></div>`;
  /** "2026", or "2026-27" for the seasons that cross the new year (ESPN names those by the year they end). The WNBA plays within one year. */
  const seasonName = (year, lg) => ((LG(lg).sport === 'basketball' && lg !== 'wnba') || LG(lg).sport === 'hockey' ? `${year - 1}-${String(year).slice(-2)}` : String(year));

  function teamStatsCard(s, lg) {
    if (!s || !s.rows.length) return '';
    return card(`${s.season ? seasonName(s.season, lg) + ' ' : ''}team stats`, `<div class="card-b">${facts(s.rows.map((x) => [`${x.label}${x.rank ? ` · ${HP.ordinal(x.rank)}` : ''}`, x.value]))}<p class="muted dt-note">Ranks are out of ${esc(s.teams)} teams.</p></div>`, '', 'dt-wide');
  }
  function movesCard(list) {
    if (!list || !list.length) return '';
    return card('Transactions', `<div class="card-b">${list.map((x) => `<div class="dt-ld"><div class="grow">${esc(x.text)}<div class="t2">${esc(HP.fmtShortDate(new Date(x.date)))}</div></div></div>`).join('')}</div>`, '', 'dt-wide');
  }
  // Stat columns that say how games ended. ESPN writes a goalie's wins as WINS, and a pitcher's winning percentage as W%.
  const RESULT_COL = /^(W|WINS|L|LOSSES|T|OTL|W%)$/i;
  const RESULT_LABEL = /^(wins|losses|w-l|w%|w$|l$)/i; // league ranks: "W-L", "Wins-Losses-Overtime Losses"
  /** Season by season, past teams and awards. */
  function careerCards(c, lg, hide) {
    const tables = c.tables.map((t) => {
      // Won and lost columns are results too, like the splits' rows.
      const cols = t.labels.map((l, i) => [l, i]).filter(([l]) => !(hide && RESULT_COL.test(l)));
      const line = (season, team, stats, cls = '') => `<tr class="${cls}"><td class="team">${esc(season)}${team ? ` <span class="muted">${esc(team)}</span>` : ''}</td>${cols.map(([, i]) => `<td>${esc(stats[i] ?? '')}</td>`).join('')}</tr>`;
      const rows = t.rows.map((x) => line(x.season, x.team, x.stats)).concat(t.totals.length ? [line('Career', '', t.totals, 'dt-tot')] : []);
      return card(t.title, table(t.title, ['Season', ...cols.map(([l]) => esc(l))], rows) + HP.tables.legend(tkey(t.title), cols.map(([l, i]) => [l, (t.titles || [])[i]])), '', 'dt-wide');
    }).join('');
    const teams = c.history.length ? card('Teams', `<div class="card-b">${c.history.map((x) => `<div class="dt-ld"><div class="grow">${LG(lg).teamById(x.teamId) ? nav('team', lg, x.teamId, esc(x.name)) : esc(x.name)}</div><span class="muted">${esc(x.seasons)}</span></div>`).join('')}</div>`) : '';
    const awards = c.awards.length ? card('Awards', `<div class="card-b">${c.awards.map((x) => `<div class="dt-ld"><div class="grow">${esc(x.name)}<div class="t2">${esc(x.seasons.join(', '))}</div></div><span class="muted">${esc(x.count)}</span></div>`).join('')}</div>`) : '';
    return tables + teams + awards;
  }

  /** Fill a slot on the page just painted with cards that arrive later, unless the reader has moved on. */
  function fill(tok, sel, key, html) {
    const slot = tok === st.token && $(sel, $('#detail'));
    if (!slot) return;
    st.late[key] = html;
    const restore = holdPlace(slot);
    slot.innerHTML = html;
    HP.tables.enhance(slot);
    restore();
  }
  /** What a slot held last time, painted straight away on a redraw so the page doesn't shorten and then jump. */
  const kept = (key) => st.late[key] || '';

  /* ---------- page shell ---------- */
  /** The pages on the way here, as breadcrumbs. A player reached with none (a link, or from the dashboard) gets their team. */
  const CRUMBS_SHOWN = 3;
  function pathCrumbs(team) {
    const before = st.trail.slice(0, -1);
    if (!before.length) return team ? `<li>${nav('team', st.route.lg, team.id, esc(team.name), 'dt-cr')}</li>` : '';
    const from = Math.max(0, before.length - CRUMBS_SHOWN);
    // A phone has room for the nearest one only (see .dt-far in style.css).
    const crumb = (i, text, label = '') => `<li${i < before.length - 1 ? ' class="dt-far"' : ''}><button type="button" class="dt-cr" data-dact="crumb" data-v="${i}"${label}>${text}</button></li>`;
    return (from ? crumb(from - 1, '…', ' aria-label="Earlier pages"') : '') + before.slice(from).map((x, i) => crumb(from + i, esc(x.name || KIND_LABEL[x.kind]))).join('');
  }

  /** The page is a sheet on a darker backdrop (the dashboard is hidden underneath, not shown). Its top bar is a breadcrumb (Dashboard › League › the pages on the
      way here › this page) with a ✕ close button on the right; Escape or a click on the dimmed edge closes it too. `sub` is "League · Kind". */
  /** A square button in a page's top bar, like the ✕ beside it: an icon, with its name for screen readers and on hover. */
  const barBtn = (act, label, icon, attrs = '') => `<button type="button" class="icon-btn" data-dact="${act}" aria-label="${label}" title="${label}"${attrs}>${HP.icon(icon)}</button>`;
  const followBtn = (act, on) => barBtn(act, on ? 'Following' : 'Follow', on ? 'check' : 'add', ` aria-pressed="${on}"`);

  function shell(title, sub, accent, body, actions = '', team = null) {
    const [lgName, kind] = String(sub).split(' · ');
    const r = st.route;
    const from = (ui().page && ui().page()) || ''; // closing goes back to the Teams or Players page if that is where this was opened
    st.up = r && r.kind === 'player' && st.trail.length === 1 && team ? { kind: 'team', lg: r.lg, id: String(team.id) } : null;
    const q = from && ui().search ? ui().search() : ''; // and to the results, if this was found by searching there
    const crumbs = `<li><button type="button" class="dt-cr" data-dact="close">${from ? from + (q ? ` results for “${esc(q)}”` : '') : 'Dashboard'}</button></li>`
      + `<li>${r ? `<button type="button" class="dt-cr" data-dact="league" aria-label="${esc(lgName)} ${from ? `on the ${esc(from)} page` : 'tab'}">${esc(lgName)}</button>` : esc(lgName)}</li>`
      // Then the pages in between, and this one, named for what it is about.
      + (r ? pathCrumbs(team) : '')
      + (kind ? `<li aria-current="page">${esc((r && current().name) || kind)}</li>` : '');
    return `<div class="dt-sheet"><div class="dt-bar"><nav class="dt-crumbs" aria-label="Breadcrumb"><ol>${crumbs}</ol></nav><div class="dt-bar-r">${actions}<button type="button" class="icon-btn dt-exit" data-dact="close" aria-label="Close" title="Close (Esc)">${HP.icon('close')}</button></div></div>
      <div class="dt-body" style="--tc:${esc(accent)}"><h1 class="dt-title" id="dt-h" tabindex="-1">${esc(title)}</h1>${body}</div></div>`;
  }

  /** Where the keyboard is and how far things are scrolled inside the page, to put back after a redraw of the same page. */
  function holdPlace(el) {
    const f = document.activeElement;
    const attrs = f && f !== el && el.contains(f) ? ['data-dact', 'data-v', 'data-nav', 'data-tip', 'data-tsort', 'data-key', 'data-stpick', 'data-plmove', 'href'].filter((a) => f.hasAttribute(a)).map((a) => `[${a}="${CSS.escape(f.getAttribute(a))}"]`).join('') : '';
    const at = attrs ? $$(attrs, el).indexOf(f) : -1;
    // A scrolled box is found again by its card and its place in it: a new row elsewhere on the page doesn't move that.
    const boxes = () => $$('[aria-label]', el).flatMap((c) => $$('*', c).map((n, i) => [`${c.getAttribute('aria-label')}|${i}`, n]));
    const scrolled = new Map(boxes().filter(([, n]) => n.scrollLeft || n.scrollTop).map(([k, n]) => [k, [n.scrollLeft, n.scrollTop]]));
    // The stream sync form keeps what was typed in it.
    const sync = $$('.dt-sync [name]', el).map((n) => [n.name, n.value, n === f]);
    return () => {
      sync.forEach(([name, value, focused]) => { const n = $(`.dt-sync [name="${name}"]`, el); if (!n) return; n.value = value; if (focused) n.focus({ preventScroll: true }); });
      if (scrolled.size) boxes().forEach(([k, n]) => { const at = scrolled.get(k); if (at) [n.scrollLeft, n.scrollTop] = at; });
      const again = at >= 0 && $$(attrs, el)[at];
      if (again) again.focus({ preventScroll: true });
    };
  }

  /** `keep`: a timed refresh that changed nothing leaves the page alone, so focus and scrolled tables stay put. */
  function paint(html, focus, keep) {
    const el = $('#detail');
    if (keep && html === st.html) return;
    if (keep && st.arranging) { st.missed = true; return; } // asked for before rearrange mode: drawn when it ends, not under a drag
    st.html = html;
    const restore = focus ? () => {} : holdPlace(el);
    el.innerHTML = html;
    HP.tables.enhance(el);
    if (st.arranging) decorate();
    restore();
    if (focus) { const h = $('#dt-h', el); if (h) h.focus({ preventScroll: true }); }
    if (st.refocus) { const b = $(st.refocus, el); st.refocus = ''; if (b) b.focus({ preventScroll: true }); } // a button that repainted the page keeps focus
  }

  /* ---------- show / hide ---------- */
  function show(r, opts = {}) {
    // A timed redraw would pull the form out from under someone typing the time on their stream, or a card from under a drag.
    if (opts.timer && st.syncOpen && same(st.route, r) && $('#detail .dt-sync')) return;
    if (opts.timer && st.arranging && same(st.route, r)) { st.missed = true; return; } // made up for when rearrange mode ends
    if (st.arranging && !same(st.route, r)) stopArranging();
    const first = !st.route;
    if (first) st.scrollY = window.scrollY;
    if (!opts.refresh) {
      if (!same(st.route, r)) { st.plays = 'all'; st.playsAll = false; st.shotsOff.clear(); st.open.clear(); st.late = {}; st.syncOpen = false; } // a new page starts with the plain play list, and everything folded
      follow(r);
    }
    st.route = r;
    const tok = ++st.token;
    clearInterval(st.timer);
    document.body.classList.add('has-detail'); ui().syncScreen();
    $('.wrap').hidden = true;
    const box = $('#detail');
    box.hidden = false;
    if (!opts.refresh) {
      paint(shell('Loading…', `${LG(r.lg).name} · ${KIND_LABEL[r.kind]}`, '#667085', '<div class="dt-load">' + ui().skeleton(4) + '</div>'), false);
      window.scrollTo(0, 0);
      ui().enter(box);
    }
    const ctx = { r, tok, L: LG(r.lg) };
    const draw = r.kind === 'game' ? drawGame : r.kind === 'team' ? drawTeam : r.kind === 'player' ? drawPlayer : drawStats;
    if (!opts.refresh) { st.painted = false; st.fails = 0; }
    st.loading = draw(ctx, opts.refresh, opts.timer).then(() => { if (tok === st.token) st.painted = true; }, (e) => {
      if (tok !== st.token) return;
      if (opts.timer && r.kind !== 'player') { // a failed timed refresh keeps the page that is showing and tries again later
        st.timer = setInterval(() => { if (!document.hidden && st.route && same(st.route, r) && S().autoRefresh) show(r, { refresh: true, timer: true }); }, 30000);
        return;
      }
      paint(shell('Not available', `${LG(r.lg).name} · ${KIND_LABEL[r.kind]}`, '#667085', `<div class="card dt-card">${fail(e)}<div class="empty">This ${r.kind === 'stats' ? 'table' : esc(r.kind)} could not be loaded.</div></div>`), true);
    });
  }

  function hide(opts = {}) {
    if (!st.route) return;
    stopArranging();
    st.route = null; st.trail = []; st.up = null; st.going = null; st.token++; st.finals.clear(); st.syncOpen = false; st.plays = 'all'; st.playsAll = false; st.shotsOff.clear(); st.open.clear(); st.late = {}; st.tables = {}; st.shown = {}; st.fromDash = false;
    clearInterval(st.timer);
    document.body.classList.remove('has-detail'); ui().syncScreen();
    $('#detail').hidden = true;
    $('#detail').textContent = '';
    $('.wrap').hidden = false;
    if (!opts.keepScroll) ui().enter($('.wrap')); // leaving for a tab fades that tab in itself
    window.scrollTo(0, opts.keepScroll ? 0 : st.scrollY);
    ui().showTitle();
    ui().drawHeld();
    if (st.dirty) { st.dirty = false; ui().renderAll(); }
    const o = st.opener; st.opener = null;
    if (!opts.noFocus && o && document.body.contains(o) && o.focus) {
      // The Scoreboard button is put away with full screen: hand focus to the full screen button instead.
      (o.closest('#screen-view[hidden]') ? $('#full-screen') : o).focus({ preventScroll: true });
    }
  }

  /** Leave the page because something else took over (a header tab was chosen): the new address is its own
      history entry, so nothing is unwound, and focus stays where the user just clicked. */
  function leave() { hide({ noFocus: true, keepScroll: true }); }

  /** Names the open page in the browser tab and in the breadcrumb. Call it before painting. */
  function setTitle(t) {
    st.title = `${t} · HomePlate`; document.title = st.title;
    if (current() && current().name !== t) { current().name = t; saveTrail(); }
  }

  /* ---------- arranging team and player pages ----------
     Each part of the page is a block. Its order, width and whether it shows are saved for the page kind and sport, so changing one
     hockey team page changes them all. Outside rearrange mode a block draws no box of its own (see .dt-block in style.css). */
  const layoutKeyOf = (r) => `${r.kind}:${LG(r.lg).sport}`;
  function pageLayout(r) {
    const saved = S().pageLayouts[layoutKeyOf(r)] || {};
    const usual = Object.keys(HP.PAGE_BLOCKS[r.kind]);
    const order = [...(saved.order || [])];
    // A part the saved order doesn't know yet goes after the one that usually comes before it.
    usual.forEach((id, i) => { if (!order.includes(id)) order.splice(i ? order.indexOf(usual[i - 1]) + 1 : 0, 0, id); });
    return { order, hidden: new Set(saved.hidden || []), width: saved.width || {} };
  }
  const widthOf = (r, p, id) => p.width[id] || (HP.PAGE_BLOCKS[r.kind][id][1] ? 'full' : 'half');
  function blocks(r, html) {
    const p = pageLayout(r);
    return p.order.map((id) => `<div class="dt-block" data-block="${id}" data-width="${widthOf(r, p, id)}"${p.width[id] ? ` data-set="${p.width[id]}"` : ''}${p.hidden.has(id) ? ' data-off' : ''}>${html[id] || ''}</div>`).join('');
  }
  const pagesName = (r) => `every ${LG(r.lg).sport} ${r.kind} page`;
  const blockEl = (id) => $(`#detail .dt-block[data-block="${id}"]`);

  /** Bring the blocks on the page in line with the saved layout, without fetching or redrawing their cards. */
  function applyLayout() {
    const r = st.route, grid = $('#detail .dt-grid'), p = pageLayout(r);
    if (!grid) return;
    p.order.forEach((id) => {
      const el = blockEl(id);
      grid.appendChild(el);
      el.dataset.width = widthOf(r, p, id);
      if (p.width[id]) el.dataset.set = p.width[id]; else delete el.dataset.set;
      el.toggleAttribute('data-off', p.hidden.has(id));
    });
    decorate();
  }
  function saveLayout(patch) {
    const r = st.route, p = pageLayout(r), all = Object.assign({}, S().pageLayouts);
    all[layoutKeyOf(r)] = Object.assign({ order: p.order, hidden: [...p.hidden], width: p.width }, patch);
    HP.settings.set({ pageLayouts: all });
  }
  /** The controls of rearrange mode, added over the painted page (again after every redraw of it). */
  function decorate() {
    const grid = $('#detail .dt-grid');
    if (!grid) return;
    $('#detail').classList.add('arranging');
    const r = st.route, p = pageLayout(r), names = HP.PAGE_BLOCKS[r.kind];
    $$('.pl-tray, .pl-bar, .pl-empty', $('#detail')).forEach((x) => x.remove());
    const off = p.order.filter((id) => p.hidden.has(id));
    grid.insertAdjacentHTML('beforebegin', `<div class="pl-tray" role="group" aria-label="Rearrange this page"><p>Changes apply to ${esc(pagesName(r))}.</p>
      <div class="pl-acts">${off.map((id) => `<button type="button" class="pill-btn" data-dact="pl-show" data-v="${id}">${HP.icon('add')} ${esc(names[id][0])}</button>`).join('')}<button type="button" class="btn" data-dact="pl-reset">Reset</button><button type="button" class="btn primary" data-dact="pl-done">Done</button></div></div>`);
    p.order.forEach((id) => {
      const el = blockEl(id), n = esc(names[id][0]), full = widthOf(r, p, id) === 'full';
      el.insertAdjacentHTML('afterbegin', `<div class="pl-bar"><button type="button" class="edit-handle" data-plmove="${id}" aria-label="Move ${n} (arrow keys)" title="Drag to move, or use the arrow keys">${HP.icon('drag')}</button><b>${n}</b>
        <span class="right"><button type="button" class="icon-btn sm pl-width" data-dact="pl-width" data-v="${id}" aria-pressed="${full}" aria-label="${full ? `Make ${n} half width` : `Show ${n} full width`}" title="${full ? 'Half width' : 'Full width'}">${HP.icon(full ? 'shrink' : 'expand')}</button>
        <button type="button" class="icon-btn sm" data-dact="pl-hide" data-v="${id}" aria-label="Hide ${n}" title="Hide">${HP.icon('close')}</button></span></div>`);
      el.insertAdjacentHTML('beforeend', '<p class="pl-empty muted">Nothing to show on this page.</p>');
    });
    bindDrag(grid);
  }
  function bindDrag(grid) {
    if (st.sortable && st.sortable.el === grid) return;
    if (st.sortable) { st.sortable.destroy(); st.sortable = null; }
    if (!window.Sortable) { // the arrow keys work meanwhile
      HP.loadScript('vendor/sortable.min.js').then(() => { const g = $('#detail .dt-grid'); if (st.arranging && g) bindDrag(g); }, () => {});
      return;
    }
    st.sortable = window.Sortable.create(grid, {
      draggable: '.dt-block', animation: 150, ghostClass: 'drag-ghost', chosenClass: 'drag-chosen', forceFallback: true, fallbackClass: 'drag-float',
      delay: 220, delayOnTouchOnly: true, filter: 'button:not(.edit-handle)', preventOnFilter: false,
      onEnd: () => { if (st.arranging) saveLayout({ order: $$('#detail .dt-grid > .dt-block').map((x) => x.dataset.block) }); },
    });
  }
  function stopArranging() {
    if (!st.arranging) return;
    st.arranging = false; st.missed = false;
    if (st.sortable) { st.sortable.destroy(); st.sortable = null; }
    $('#detail').classList.remove('arranging');
    $$('.pl-tray, .pl-bar, .pl-empty', $('#detail')).forEach((x) => x.remove());
    ui().syncScreen();
  }
  function setArranging(on) {
    const r = st.route;
    if (!on) {
      const missed = st.arranging && st.missed;
      stopArranging();
      if (missed) show(r, { refresh: true, timer: true }); // a redraw that fell due while rearranging
      return;
    }
    if (!r || (r.kind !== 'team' && r.kind !== 'player')) return;
    st.arranging = true;
    decorate();
    ui().syncScreen();
    const h = $('#detail .pl-tray');
    if (h) h.scrollIntoView({ block: 'nearest' });
  }
  const focusOn = (sel) => { const x = $(sel, $('#detail')); if (x) x.focus({ preventScroll: true }); };
  /** The arrow keys on a handle: one place earlier or later among the parts that show. */
  function moveBlock(id, step) {
    const p = pageLayout(st.route), shown = p.order.filter((x) => !p.hidden.has(x));
    const next = shown[shown.indexOf(id) + step];
    if (!next) return;
    const order = p.order.filter((x) => x !== id);
    order.splice(order.indexOf(next) + (step > 0 ? 1 : 0), 0, id);
    saveLayout({ order });
    applyLayout();
    focusOn(`[data-plmove="${id}"]`);
    blockEl(id).scrollIntoView({ block: 'nearest' });
  }
  function arrangeAction(a, id) {
    const r = st.route, p = pageLayout(r);
    if (a === 'pl-done') { setArranging(false); const b = document.querySelector('#edit-layout'); if (b) b.focus({ preventScroll: true }); return; }
    if (a === 'pl-reset') {
      const key = layoutKeyOf(r), mine = S().pageLayouts[key], all = Object.assign({}, S().pageLayouts);
      delete all[key];
      HP.settings.set({ pageLayouts: all });
      applyLayout();
      focusOn('[data-dact="pl-reset"]');
      // Undo gives back only the layout that was reset: another page's may have changed since.
      ui().toast(`Reset ${pagesName(r)}`, () => { const now = Object.assign({}, S().pageLayouts); if (mine) now[key] = mine; else delete now[key]; HP.settings.set({ pageLayouts: now }); if (st.arranging) applyLayout(); else if (st.route) show(st.route, { refresh: true }); }, 'Undo', true);
      return;
    }
    if (a === 'pl-width') {
      const next = widthOf(r, p, id) === 'full' ? 'half' : 'full', width = Object.assign({}, p.width, { [id]: next });
      if (next === (HP.PAGE_BLOCKS[r.kind][id][1] ? 'full' : 'half')) delete width[id]; // back to usual, which can mix widths (career)
      saveLayout({ width });
    }
    else if (a === 'pl-hide') { p.hidden.add(id); saveLayout({ hidden: [...p.hidden] }); }
    else { p.hidden.delete(id); saveLayout({ hidden: [...p.hidden] }); }
    applyLayout();
    focusOn(a === 'pl-hide' ? `[data-dact="pl-show"][data-v="${id}"]` : a === 'pl-show' ? `[data-plmove="${id}"]` : `[data-dact="pl-width"][data-v="${id}"]`);
  }

  /* ================================================================ GAME */
  /* ---------- syncing a live game to a stream ---------- */
  const syncWord = (L) => ({ football: 'quarter', hockey: 'period', soccer: 'half', baseball: 'inning' })[L.sport] || (L.periods === 2 ? 'half' : 'quarter');
  /** The page's answer as the feed has it now, not as the stream shows it. */
  const feedNow = (r) => HP.cache.latest(fullKey(r.lg, r.id));
  /** Offered for a game in progress, one that ended within the half hour, and any game already synced. */
  function canSync(r) {
    const d = feedNow(r), tl = d && d.timeline;
    if (HP.sync.lag(r.lg, r.id)) return true;
    return !!tl && tl.length > 0 && (d.game.state === 'in' || (d.game.state === 'post' && Date.now() - tl[tl.length - 1].w < 30 * 60000));
  }
  function behind(ms) {
    const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} s`;
  }
  // A synced game's clock counts along with the stream between redraws.
  setInterval(() => {
    const el = st.route && !document.hidden && $('#detail [data-sclock]');
    const text = el && HP.sync.statusNow(st.route.lg, st.route.id);
    if (text && text !== el.textContent) el.textContent = text;
  }, 1000);
  /** The form, filled in with the moment the page is showing. */
  function syncForm(L, g) {
    const ball = L.sport === 'baseball', now = Math.min(g.period || 1, 40);
    // A fixed number of overtimes or extra innings: the feed's own would say what the stream hasn't reached.
    const last = Math.max(now, L.periods + ({ baseball: 9, soccer: 2 }[L.sport] || 7));
    const name = (i) => (i <= L.periods || ball ? `${HP.ordinal(i)} ${syncWord(L)}` : L.periodLabel(i - 1));
    const options = (list, chosen) => list.map(([v, label]) => `<option value="${v}"${String(v) === String(chosen) ? ' selected' : ''}>${esc(label)}</option>`).join('');
    const sel = (name2, label, list, chosen) => `<label>${label}<select class="input" name="${name2}">${options(list, chosen)}</select></label>`;
    const num = (name2, label, value, max) => `<label>${label}<input class="input" type="number" inputmode="numeric" name="${name2}" min="0" max="${max}" step="1" value="${value}"></label>`;
    const periods = sel('period', ball ? 'Inning' : 'Period', Array.from({ length: last }, (_, i) => [i + 1, name(i + 1)]), now);
    let rest;
    if (ball) {
      const outs = Number((String(g.situation || '').match(/^(\d) out/) || [])[1]) || 0;
      rest = sel('half', 'Half', [['top', 'Top'], ['bottom', 'Bottom']], /^bot|^end/i.test(g.status) ? 'bottom' : 'top') + sel('outs', 'Outs', [[0, '0'], [1, '1'], [2, '2']], Math.min(outs, 2));
    } else {
      const m = /^(?:(\d+):)?(\d+)/.exec(g.clock || '');
      const soccer = L.sport === 'soccer';
      rest = num('min', 'Minutes', m ? (soccer ? parseInt(g.clock, 10) : Number(m[1]) || 0) : 0, soccer ? 150 : 20) + num('sec', 'Seconds', !soccer && m ? Number(m[2]) : 0, 59);
    }
    return `<form class="dt-sync" data-sync><p>What does the game ${ball ? 'show' : 'clock show'} on your stream?</p><div class="dt-sync-f">${periods}${rest}</div>
      <div class="dt-sync-b"><button type="submit" class="pill-btn on">Sync</button><button type="button" class="pill-btn" data-dact="sync">Cancel</button></div></form>`;
  }
  /** Under the clock of a synced game: how far behind it is, and the way back. */
  function syncNote(r) {
    const lag = HP.sync.lag(r.lg, r.id);
    return lag ? `<div class="dt-synced" role="status">${HP.icon('schedule')}<span>Synced to your stream, ${behind(lag)} behind live.</span><button type="button" class="pill-btn" data-dact="sync-off">Back to live</button></div>` : '';
  }
  async function applySync(form) {
    const r = st.route, L = LG(r.lg), v = new FormData(form), n = Number(v.get('period'));
    const num = (k) => Math.max(0, Number(v.get(k)) || 0);
    const shown = L.sport === 'baseball' ? { n: n * 2 - (v.get('half') === 'bottom' ? 0 : 1), s: -num('outs') }
      : { n, s: (L.sport === 'soccer' ? -1 : 1) * (num('min') * 60 + num('sec')) };
    const button = $('button[type="submit"]', form); button.disabled = true;
    // The lag is measured against the plays as they are this moment.
    const asked = Date.now();
    HP.cache.expire((k) => k === fullKey(r.lg, r.id) || k.startsWith(`${r.lg}:sb:`));
    let d;
    const run = HP.cache.run();
    try { await L.gameFull(r.id, true, run); d = run.fellBack ? null : feedNow(r); } catch (e) { d = null; }
    if (!st.route || !same(st.route, r)) return;
    if (!d || !d.timeline || !d.timeline.length) { button.disabled = false; ui().toast("Couldn't get the plays to sync with. Try again."); return; }
    const lag = HP.sync.lagFor(d.timeline, shown, L.sport === 'baseball', asked);
    HP.sync.set(r.lg, r.id, lag, d.timeline, HP.isOver(d.game));
    st.syncOpen = false; st.dirty = true; st.refocus = '[data-dact="sync"]';
    if (!HP.sync.lag(r.lg, r.id)) ui().toast('Your stream is level with live');
    show(r, { refresh: true });
  }
  /* ---------- live details on the game card ---------- */
  /** The live scoreboard's copy of this game, which carries what the summary feed lacks (down and distance, timeouts, the count,
      the runners). Football and baseball only, and nothing that is slow, failed or saved from before. */
  async function liveField(L, g) {
    if (L.sport !== 'football' && L.sport !== 'baseball') return null;
    const run = HP.cache.run(), date = new Date(g.date);
    const day = await Promise.race([L.scoreboard(date, run).catch(() => []), new Promise((resolve) => setTimeout(resolve, 1500, []))]);
    const x = day.find((y) => y.id === g.id);
    // A copy that disagrees with the card about the score or period describes an earlier or later moment.
    const same = x && x.state === 'in' && x.period === g.period && x.away.score === g.away.score && x.home.score === g.home.score;
    return !run.fellBack && same ? x.field || null : null;
  }
  /** Timeouts left as three dashes, under a football team's name. */
  function timeoutMarks(t, n) {
    if (n == null) return '';
    return `<div class="dt-to" role="img" aria-label="${esc(`${t.name}: ${n} timeout${n === 1 ? '' : 's'} left`)}">${[0, 1, 2].map((i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>`;
  }
  const BALL = '<svg class="dt-ball" viewBox="0 0 24 16" role="img" aria-label="Has the ball"><ellipse cx="12" cy="8" rx="11" ry="7"/><path d="M8 8h8M10 6v4M12 6v4M14 6v4"/></svg>';
  function diamond(f) {
    const on = ['1st', '2nd', '3rd'].filter((_, i) => f.bases[i]);
    const base = (x, y, i) => `<rect class="${f.bases[i] ? 'on' : ''}" x="${x - 9}" y="${y - 9}" width="18" height="18" transform="rotate(45 ${x} ${y})"/>`;
    const count = f.balls != null && f.strikes != null ? `${f.balls}-${f.strikes}` : '';
    const outs = f.outs == null ? '' : `${f.outs} out${f.outs === 1 ? '' : 's'}`;
    return `<div class="dt-bases"><svg viewBox="0 0 80 52" role="img" aria-label="${esc(on.length ? 'Runners on ' + on.join(', ') : 'Bases empty')}">${base(60, 38, 0)}${base(40, 18, 1)}${base(20, 38, 2)}</svg>
      <div class="hero-sub">${esc([count && `${count} count`, outs].filter(Boolean).join(' · '))}</div></div>`;
  }
  /** What sits under the clock: the diamond, the down and distance, or the power play. Falls back to ESPN's own line. */
  function liveNow(g, L, f) {
    if (f && L.sport === 'baseball') return diamond(f);
    if (f && f.down) return `<div class="dt-down">${esc(f.down)}</div>${f.redZone ? '<span class="dt-badge">Red zone</span>' : ''}`;
    const pp = g.powerPlay, t = pp && [g.away, g.home].find((x) => x.id === pp.teamId);
    if (t) return `<div class="dt-badge dt-pp">${esc(t.abbr)} ${pp.extra > 1 ? 'two-man advantage' : 'power play'} · ${Math.floor(pp.seconds / 60)}:${HP.pad(pp.seconds % 60)}</div>`;
    return g.situation ? `<div class="hero-sub">${esc(g.situation)}</div>` : '';
  }
  /** The latest score in one line. */
  function lastScore(d, g, L) {
    const goal = d.goals[d.goals.length - 1];
    // Hockey and soccer have their own goal list, which leaves shootout attempts out; the play list does not.
    const x = goal || (L.sport === 'hockey' || L.sport === 'soccer' ? null : [...d.plays].reverse().find((p) => p.scoring));
    if (!x) return '';
    const t = x.teamId && L.teamById(x.teamId);
    const when = [x.period, x.clock].filter(Boolean).join(' ');
    return `<p class="dt-last"><b>Last score</b> ${t ? `<b>${esc(t.abbr)}</b> ` : ''}${esc(goal && x.scorer ? [x.scorer + (x.tally ? ` (${x.tally})` : ''), x.kind].filter(Boolean).join(' · ') : x.text)}${when ? ` <span class="muted">${esc(when)}</span>` : ''}</p>`;
  }
  /** Where the win probability stands now, as one thin bar split between the two colors. */
  function winNow(d, g) {
    const w = d.winProb;
    if (!w || !w.home.length) return '';
    const home = Math.round(w.home[w.home.length - 1]), away = 100 - home;
    return `<p class="dt-wplabel" aria-hidden="true">Win probability</p><div class="dt-wpnow" role="img" aria-label="${esc(`Win probability: ${g.away.abbr} ${away}%, ${g.home.abbr} ${home}%`)}"><span>${esc(g.away.abbr)} ${away}%</span>
      <span class="dt-wpbar"><i style="width:${away}%;background:${esc(ui().tc(g.away))}"></i><i style="width:${home}%;background:${esc(ui().tc(g.home))}"></i></span><span>${home}% ${esc(g.home.abbr)}</span></div>`;
  }

  function scoreBlock(g, side, f) {
    const t = g[side];
    const started = g.state === 'in' || g.state === 'post';
    const hide = hidden(g);
    const other = g[side === 'home' ? 'away' : 'home'];
    const lost = !hide && g.state === 'post' && (t.winner !== other.winner ? !t.winner : t.score < other.score);
    return `<div class="dt-side ${lost ? 'lost' : ''}" style="--tc:${esc(ui().tc(t))}">
      ${(() => { const inner = `${ui().logo(t, 'xl', true)}<span class="dt-tn">${t.rank ? `<span class="rank">${esc(t.rank)}</span>` : ''}${esc(t.name)}</span>`;
        // Teams ESPN has no page for (a small college on a big-school schedule) are shown, not linked.
        return LG(g.league).teamById(t.id) ? nav('team', g.league, t.id, inner, 'dt-team') : `<span class="dt-team dt-static">${inner}</span>`; })()}
      ${f && f.possession === t.id ? BALL : ''}${f && f.timeouts ? timeoutMarks(t, f.timeouts[side]) : ''}
      <small class="muted">${!hide && !(HP.hidesTeam(g.league, t.id) && !ui().revealed.has('sec:standings')) && t.record ? `${esc(t.record)}${g.neutral ? '' : ' · '}` : ''}${g.neutral ? '' : side === 'home' ? 'Home' : 'Away'}</small>
      ${started ? `<div class="dt-score">${hide ? '<span class="hidden-score">•</span>' : esc(t.score ?? 0)}</div>` : ''}
    </div>`;
  }

  /** Both sides' last 10 results, one row at the foot of the game card. The strips fill in after the page (fillForms). */
  function formRow(g) {
    const side = (k) => `<div class="dt-l10-side"><b>${esc(g[k].abbr)}</b><div class="dt-form" data-form="${k}">${kept(`form:${k}`)}</div></div>`;
    return `<div class="dt-l10"><span class="dt-l10-h">Last 10</span>${side('away')}${side('home')}</div>`;
  }

  function lineScore(g, L) {
    const n = Math.max(g.away.linescores.length, g.home.linescores.length);
    if (!n || L.sport === 'soccer') return '';
    const heads = ['<span class="sr-only">Team</span>', ...Array.from({ length: n }, (_, i) => esc(L.periodLabel(i, g))), 'T'];
    const row = (t) => `<tr><td class="team">${esc(t.abbr)}</td>${Array.from({ length: n }, (_, i) => `<td>${esc(t.linescores[i] ?? '')}</td>`).join('')}<td class="pts">${esc(t.score ?? '')}</td></tr>`;
    return table('Line score', heads, [row(g.away), row(g.home)], 'ls', heads.map((_, i) => i).join(' '));
  }

  /* Hockey's team stats come as loose counts in no useful order. Pairs that say one thing are joined (power play goals out of chances,
     faceoffs won with their share, penalty minutes with the number of penalties), and the headline numbers come first: a game's own
     counts, or before the start the season's numbers, scoring then defence then special teams. */
  const HOCKEY_ORDER = ['Shots', 'Faceoffs won', 'Power play', 'Penalty minutes', 'Hits', 'Blocked Shots', 'Takeaways', 'Giveaways', 'Short Handed Goals', 'Shootout Goals'];
  const HOCKEY_SEASON = ['Goals For per Game', 'Goals Against Average', 'Shots per Game', 'Shots Against per Game', 'Power Play Percentage', 'Penalty Kill Percentage',
    'Power Play Goals', 'Power Play Goals Against', 'Short Handed Goals', 'Short Handed Goals Against', 'Penalty Minutes'];
  function hockeyStats(stats) {
    const v = new Map(stats.map((x) => [x.label, x.value]));
    const out = new Map(stats.map((x) => [x.label, x]));
    const join = (from, to) => { if (!from.every((l) => v.has(l))) return; from.forEach((l) => out.delete(l)); out.set(to.label, to); };
    const goals = Number(v.get('Power Play Goals')), chances = Number(v.get('Power Play Opportunities'));
    join(['Power Play Goals', 'Power Play Opportunities'], { label: 'Power play', value: `${v.get('Power Play Goals')}/${v.get('Power Play Opportunities')}`, n: chances > 0 ? goals / chances : 0 });
    if (out.has('Power play')) out.delete('Power Play Percentage');
    join(['Faceoffs Won', 'Faceoff Win Percent'], { label: 'Faceoffs won', value: v.get('Faceoffs Won'), sub: `${Math.round(v.get('Faceoff Win Percent'))}%`, n: Number(v.get('Faceoff Win Percent')) });
    const pens = v.get('Total Penalties');
    join(['Penalty Minutes', 'Total Penalties'], { label: 'Penalty minutes', value: v.get('Penalty Minutes'), sub: `${pens} ${pens === '1' ? 'penalty' : 'penalties'}` });
    const order = v.has('Goals For per Game') ? HOCKEY_SEASON : HOCKEY_ORDER;
    const at = (x) => { const i = order.indexOf(x.label); return i < 0 ? order.length : i; };
    return [...out.values()].sort((a, b) => at(a) - at(b));
  }

  function compare(d, g) {
    const a = d.teamStats.find((x) => x.teamId === g.away.id);
    const h = d.teamStats.find((x) => x.teamId === g.home.id);
    if (!a || !h || !a.stats.length) return '';
    // Stats where the smaller number is the better one, by their whole label: "Turnover Points" or "Penalty Goals" must not match.
    const LOW_RE = /^(total |team )?(turnovers|penalties|penalty minutes|pim|giveaways|goals against average|shots against per game|power play goals against|short handed goals against|errors|(personal |technical |flagrant )?fouls( committed)?|offsides|fumbles lost|interceptions thrown|yellow cards|red cards)$/i;
    const num = (v) => {
      const s = String(v).replace(/,/g, '').trim();
      const tm = /^(\d+):(\d{2})$/.exec(s);
      if (tm) return Number(tm[1]) * 60 + Number(tm[2]);
      return /^[+-]?\d+(?:\.\d+)?%?$/.test(s) ? parseFloat(s) : NaN;
    };
    const hockey = LG(g.league).sport === 'hockey';
    const home = hockey ? hockeyStats(h.stats) : h.stats;
    const rows = (hockey ? hockeyStats(a.stats) : a.stats).map((x) => {
      const o = home.find((y) => y.label === x.label);
      if (!o) return '';
      if (x.label === 'Shootout Goals' && !Number(x.value) && !Number(o.value)) return '';
      const av = x.n ?? num(x.value), hv = o.n ?? num(o.value), low = LOW_RE.test(x.label);
      const cmp = Number.isFinite(av) && Number.isFinite(hv) && av !== hv ? (low ? av < hv : av > hv) : null;
      // Two bars grow out from the middle, the larger number's filling its half. The leader's is solid and the other's faded.
      const max = Math.max(av, hv, 0);
      const bar = (v, t, win) => `<i><i class="${win === false ? 'behind' : ''}" style="width:${max > 0 ? +(Math.max(v, 0) / max * 100).toFixed(1) : 0}%;--tc:${esc(ui().tc(t))}"></i></i>`;
      const bars = Number.isFinite(av) && Number.isFinite(hv) ? `<span class="dt-tale" aria-hidden="true">${bar(av, g.away, cmp)}${bar(hv, g.home, cmp === null ? null : !cmp)}</span>` : '';
      const value = (y, win) => `${win ? `<b>${esc(y.value)}</b>` : esc(y.value)}${y.sub ? `<small>${esc(y.sub)}</small>` : ''}`;
      return `<tr><td>${value(x, cmp === true)}</td><th scope="row" class="dt-mid">${esc(x.label)}${bars}</th><td>${value(o, cmp === false)}</td></tr>`;
    }).join('');
    const who = (t) => `<span class="dt-key" style="--tc:${esc(ui().tc(t))}">${esc(t.abbr)}</span>`;
    return `<div class="st-wrap" tabindex="0" role="group" aria-label="Team stats"><table class="st dt-cmp" aria-label="Team stats"><thead><tr><th scope="col">${who(g.away)}</th><th scope="col" class="dt-mid">Stat</th><th scope="col">${who(g.home)}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  /* ESPN's game leaders stop at goals, assists and points, so hockey's shots on goal, plus/minus and penalty minutes are added: from the
     box score once a game is on, and from each team's season leaders before it. Each is { key, label, column in the box score }. */
  const MORE_LEADERS = [['shots', 'Shots on goal', 'S'], ['plusMinus', 'Plus/Minus', '+/-'], ['penaltyMinutes', 'Penalty minutes', 'PIM']];
  const signed = (key, v) => (key === 'plusMinus' && Number(v) > 0 && !String(v).startsWith('+') ? `+${v}` : String(v));
  function boxLeaders(d, teamId) {
    const b = d.box.find((x) => x.teamId === teamId);
    if (!b) return [];
    return MORE_LEADERS.map(([key, label, col]) => {
      let best = 0, who = [];
      b.groups.forEach((grp) => {
        const i = grp.labels.indexOf(col);
        if (i < 0) return;
        grp.rows.forEach((p) => {
          const v = Number(p.stats[i]);
          if (v > best) { best = v; who = [p]; } else if (v === best && v > 0) who.push(p);
        });
      });
      return who.length ? { label: who.length > 1 ? `${label} · ${who.length} tied` : label, value: signed(key, best), id: who[0].id, name: who[0].name, headshot: who[0].headshot } : null;
    }).filter(Boolean);
  }
  const seasonLeaders = (list) => MORE_LEADERS.map(([key, label]) => {
    const c = list.find((x) => x.key === key), top = c && c.rows[0];
    return top ? { label, value: signed(key, top.value), id: top.id, name: top.name, headshot: top.headshot } : null;
  }).filter(Boolean);

  /** `season` holds each team's season leaders by team id, for a game that hasn't started. */
  function leadersCard(d, g, season = {}) {
    const hockey = LG(g.league).sport === 'hockey';
    const cols = [g.away, g.home].map((t) => {
      const l = d.leaders.find((x) => x.teamId === t.id);
      const more = !hockey ? [] : g.state === 'pre' ? season[t.id] || [] : boxLeaders(d, t.id);
      const cats = (l ? l.cats : []).concat(more);
      if (!cats.length) return '';
      return `<div class="dt-col"><h3>${esc(t.name)}</h3>${cats.map((c) => `<div class="dt-ld">${avatar(c.headshot, 'sm')}<div class="grow"><div class="t2">${esc(c.label)}</div><div class="t1">${c.id ? nav('player', g.league, c.id, esc(c.name)) : esc(c.name)}</div></div><b>${esc(c.value)}</b></div>`).join('')}</div>`;
    }).join('');
    return cols.trim() ? card('Game leaders', `<div class="dt-cols">${cols}</div>`) : '';
  }

  /** Before a hockey game, its season shots, plus/minus and penalty minutes leaders arrive after the page. A list that fails leaves its lines out. */
  function fillLeaders(tok, L, d, g) {
    if (L.sport !== 'hockey' || g.state !== 'pre') return;
    const list = (p) => p.catch(() => []);
    Promise.all([g.away, g.home].map((t) => Promise.all([list(L.leaders(t.id, HP.cache.run())), list(L.shotLeaders(t.id, HP.cache.run()))])
      .then(([top, shots]) => seasonLeaders(top.concat(shots))))).then(([away, home]) => {
      if (away.length || home.length) fill(tok, '.dt-leaders', 'leaders', leadersCard(d, g, { [g.away.id]: away, [g.home.id]: home }));
    }, () => {});
  }

  function scoringCard(d, g) {
    if (!d.goals.length) return '';
    const L = LG(g.league);
    const rows = d.goals.map((x) => {
      const t = x.teamId && L.teamById(x.teamId);
      return `<div class="goal"><span class="when">${esc(x.period || '')} ${esc(x.clock || '')}</span><span>${t ? `<b>${esc(t.abbr)}</b> ` : ''}${ui().goalBody(x)}</span><span class="scr">${esc(x.away)}–${esc(x.home)}</span></div>`;
    }).join('');
    return card('Scoring', `<div class="card-b dt-scoring">${rows}</div>`);
  }

  const PLAYS_SHOWN = 10;
  /* ---------- win probability ----------
     ESPN's chance that the home team wins after every play, as one line: the home team's color fills above the 50% line, the away team's below.
     Period starts are ticks along the bottom. Under the picture, a sentence says where it started and ended and where the biggest swing was. */
  const scoreText = (g, a, h) => (a == null || h == null ? '' : `${g.away.abbr} ${a}–${h} ${g.home.abbr}`);
  function winProbCard(d, g) {
    const w = d.winProb, n = w && w.home.length;
    if (!n) return '';
    const W = 600, H = 156, top = 4, plot = 130;
    const X = (i) => +(i / (n - 1) * W).toFixed(1), Y = (p) => +(top + (100 - p) / 100 * plot).toFixed(1);
    const mid = Y(50), pts = w.home.map((p, i) => `${X(i)},${Y(p)}`).join(' ');
    const home = esc(ui().tc(g.home)), away = esc(ui().tc(g.away));
    const ticks = w.breaks.map((b, k) => `<line class="wp-tick" x1="${X(b.i)}" x2="${X(b.i)}" y1="${top}" y2="${top + plot}"/>${k % Math.ceil(w.breaks.length / 12) === 0 || w.breaks.length <= 12 ? `<text class="wp-lbl" x="${Math.min(X(b.i) + 3, W - 34)}" y="${H - 2}">${esc(b.label.replace(/^Inning /, ''))}</text>` : ''}`).join('');
    const ylbl = `<text class="wp-lbl" x="3" y="${top + 10}">100%</text><text class="wp-lbl" x="3" y="${mid - 3}">50%</text><text class="wp-lbl" x="3" y="${top + plot - 2}">0%</text>`;
    let side = 0, flips = 0; // the favorite changes when the line crosses to the other side of 50% (touching 50% on the way counts)
    w.home.forEach((p) => { const s = p > 50 ? 1 : p < 50 ? -1 : 0; if (s && side && s !== side) flips++; if (s) side = s; });
    const first = w.home[0], last = w.home[n - 1], who = (p) => `${p >= 50 ? g.home.abbr : g.away.abbr} ${Math.round(p >= 50 ? p : 100 - p)}%`;
    const swingText = w.swing ? `Biggest swing: ${w.swing.delta > 0 ? g.home.abbr : g.away.abbr} up ${Math.abs(Math.round(w.swing.delta))} percentage points${w.swing.period ? ' in the ' + w.swing.period : ''}${w.swing.text ? ': ' + w.swing.text : ''}.` : '';
    const sw = w.swing ? `<circle class="wp-swing" cx="${X(w.swing.i)}" cy="${Y(w.home[w.swing.i])}" r="4.5"/>` : '';
    const text = `Win chance started at ${who(first)} and ${g.state === 'post' ? 'ended' : 'is now'} ${who(last)}. ${flips ? `The favorite changed ${flips} time${flips > 1 ? 's' : ''}.` : 'The favorite never changed.'} ${swingText}`.trim();
    const tips = w.home.map((p, i) => { const pl = w.points[i]; return { x: X(i), t: [who(p), pl && [[pl.period, pl.clock].filter(Boolean).join(' '), scoreText(g, pl.away, pl.home)].filter(Boolean).join(' · ')].filter(Boolean).join('\n') }; });
    return card('Win probability', `<div class="card-b wp-box"><svg class="wp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.home.abbr + ' win probability over the game. ' + text)}" ${HP.tipChart('wp', W, tips)}>
      <defs><clipPath id="wp-up"><rect x="0" y="0" width="${W}" height="${mid}"/></clipPath><clipPath id="wp-dn"><rect x="0" y="${mid}" width="${W}" height="${H}"/></clipPath></defs>
      <path d="M0 ${mid}L${pts.replace(/ /g, 'L')}L${W} ${mid}Z" fill="${home}" fill-opacity=".45" clip-path="url(#wp-up)"/><path d="M0 ${mid}L${pts.replace(/ /g, 'L')}L${W} ${mid}Z" fill="${away}" fill-opacity=".45" clip-path="url(#wp-dn)"/>
      ${ticks}<line class="wp-mid" x1="0" x2="${W}" y1="${mid}" y2="${mid}"/><polyline class="wp-line" points="${pts}"/>${ylbl}${sw}</svg>
      <p class="wp-key"><span><i class="wp-sw" style="background:${home}"></i>${esc(g.home.abbr)} favored (above the line)</span><span><i class="wp-sw" style="background:${away}"></i>${esc(g.away.abbr)} favored (below)</span></p>
      <p class="wp-sum">${esc(text)}</p></div>`, '', 'dt-wide');
  }

  /* ---------- scoring timeline ----------
     The score margin after every play that carries a score: a step line around zero, the home team's color above and the away team's below.
     Built from the play list the page already has (the last 400 plays and every scoring play), so it needs no feed of its own. */
  function timelineCard(d, g) {
    const plays = Array.isArray(d.plays) ? d.plays : [];
    const pts = [{ a: 0, h: 0, period: '' }];
    plays.forEach((p) => { if (p.away != null && p.home != null && (p.away !== pts[pts.length - 1].a || p.home !== pts[pts.length - 1].h)) pts.push({ a: p.away, h: p.home, period: p.period, clock: p.clock, text: p.text }); });
    if (pts.length < 4) return ''; // fewer than three scores: a line of the score would add nothing
    const n = pts.length, W = 600, H = 156, top = 6, plot = 124;
    const margins = pts.map((x) => x.h - x.a);
    const lo = Math.min(0, ...margins), hi = Math.max(0, ...margins), span = Math.max(hi - lo, 2);
    const L = LG(g.league);
    // Seconds played. ESPN's hockey clock counts up through a period; basketball and football clocks count down.
    const sport = L && ['hockey', 'basketball', 'football'].includes(L.sport) ? L.sport : '';
    const pLen = sport === 'football' ? 900 : sport === 'hockey' || (L && L.periods === 2) ? 1200 : L && (L.id === 'wnba' || L.id === 'ncaaw') ? 600 : 720;
    const otLen = sport === 'football' ? 600 : sport === 'hockey' ? 1200 : 300; // only the first hockey overtime can be shorter, and it starts at the same time
    const periodNo = (label) => { const m = String(label || '').match(/(?:(\d*)OT)|(\d+)/i); return !m ? NaN : m[2] ? Number(m[2]) : L.periods + (Number(m[1]) || 1); };
    const periodStart = (no) => (no <= L.periods ? (no - 1) * pLen : L.periods * pLen + (no - L.periods - 1) * otLen);
    const clockSec = (p) => {
      const cm = String(p.clock || '').match(/^(\d+):(\d{2})/), no = sport ? periodNo(p.period) : NaN;
      if (!cm || !Number.isFinite(no)) return NaN;
      const sec = Number(cm[1]) * 60 + Number(cm[2]), len = no > L.periods ? otLen : pLen;
      return periodStart(no) + (sport === 'hockey' ? Math.min(len, sec) : Math.max(0, len - sec));
    };
    const rawTs = pts.map((x, i) => (i === 0 ? 0 : clockSec(x)));
    const useClock = rawTs.every((v, i) => Number.isFinite(v) && (i === 0 || v >= rawTs[i - 1])) && rawTs[n - 1] > 0;
    const totalT = useClock ? rawTs[n - 1] : 1;
    const X = (i) => +(useClock ? rawTs[i] / totalT * W : i / (n - 1) * W).toFixed(1), Y = (m) => +(top + (hi - m) / span * plot).toFixed(1);
    const zero = Y(0);
    // a step line: hold each margin until the next score
    const path = margins.map((m, i) => `${i ? 'H' : 'M'}${X(i)}${i ? '' : ' '}${i ? 'V' : ''}${Y(m)}`).join('');
    const area = `M0 ${zero}${margins.map((m, i) => `${i ? `H${X(i)}` : ''}V${Y(m)}`).join('')}H${W}V${zero}Z`;
    const dots = pts.map((x, i) => (i ? `<circle cx="${X(i)}" cy="${Y(margins[i])}" r="3" fill="transparent"/>` : '')).join('');
    const yl = (v, y) => `<text class="wp-lbl" x="3" y="${y}">${v > 0 ? '+' + v : v}</text>`; // zero has its own label, on the line
    const ylbl = (hi ? yl(hi, top + 10) : '') + yl(0, Math.max(top + (hi ? 26 : 10), Math.min(top + plot - (lo ? 26 : 2), zero - 3))) + (lo ? yl(lo, top + plot - 2) : '');
    const home = esc(ui().tc(g.home)), away = esc(ui().tc(g.away));
    const ticks = []; let last = '', named = -Infinity;
    pts.forEach((x, i) => {
      if (!x.period || x.period === last) return; // the start, before any score, has no period
      last = x.period;
      const at = useClock ? +(periodStart(periodNo(x.period)) / totalT * W).toFixed(1) : X(i), lx = Math.min(at + 3, W - 40);
      ticks.push(`<line class="wp-tick" x1="${at}" x2="${at}" y1="${top}" y2="${top + plot}"/>`);
      if (lx - named < 46) return; // no room for its name beside the one before, at the size a phone draws it
      named = lx;
      ticks.push(`<text class="wp-lbl" x="${lx}" y="${H - 2}">${esc(x.period.replace(/ (Quarter|Period|Inning)$/, '').replace(/^Inning /, ''))}</text>`);
    });
    const big = (side) => { let best = 0, at = -1; margins.forEach((m, i) => { const v = side === 'h' ? m : -m; if (v > best) { best = v; at = i; } }); return best ? { by: best, period: pts[at].period } : null; };
    let side = 0, flips = 0; margins.forEach((m) => { const s = Math.sign(m); if (s && side && s !== side) flips++; if (s) side = s; });
    const parts = [['h', g.home.abbr], ['a', g.away.abbr]].map(([k, abbr]) => { const b = big(k); return b ? `${abbr}'s biggest lead was ${b.by}${b.period ? ' in the ' + b.period : ''}` : `${abbr} never led`; });
    const text = `${parts.join('. ')}. The lead changed hands ${flips} time${flips === 1 ? '' : 's'}.`;
    const tips = pts.slice(1).map((x, i) => ({ x: X(i + 1), t: [scoreText(g, x.a, x.h), [x.period, x.clock].filter(Boolean).join(' ')].filter(Boolean).join('\n') }));
    return card('Scoring timeline', `<div class="card-b wp-box"><svg class="wp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc('Score margin over the game. ' + text)}" ${HP.tipChart('tl', W, tips)}>
      <defs><clipPath id="tl-up"><rect x="0" y="0" width="${W}" height="${zero}"/></clipPath><clipPath id="tl-dn"><rect x="0" y="${zero}" width="${W}" height="${H}"/></clipPath></defs>
      <path d="${area}" fill="${home}" fill-opacity=".45" clip-path="url(#tl-up)"/><path d="${area}" fill="${away}" fill-opacity=".45" clip-path="url(#tl-dn)"/>
      ${ticks.join('')}<line class="wp-mid" x1="0" x2="${W}" y1="${zero}" y2="${zero}"/><path class="wp-line" d="${path}"/>${ylbl}${dots}</svg>
      <p class="wp-key"><span><i class="wp-sw" style="background:${home}"></i>${esc(g.home.abbr)} ahead (above the line)</span><span><i class="wp-sw" style="background:${away}"></i>${esc(g.away.abbr)} ahead (below)</span></p>
      <p class="wp-sum">${esc(text)}</p></div>`, '', 'dt-wide');
  }

  /* ---------- MLB spray chart ----------
     Where each ball in play landed (MLB's Statcast coordinates, home plate near the bottom middle), one field per team. Loaded only when the
     visitor asks: it is the one request to MLB's Stats API, and the page says so first. */
  const FIELD = '<path class="sm-line sm-board" d="M125.4 203.5L1.7 79.8A175 175 0 0 1 249.1 79.8Z"/><path class="sm-line" d="M125.4 203.5L150.9 178 125.4 152.5 99.9 178Z"/><circle class="sm-line" cx="125.4" cy="203.5" r="3"/>';
  function sprayField(hits, t) {
    const mark = (h) => {
      const tt = ` data-t="${esc([h.who, [h.event, h.dist ? Math.round(h.dist) + ' ft' : ''].filter(Boolean).join(' · '), [h.ev != null ? h.ev + ' mph' : '', h.la != null ? h.la + '° launch' : ''].filter(Boolean).join(' · ')].filter(Boolean).join('\n'))}"`;
      if (h.kind === 'hr') return `<circle class="sm-goal" cx="${h.x}" cy="${h.y}" r="4.6"${tt}/>`;
      if (h.kind === 'hit') return `<circle class="sm-dot" cx="${h.x}" cy="${h.y}" r="3.2"${tt}/>`;
      return `<path class="sm-miss" d="M${h.x - 2.6} ${h.y - 2.6}l5.2 5.2M${h.x + 2.6} ${h.y - 2.6}l-5.2 5.2"${tt}/>`;
    };
    const n = (k) => hits.filter((h) => h.kind === k).length;
    const hard = hits.filter((h) => h.ev != null).sort((a, b) => b.ev - a.ev)[0];
    const hitsN = n('hit') + n('hr');
    const text = `${t.abbr}: ${hits.length} balls in play, ${hitsN} hit${hitsN === 1 ? '' : 's'}, ${n('hr')} home run${n('hr') === 1 ? '' : 's'}.${hard ? ` Hardest hit: ${hard.ev} mph by ${hard.who}.` : ''}`;
    return `<figure class="sm-fig" style="--tc:${esc(ui().tc(t))}"><figcaption><b>${esc(t.abbr)}</b> <small class="muted">balls in play</small></figcaption>
      <svg class="sm-svg" viewBox="0 0 250 220" role="img" aria-label="${esc('Spray chart. ' + text)}" data-tip="marks" tabindex="0">${FIELD}${hits.map(mark).join('')}</svg><p class="sm-sum">${esc(text)}</p></figure>`;
  }
  function sprayCard(d, g) {
    if (d.synced || HP.sync.lag(g.league, g.id)) return ''; // its hits carry no times, so it can't be held back
    if (g.league !== 'mlb' || g.state === 'pre' || !HP.mlb) return '';
    st.sprayGame = g;
    const sp = st.spray && st.spray.key === `${g.league}:${g.id}` ? st.spray : null;
    const intro = `<p>Where each ball in play landed, from MLB's Statcast data. This asks MLB's Stats API (statsapi.mlb.com) for this one game; nothing about you is sent.</p>`;
    let body;
    // A live game moves on after the press, and MLB can be behind: asking again is the visitor's choice, like the first time.
    const again = '<button type="button" class="pill-btn" data-dact="spray-load">Check again</button>';
    const stale = !!sp && (g.state === 'in' || sp.state !== g.state);
    if (!sp || sp.status === 'error') body = `<div class="card-b">${sp ? '<p class="err" style="padding:0 0 8px">Couldn\'t load it right now.</p>' : ''}${intro}<button type="button" class="pill-btn" data-dact="spray-load">${sp ? 'Try again' : 'Load spray chart'}</button></div>`;
    else if (sp.status === 'loading') body = '<div class="card-b muted">Loading the spray chart…</div>';
    else if (!sp.data || !(sp.data.away.length + sp.data.home.length)) body = `<div class="card-b"><p class="muted">MLB has no hit locations for this game yet.</p>${again}</div>`;
    else body = `<div class="card-b"><div class="sm-grid">${sprayField(sp.data.away, g.away)}${sprayField(sp.data.home, g.home)}</div><p class="sm-key"><span><svg viewBox="0 0 8 8" aria-hidden="true"><circle class="sm-goal" cx="4" cy="4" r="3"/></svg> Home run</span><span><svg viewBox="0 0 8 8" aria-hidden="true"><circle class="sm-dot" cx="4" cy="4" r="2.2"/></svg> Hit</span><span><svg viewBox="0 0 8 8" aria-hidden="true"><path class="sm-miss" d="M1.5 1.5l5 5M6.5 1.5l-5 5"/></svg> Out</span></p><p class="note">Data from <a href="https://statsapi.mlb.com/" target="_blank" rel="noopener noreferrer">MLB's Stats API</a>.</p>${stale ? again : ''}</div>`;
    return card('Spray chart', body, '', 'dt-wide');
  }

  /* ---------- shot quality (hockey estimate) ----------
     Adds up HP.shotXg over each team's charted shots next to the goals actually scored. A rough estimate from distance and angle only (see js/util.js),
     so it sits low on the page and says so. */
  function qualityCard(d, g) {
    const L = LG(g.league), shots = Array.isArray(d.shots) ? d.shots : [];
    if (L.sport !== 'hockey' || shots.length < 10) return '';
    const rows = [g.away, g.home].map((t) => {
      const mine = shots.filter((s) => s.teamId === t.id);
      return { t, n: mine.length, xg: mine.reduce((a, s) => a + (s.en ? 0 : HP.shotXg(s.x, s.y)), 0), goals: mine.filter((s) => s.kind === 'goal').length };
    });
    if (!rows.every((r) => r.n)) return '';
    const top = Math.max(1, ...rows.map((r) => Math.max(r.xg, r.goals)));
    const bar = (r) => `<div class="xq-row" style="--tc:${esc(ui().tc(r.t))}"><b>${esc(r.t.abbr)}</b><span class="xq-bars" aria-hidden="true"><span class="xq-bar"><i style="width:${Math.max(1, Math.round(r.xg / top * 100))}%"></i></span><span class="xq-bar goals"><i style="width:${Math.round(r.goals / top * 100)}%"></i></span></span><span class="xq-num">${r.xg.toFixed(1)} expected, ${r.goals} scored<small class="muted"> from ${r.n} shots</small></span></div>`;
    const text = rows.map((r) => `${r.t.abbr}: ${r.xg.toFixed(1)} expected goals, ${r.goals} scored, from ${r.n} charted shots`).join('. ') + '.';
    return card('Shot quality (estimate)', `<div class="card-b"><div class="xq" role="img" aria-label="${esc(text)}">${rows.map(bar).join('')}</div><p class="xq-key"><span><i class="xq-sw"></i>Expected goals</span><span><i class="xq-sw goals"></i>Goals scored</span></p>
      <p class="note">An estimate from where each shot was taken (distance and angle), fitted to recent NHL games. It knows nothing about rebounds, screens or who shot, so treat it as a rough guide, not as the published expected goals models.</p></div>`, '', 'dt-wide');
  }

  /* ---------- shot maps ----------
     One map per team: every shot that team took with a charted spot, drawn on one half of the rink (hockey) or court (basketball) with the
     team attacking the same end (the adapter turns the shots, see shotList in js/leagues/espn.js). Shapes carry the meaning, color only
     says whose they are, and a sentence under each map gives the counts for anyone who cannot see it. */
  const HOCKEY_RINK = '<path class="sm-line sm-board" d="M0 0H88a12 12 0 0 1 12 12V73a12 12 0 0 1-12 12H0Z"/><path class="sm-line" d="M25 0V85M89 3V82"/><circle class="sm-line" cx="69" cy="20.5" r="15"/><circle class="sm-line" cx="69" cy="64.5" r="15"/><path class="sm-line sm-crease" d="M89 36.5A6 6 0 0 0 89 48.5Z"/><rect class="sm-line" x="89" y="39.5" width="3" height="6"/>';
  const COURT = '<rect class="sm-line sm-board" x="0" y="0" width="50" height="47"/><rect class="sm-line" x="17" y="0" width="16" height="19"/><circle class="sm-line" cx="25" cy="19" r="6"/><path class="sm-line" d="M21 5.25A4 4 0 0 0 29 5.25M3 0V14M47 0V14M3 14A23.75 23.75 0 0 0 47 14M22 4H28"/><circle class="sm-line" cx="25" cy="5.25" r="0.9"/>';
  function shotMap(shots, t, hockey) {
    const mine = shots.filter((s) => s.teamId === t.id);
    const px = (s) => +s.x.toFixed(1), py = (s) => +(hockey ? s.y + 42.5 : s.y).toFixed(1);
    const label = (s) => [s.who, [{ goal: 'Goal', shot: 'Shot on goal', miss: 'Missed', make: 'Made' }[s.kind], [s.period, s.clock].filter(Boolean).join(' ')].filter(Boolean).join(' · ')].filter(Boolean).join('\n');
    const mark = (s) => {
      const x = px(s), y = py(s), tt = ` data-t="${esc(label(s))}"`;
      if (s.kind === 'goal' || s.kind === 'make') return `<circle class="sm-goal" cx="${x}" cy="${y}" r="${hockey ? 2.6 : 1.5}"${tt}/>`;
      if (s.kind === 'shot') return `<circle class="sm-dot" cx="${x}" cy="${y}" r="1.7"${tt}/>`;
      const d = hockey ? 1.5 : 1; // a missed shot is a small cross
      return `<path class="sm-miss" d="M${x - d} ${y - d}l${2 * d} ${2 * d}M${x + d} ${y - d}l${-2 * d} ${2 * d}"${tt}/>`;
    };
    const n = (k) => mine.filter((s) => s.kind === k).length;
    const text = hockey ? `${t.abbr}: ${mine.length} shots charted, ${n('goal')} goal${n('goal') === 1 ? '' : 's'}, ${n('shot')} saved, ${n('miss')} missed.` : `${t.abbr}: ${n('make')} of ${mine.length} field goals charted.`;
    const view = hockey ? '-2 -2 106 89' : '-2 -2 54 51';
    if (!mine.length) return '';
    return `<figure class="sm-fig" style="--tc:${esc(ui().tc(t))}"><figcaption><b>${esc(t.abbr)}</b> <small class="muted">${hockey ? 'shots, attacking right' : 'shots, attacking the basket at the top'}</small></figcaption>
      <svg class="sm-svg" viewBox="${view}" role="img" aria-label="${esc((hockey ? 'Shot map. ' : 'Shot chart. ') + text)}" data-tip="marks" tabindex="0">${hockey ? HOCKEY_RINK : COURT}${mine.filter((s) => !st.shotsOff.has(s.kind)).map(mark).join('')}</svg><p class="sm-sum">${esc(text)}</p></figure>`;
  }
  function shotsCard(d, g) {
    const L = LG(g.league), shots = Array.isArray(d.shots) ? d.shots : [];
    if (shots.length < 5 || (L.sport !== 'hockey' && L.sport !== 'basketball')) return '';
    const hockey = L.sport === 'hockey';
    // The key doubles as the switches: pressing a kind takes its marks off both maps. The sentences under them still count every shot.
    const ICON = { goal: '<circle class="sm-goal" cx="4" cy="4" r="3"/>', shot: '<circle class="sm-dot" cx="4" cy="4" r="2.2"/>', make: '<circle class="sm-goal" cx="4" cy="4" r="2.6"/>', miss: '<path class="sm-miss" d="M1.5 1.5l5 5M6.5 1.5l-5 5"/>' };
    const kinds = hockey ? [['goal', 'Goal'], ['shot', 'Saved'], ['miss', 'Missed']] : [['make', 'Made'], ['miss', 'Missed']];
    const key = kinds.map(([k, name]) => `<button type="button" class="pill-btn" data-dact="shot-kind" data-v="${k}" aria-pressed="${!st.shotsOff.has(k)}" title="Show or hide on the maps"><svg viewBox="0 0 8 8" aria-hidden="true">${ICON[k]}</svg> ${name}</button>`).join('');
    return card('Shot map', `<div class="card-b"><div class="sm-grid">${shotMap(shots, g.away, hockey)}${shotMap(shots, g.home, hockey)}</div><div class="sm-key sm-toggles" role="group" aria-label="Shots shown on the maps">${key}</div><p class="note">Shots are drawn where ESPN charted them${hockey ? '; blocked shots are not shown' : '; free throws are not shown'}.</p></div>`, '', 'dt-wide');
  }

  /** The play-by-play, newest first (a live game's latest play is at the top). It shows the last 10 until you ask for all,
      and can be narrowed to scoring plays. Every string is from the feed, so each one is escaped. */
  function playsCard(d, g) {
    const all = Array.isArray(d.plays) ? d.plays : [];
    if (!all.length) return '';
    const L = LG(g.league);
    const scoring = all.filter((p) => p.scoring);
    const mode = st.plays === 'scoring' && scoring.length ? 'scoring' : 'all';
    const list = (mode === 'scoring' ? scoring : all).slice().reverse();
    const shown = st.playsAll ? list : list.slice(0, PLAYS_SHOWN);
    const seg = scoring.length && scoring.length < all.length
      ? `<div class="seg" role="group" aria-label="Plays shown"><button type="button" data-dact="plays-mode" data-v="all" aria-pressed="${mode === 'all'}">All plays</button><button type="button" data-dact="plays-mode" data-v="scoring" aria-pressed="${mode === 'scoring'}">Scoring</button></div>` : '';
    const rows = shown.map((p) => {
      const t = p.teamId && L.teamById(p.teamId);
      const score = p.scoring && p.away != null && p.home != null ? `${esc(p.away)}–${esc(p.home)}` : '';
      return `<li class="goal dt-play${p.scoring ? ' scoring' : ''}"><span class="when">${esc(p.period)} ${esc(p.clock)}</span><span>${t ? `<b>${esc(t.abbr)}</b> ` : ''}${esc(p.text)}</span><span class="scr">${score}</span></li>`;
    }).join('');
    const more = list.length > PLAYS_SHOWN ? `<div class="dt-more"><button type="button" class="pill-btn" data-dact="plays-all" aria-expanded="${st.playsAll}">${st.playsAll ? 'Show fewer plays' : `Show all ${list.length} plays`}</button></div>` : '';
    return card('Play by play', `<ol class="dt-scoring dt-plays" role="list" aria-label="Plays, newest first">${rows}</ol>${more}`, seg, 'dt-wide');
  }

  function boxCard(d, g) {
    const L = LG(g.league);
    // College hockey sends each team's groups (forwards, goalies and so on) with nobody in them: no card for that.
    const teams = [g.away, g.home].filter((t) => d.box.some((b) => b.teamId === t.id && b.groups.length));
    if (!teams.length) return '';
    if (!teams.some((t) => t.id === st.boxTeam)) st.boxTeam = teams[0].id;
    const tabs = `<div class="seg" role="group" aria-label="Box score team">${teams.map((t) => `<button type="button" data-dact="box-team" data-v="${esc(t.id)}" aria-pressed="${t.id === st.boxTeam}">${esc(t.abbr)}</button>`).join('')}</div>`;
    const b = d.box.find((x) => x.teamId === st.boxTeam);
    const body = b.groups.map((grp) => {
      const heads = [esc(grp.name ? grp.name.replace(/^./, (c) => c.toUpperCase()) : 'Player'), ...grp.labels.map(esc)];
      const rows = grp.rows.map((r) => `<tr><td class="team">${nav('player', g.league, r.id, esc(r.short))}${r.pos ? `<small class="muted">${esc(r.pos)}</small>` : ''}</td>${grp.labels.map((_, i) => `<td>${esc(r.stats[i] ?? '')}</td>`).join('')}</tr>`);
      if (grp.totals.length && grp.totals.some(Boolean)) rows.push(`<tr class="dt-tot"><td class="team">Totals</td>${grp.labels.map((_, i) => `<td>${esc(grp.totals[i] ?? '')}</td>`).join('')}</tr>`);
      return table(`${(L.teamById(st.boxTeam) || {}).name || ''} ${grp.name || 'players'}`, heads, rows, 'dt-box');
    }).join('');
    const key = HP.tables.legend(tkey('Box score'), b.groups.flatMap((grp) => grp.labels.map((l, i) => [l, (grp.titles || [])[i]])));
    return card('Box score', body + key, tabs, 'dt-wide');
  }

  /** The forecast at the venue for an upcoming outdoor game, only when "Weather at the venue" is on. Draws a
      placeholder, then fills it in without repainting the page. Returns the HTML for the meta line, or ''. */
  const venueWxSeen = new Map(); // key -> { w, at }; a pending, failed or empty lookup is kept too, and not retried until VENUE_WX_RETRY has passed
  const VENUE_WX_RETRY = 5 * 60 * 1000;
  function venueWx(g) {
    if (!S().venueWeather || g.state !== 'pre' || !g.outdoorSport || g.indoor === true || !g.place || !g.place.city || !HP.weather) return '';
    const key = `${g.league}:${g.id}`;
    const pu = S().widgetPrefs['weather.unit']; const unit = pu === 'f' || pu === 'c' ? pu : HP.weather.defaultUnit();
    const f = unit === 'f';
    const fill = (w) => {
      const el = document.querySelector(`[data-vwx="${CSS.escape(key)}"]`);
      if (!el) return;
      el.textContent = w ? `${w.icon} ${w.text}, ${HP.weather.toUnit(w.temp, f ? 'f' : 'c')}°${f ? 'F' : 'C'}${w.pop ? `, ${w.pop}% rain` : ''} at game time` : '';
      if (w) { const a = document.createElement('a'); a.href = 'https://open-meteo.com/'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = ' (Open-Meteo)'; el.appendChild(a); }
    };
    const seen = venueWxSeen.get(key);
    if (seen && (seen.pending || !seen.retry || Date.now() - seen.at < VENUE_WX_RETRY)) { const w = seen.w; setTimeout(() => fill(w), 0); return `<span data-vwx="${esc(key)}"></span>`; } // a repaint reuses what was found
    venueWxSeen.set(key, { w: null, at: Date.now(), pending: true }); // a repaint while the lookup runs must not start another
    HP.weather.atVenue(g.place, g.date).then((w) => { venueWxSeen.set(key, { w, at: Date.now(), retry: !w }); fill(w); }, () => { venueWxSeen.set(key, { w: null, at: Date.now(), retry: true }); fill(null); });
    return `<span data-vwx="${esc(key)}"></span>`;
  }

  /** How much of a live game has been played: one block per quarter, period, half or inning, the one in play filled as far as its clock. */
  function progressBar(g, L) {
    const p = HP.gameProgress(g, L); if (!p) return '';
    return `<div class="gp" role="img" aria-label="${esc(p.text)}">${p.segs.map((s, i) => `<span class="gp-seg${i === p.now ? ' now' : ''}${s.done == null ? ' some' : ''}" style="flex-grow:${+s.len.toFixed(2)}"><i class="gp-track"><i style="width:${s.done == null ? 100 : +(s.done * 100).toFixed(1)}%"></i></i><small>${esc(s.label)}</small></span>`).join('')}</div>`;
  }

  async function drawGame(ctx, refresh, timer) {
    const { r, tok, L } = ctx;
    const key = `${r.lg}:${r.id}`;
    const run = HP.cache.run();
    const feed = await L.gameFull(r.id, !st.finals.has(key), run); // until we know it is not live, ask for fresh data
    if (tok !== st.token) return;
    // The scoreboard can be ahead of this feed. Show its score, and ask for the feed again soon.
    const g = HP.catchUp(feed.game), behind = g !== feed.game;
    const d = behind ? Object.assign({}, feed, { game: g }) : feed; // a copy: the cache keeps the feed as it came
    if (behind) HP.cache.expire((k) => k === fullKey(r.lg, r.id));
    const injured = !hidden(g) && (g.state === 'pre' || g.state === 'in')
      ? await gameInjuries(L, g, d.injuries, () => { if (tok === st.token) show(r, { refresh: true, timer: true }); }) : [];
    if (tok !== st.token) return;
    // ESPN posts a goal's clip some minutes after it, so a game that ended just after a goal is still worth asking about.
    const awaiting = g.state === 'post' && d.goals.some((x) => x.scorer && !x.clip && Date.now() - x.at < 20 * 60 * 1000);
    // About to start (or late starting): lineups get posted and the game goes live, so keep asking.
    const untilStart = Date.parse(g.date) - Date.now();
    const soon = g.state === 'pre' && !g.tbd && untilStart < 2 * 3600 * 1000 && untilStart > -12 * 3600 * 1000; // a long delay leaves it 'pre' for hours
    if (g.state !== 'in' && !awaiting && !soon && !behind) st.finals.add(key); else st.finals.delete(key);
    const hide = hidden(g);
    const live = g.state === 'in';
    // A synced clock is also held by the scoreboard's, which shows a whistle sooner than the plays do. Not waited for.
    if (live && HP.sync.lag(r.lg, r.id)) L.scoreboard(new Date(g.date), HP.cache.run()).catch(() => {});
    const field = live && !hide ? await liveField(L, g) : null;
    if (tok !== st.token) return;
    const chip = live ? (HP.oldLeagues(run).size ? '<span class="chip">Last seen</span>' : HP.liveChip(g.league)) : g.state === 'post' ? `<span class="chip">${esc(hide ? 'Final' : g.status)}</span>` : g.state === 'postponed' ? `<span class="chip">${esc(g.status || 'Postponed')}</span>` : '';
    const mid = g.state === 'pre'
      ? `<div class="dt-when">${esc(startsAt(g))}</div>`
      : `<div class="dt-when">${chip}</div>${live ? `<div class="hero-sub"${d.synced && HP.sync.statusNow(r.lg, r.id) ? ' data-sclock' : ''}>${esc(g.status)}</div>${hide ? '' : liveNow(g, L, field)}` : ''}`;
    const wxLine = venueWx(g);
    const pens = !hide && g.away.shootoutScore != null && g.home.shootoutScore != null ? `Penalties: ${esc(g.away.shootoutScore)}–${esc(g.home.shootoutScore)}` : '';
    // Earlier results (a first leg, the series so far) are held back before the start too.
    const unplayed = hide || (g.state === 'pre' && HP.hidesGame(g) && !ui().revealed.has(`form:${g.league}:${g.id}`)); // "Show recent results" shows these too
    const meta = [
      g.venue && `📍 ${esc(g.venue)}${g.neutral ? ' (neutral site)' : ''}`,
      g.broadcasts.length && `📺 ${esc(g.broadcasts.join(', '))}`,
      g.leg && esc(g.leg),
      !unplayed && g.aggregate && esc(g.aggregate),
      pens,
      g.odds && g.odds.details && `Line: ${esc(g.odds.details)}${g.odds.overUnder ? ' · O/U ' + esc(g.odds.overUnder) : ''}`,
      esc(HP.roundNote(g.note, hidden(g) || (g.state === 'pre' && HP.hidesGame(g)))),
      d.info.attendance && `Attendance ${esc(d.info.attendance.toLocaleString())}`,
      d.info.weather && esc(d.info.weather),
      wxLine,
      d.info.officials.length && `Officials: ${esc(d.info.officials.join(', '))}`,
      !unplayed && d.seriesSummary && `${esc(d.seriesLabel || 'Season series')}: ${esc(d.seriesSummary)}`,
    ].filter(Boolean).map((x) => `<span>${x}</span>`).join('');
    const reveal = hide ? `<div class="dt-reveal"><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(g.league + ':' + g.id)}">Reveal score &amp; details</button></div>` : '';
    const head = `<section class="card dt-card dt-hero" aria-label="Game summary">
      <div class="dt-teams">${scoreBlock(g, 'away', field)}<div class="dt-mid-box">${mid}</div>${scoreBlock(g, 'home', field)}</div>
      ${syncNote(r)}${st.syncOpen && canSync(r) ? syncForm(L, g) : ''}${live ? progressBar(g, L) : ''}${live && !hide ? winNow(d, g) + (behind ? '' : lastScore(d, g, L)) : ''}${hide ? '' : lineScore(g, L)}${reveal}<div class="meta-line dt-meta">${meta}</div>${hide ? '' : formRow(g)}</section>`;
    const probables = g.state === 'pre' && [g.away, g.home].some((t) => t.goalie)
      ? card('Probable starters', `<div class="card-b">${[g.away, g.home].filter((t) => t.goalie).map((t) => `<div>${esc(t.abbr)}: ${esc(t.goalie.name)}${t.goalie.stat ? ` <small class="muted">(${esc(t.goalie.stat)})</small>` : ''}</div>`).join('')}</div>`) : '';
    // The short cards pack into two columns, and one left alone takes the whole row (see .dt-pair). The long scoring list goes last. The game's pictures come next, then the box score, above the long play list.
    const pair = hide ? '' : [compare(d, g) && card('Team stats', compare(d, g)), `<div class="dt-extra dt-leaders">${(g.state === 'pre' && kept('leaders')) || leadersCard(d, g)}</div>`,
      d.stars.length ? card('Three stars', `<div class="card-b">${d.stars.map((x) => `<div>${esc(x.label)}: <b>${esc(x.name)}</b>${x.teamId && L.teamById(x.teamId) ? ` (${esc(L.teamById(x.teamId).abbr)})` : ''}</div>`).join('')}</div>`) : '',
      scoringCard(d, g)].join('');
    const stats = hide ? '' : [winProbCard(d, g), `<div class="dt-pair">${pair}</div>`, timelineCard(d, g), shotsCard(d, g), sprayCard(d, g), qualityCard(d, g), boxCard(d, g), playsCard(d, g)].join('');
    // Lineups lead the page before the start and sit under the game's own numbers after.
    const preview = g.state === 'pre' ? [predictionCard(d, g), lineupsCard(d, g, hide), formCard(d, g)].join('') : '';
    const lineups = g.state === 'in' || g.state === 'post' ? lineupsCard(d, g, hide) : '';
    // The write-up names the winner, so it waits with the score.
    const rc = !hide && d.recap;
    const recap = rc ? card('Recap', `<div class="card-b"><b>${esc(rc.headline)}</b>${rc.text ? `<p>${esc(rc.text)}</p>` : ''}${HP.safeUrl(rc.url) ? `<p><a href="${esc(HP.safeUrl(rc.url))}" target="_blank" rel="noopener noreferrer">Read the full recap on ESPN ↗</a></p>` : ''}</div>`, '', 'dt-wide') : '';
    // The report is today's, so it says nothing true about a game already played.
    const hurt = hide ? [] : injured.filter((x) => x.rows.length);
    const report = hurt.length ? card('Injury report', `<div class="dt-cols">${hurt.map((x) => `<div class="dt-col"><h3>${esc(x.t.name)}</h3>${x.rows.map((p) => injuryRow(r.lg, p, '')).join('')}</div>`).join('')}</div>`, '', 'dt-wide') : '';
    const link = HP.safeUrl(g.link);
    const hl = !hide && HP.safeUrl(g.highlight);
    st.calGame = g.state === 'pre' && !g.tbd ? g : null; // a game still to come can go in a calendar, once its time is set
    const cal = st.calGame ? '<p class="dt-ext"><button type="button" class="pill-btn" data-dact="ics">Add to calendar (.ics)</button></p>' : '';
    const foot = hl || link ? `<p class="dt-ext">${hl ? `<a href="${esc(hl)}" target="_blank" rel="noopener noreferrer">Watch highlights on ESPN ↗</a>` : ''}${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Full game page on ESPN ↗</a>` : ''}</p>` : '';
    setTitle(`${g.away.abbr} ${HP.vsAt(g)} ${g.home.abbr}`);
    const syncBtn = canSync(r) ? barBtn('sync', 'Sync to your stream', 'schedule', ` aria-expanded="${!!st.syncOpen}"`) : '';
    paint(shell(`${g.away.name} ${HP.vsAt(g)} ${g.home.name}`, `${L.name} · Game`, ui().tc(g.home), marked(run, head + (hide ? '' : probables) + `<div class="dt-grid">${recap}${preview}${stats}${lineups}${report}</div>` + cal + foot), syncBtn), !refresh, timer);
    const again = () => { if (!document.hidden && st.route && same(st.route, r) && S().autoRefresh) show(r, { refresh: true, timer: true }); };
    // A synced game is asked for and redrawn every few seconds, so a whistle is seen before the stream gets to it.
    if (live || awaiting || soon || behind) st.timer = setInterval(again, HP.sync.lag(r.lg, r.id) ? 5000 : behind ? 10000 : live || awaiting ? 30000 : 60000);
    // Opened earlier in the day: start asking once the game is two hours off.
    else if (g.state === 'pre' && !g.tbd && untilStart > 0 && untilStart < 24 * 3600 * 1000) st.timer = setTimeout(() => { st.timer = setInterval(again, 60000); again(); }, untilStart - 2 * 3600 * 1000 + 1000);
    retrySoon(r, run);
    if (!hide) { fillForms(tok, L, g); fillLeaders(tok, L, d, g); }
  }
  /** Each side's last 10 results, as on My Sports. They fill in after the page, and a schedule that fails just leaves its strip out. */
  function fillForms(tok, L, g) {
    ['away', 'home'].forEach((side) => {
      const id = g[side].id;
      if (!L.teamById(id) || HP.hidesTeam(g.league, id)) return;
      L.teamSchedule(id, HP.cache.run()).then((games) => {
        const done = games.filter((x) => x.state === 'post').sort((a, b) => new Date(b.date) - new Date(a.date));
        fill(tok, `[data-form="${side}"]`, `form:${side}`, done.slice(0, 10).some(HP.hidesGame) ? '' : HP.formStrip(HP.formOf(done, id)));
      }, () => {});
    });
  }

  /* ---------- starting lineups ----------
     Soccer draws each team on a half pitch, goalkeeper at the bottom; baseball lists the batting order. Who came on for whom is part of how the game
     went, so spoiler-free mode shows the lineup as it started. */
  const followed = (lg, p) => (HP.favs.isPlayer(lg, p.id) ? ' <span class="star" title="Following">★</span>' : '');
  const playerName = (lg, p, text) => (p.id ? nav('player', lg, p.id, esc(text)) : esc(text));
  function lineupCol(x, t, g, hide) {
    const lg = g.league; // ESPN marks who came on in soccer; in baseball it only gives a replacement the batting spot.
    const came = hide ? [] : x.bench.filter((p) => (LG(lg).sport === 'baseball' ? p.order : p.in));
    let body;
    if (LG(lg).sport === 'baseball') {
      body = `<ol class="lu-order">${x.starters.map((p) => `<li><span class="rk">${esc(p.order || '')}</span><span class="grow">${playerName(lg, p, p.name)}${followed(lg, p)}${came.filter((c) => p.order && c.order === p.order).map((c) => `<span class="lu-sub">then ${playerName(lg, c, c.name)} (${esc(c.pos)})</span>`).join('')}</span><small class="muted">${esc(p.pos)}</small></li>`).join('')}</ol>`;
    } else {
      const mark = (p) => (!hide && p.out ? ' <span class="lu-off" title="Substituted off">▼<span class="sr-only"> substituted off</span></span>' : '');
      const chip = (p) => `<li><span class="lu-no">${esc(p.jersey)}</span><span class="lu-name" title="${esc(p.name)}">${playerName(lg, p, p.short)}${followed(lg, p)}${mark(p)}</span></li>`;
      const subs = hide ? x.bench : came.concat(x.bench.filter((p) => !p.in));
      body = (x.rows.length
        ? `<div class="lu-pitch">${x.rows.slice().reverse().map((row) => `<ul>${row.map(chip).join('')}</ul>`).join('')}</div>`
        : `<ul class="lu-list">${x.starters.map(chip).join('')}</ul>`)
        + (subs.length ? `<p class="lu-bench"><b>${hide ? 'Also in the squad' : 'Substitutes'}:</b> ${subs.map((p) => `${playerName(lg, p, p.name)}${!hide && p.in ? ' <span class="lu-on" title="Came on">▲<span class="sr-only"> came on</span></span>' : ''}`).join(', ')}</p>` : '');
    }
    return `<div class="dt-col" style="--tc:${esc(ui().tc(t))}"><h3>${esc(t.name)}${x.formation ? ` · ${esc(x.formation)}` : ''}</h3>${body}</div>`;
  }
  function lineupsCard(d, g, hide) {
    const sport = LG(g.league).sport;
    if (sport !== 'soccer' && sport !== 'baseball') return '';
    const cols = [g.away, g.home].map((t) => { const x = d.lineups.find((y) => y.teamId === t.id); return x ? lineupCol(x, t, g, hide) : ''; }).join('');
    if (!cols) return g.state === 'pre' ? card('Starting lineups', '<div class="card-b muted">ESPN hasn\'t posted the lineups yet. They show here once it does.</div>', '', 'dt-wide') : '';
    return card('Starting lineups', `<div class="dt-cols">${cols}</div>`, '', 'dt-wide');
  }

  /* ---------- game preview ----------
     Before the start: ESPN's chance of each team winning, and each team's last five games. Those are results, so spoiler-free mode holds them back. */
  function predictionCard(d, g) {
    const p = d.projection;
    if (!p) return '';
    const pct = (v) => (v > 0 && v < 1 ? '<1' : v > 99 && v < 100 ? '>99' : String(Math.round(v))) + '%';
    const side = (t, v) => `<span class="pv-side"><b>${esc(t.abbr)}</b> ${esc(pct(v))}</span>`;
    const bar = (t, v) => `<i style="flex:${v} 1 0;background:${esc(ui().tc(t))}"></i>`;
    return card('Win prediction', `<div class="card-b"><p class="pv-nums">${side(g.away, p.away)}${side(g.home, p.home)}</p><div class="pv-bar" aria-hidden="true">${bar(g.away, p.away)}${bar(g.home, p.home)}</div><p class="note">ESPN's estimate before the game.</p></div>`, '', 'dt-wide');
  }
  function formCard(d, g) {
    const teams = [g.away, g.home].map((t) => ({ t, x: d.form.find((y) => y.teamId === t.id) })).filter((r) => r.x);
    if (!teams.length) return '';
    const key = `form:${g.league}:${g.id}`;
    if (HP.hidesGame(g) && !ui().revealed.has(key)) return card('Last five games', `<div class="empty">${S().hideScores ? 'Recent results are hidden in spoiler-free mode.' : 'Recent results are hidden for this game.'}<br><br><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(key)}">Show recent results</button></div>`, '', 'dt-wide');
    const chip = (r) => `<span class="chip wl ${r === 'W' ? 'win' : r === 'L' ? 'loss' : ''}">${esc(r)}</span>`;
    // A game against a spoiler-free team is that team's result too, so its line keeps the result back.
    const vsHidden = (x) => HP.hidesTeam(g.league, x.oppId) && !ui().revealed.has(key);
    const unhide = teams.some((r) => r.x.games.some(vsHidden)) ? `<div class="card-b"><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(key)}">Show results against spoiler-free teams</button></div>` : '';
    const line = (x) => {
      const what = `${x.atHome ? 'vs' : '@'} ${x.opp}`;
      const when = [x.date && HP.fmtShortDate(new Date(x.date)), x.comp].filter(Boolean).join(' · ');
      // Soccer's list mixes in cup games from other competitions, which this league's pages can't open.
      const open = x.id && LG(g.league).sport !== 'soccer';
      return `<div class="dt-ld">${vsHidden(x) ? '' : chip(x.result)}<div class="grow">${open ? nav('game', g.league, x.id, esc(what)) : esc(what)}<div class="t2">${esc(when)}</div></div><b>${vsHidden(x) || x.us == null || x.them == null ? '' : `${esc(x.us)}–${esc(x.them)}`}</b></div>`;
    };
    return card('Last five games', `${unhide}<div class="dt-cols">${teams.map(({ t, x }) => `<div class="dt-col"><h3>${esc(t.name)}</h3>${x.games.map(line).join('')}</div>`).join('')}</div>`, '', 'dt-wide pv-form');
  }

  /* ================================================================ TEAM */
  function findRow(stand, teamId) {
    for (const grp of stand.groups) { const i = grp.rows.findIndex((x) => x.teamId === teamId); if (i >= 0) return { grp, row: grp.rows[i], pos: stand.unplaced ? 0 : i + 1 }; }
    return null;
  }

  function gameLine(g, t) {
    const home = g.home.id === t.id; const opp = home ? g.away : g.home; const me = home ? g.home : g.away;
    let res;
    if (g.state === 'post') {
      if (hidden(g)) res = '<span class="chip">Final</span>';
      else { const w = HP.resultLetter(g.league, me.score, opp.score); res = `${esc(me.score)}–${esc(opp.score)}${/OT|SO/.test(g.status) ? ' ' + esc(g.status.replace(/^Final\/?/, '')) : ''} <span class="chip wl ${w === 'W' ? 'win' : w === 'L' ? 'loss' : ''}">${w}</span>`; }
    } else if (g.state === 'in') res = `${hidden(g) ? '' : `${esc(me.score)}–${esc(opp.score)} `}${HP.liveChip(g.league)}`;
    else res = esc(HP.fmtGameTime(g, ui().h24()));
    return `<div class="row dt-gl">${ui().logo(opp, 'sm')}<div class="grow"><div class="t1">${home || g.neutral ? 'vs' : '@'} ${esc(opp.name)}</div><div class="t2">${esc(HP.fmtShortDate(new Date(g.date)))}</div></div><div class="r">${res}</div>${nav('game', g.league, g.id, 'Details ›', 'pill-btn dt-go')}</div>`;
  }

  /** The schedule is saved for minutes at a time, so a game under way takes its score and state from the scoreboard. */
  function liveScores(L, games, run) {
    const rank = (g) => ({ pre: 0, in: 1 }[g.state] ?? 2);
    return Promise.all(games.map(async (g) => {
      const start = new Date(g.date).getTime();
      if (rank(g) > 1 || !(start <= Date.now() && start > Date.now() - 24 * 3600e3)) return g;
      const day = await L.scoreboard(new Date(start), run).catch(() => []);
      return day.find((x) => x.id === g.id && rank(x) >= rank(g)) || g;
    }));
  }

  async function drawTeam(ctx, refresh, timer) {
    const { r, tok, L } = ctx;
    const t = L.teamById(r.id);
    if (!t) throw new Error('Unknown team');
    const run = HP.cache.run();
    let shown = false, left = false; // someone turned out to have left the team: draw again without them, once this is on screen
    const redraw = () => { if (tok !== st.token) return; if (shown) show(r, { refresh: true, timer: true }); else left = true; };
    const [stand, listed, roster, leaders, news] = await Promise.all([
      L.standings(run).catch(() => null), L.teamSchedule(r.id, run).catch((e) => e),
      L.squad(r.id, run, redraw).catch((e) => e), L.leaders(r.id, run).catch((e) => e), L.news(r.id, run).catch((e) => e),
    ]);
    const sched = listed instanceof Error ? listed : await liveScores(L, listed, run);
    if (tok !== st.token) return;
    const found = stand && findRow(stand, r.id);
    const fav = HP.favs.isTeam(r.lg, r.id);
    const main = !fav ? '' : HP.favs.isMain(r.lg, r.id) ? `<span class="icon-btn dt-main" title="Main team">${HP.icon('starFill')}<span class="sr-only">Main team</span></span>` : barBtn('make-main', 'Make main team', 'star');
    const acts = followBtn('follow-team', fav) + main;
    const hideSt = HP.hidesTeam(r.lg, r.id) && !ui().revealed.has('sec:standings');
    const head = `<section class="card dt-card dt-hero dt-teamhead" aria-label="Team summary" style="--tc:${esc(ui().tc(t))}">
      ${ui().logo(t, 'xl', true)}<div class="grow"><div class="dt-sub">${esc(L.name)}${found && found.pos && !hideSt ? ` · ${esc(HP.ordinal(found.pos))} in ${esc(found.grp.name)}` : ''}</div>
      ${sched instanceof Error || HP.hidesTeam(r.lg, r.id) ? '' : `<div class="dt-form">${HP.formStrip(sched.filter((g) => g.state === 'post').sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).some(HP.hidesGame) ? [] : HP.formOf(sched, r.id))}</div>`}
      ${found && !hideSt ? `<div class="dt-facts">${L.standingCols.map(([lbl], i) => `<span class="stat"><b>${esc(found.row.cells[i] || dash)}</b><small>${esc(lbl)}</small></span>`).join('')}</div>` : ''}</div></section>`;

    let standCard = '';
    if (found) {
      if (hideSt) {
        standCard = card(found.grp.name || 'Standings', `<div class="empty">${S().hideScores ? 'Standings are hidden in spoiler-free mode.' : 'Standings are hidden for this team.'}<br><br><button type="button" class="pill-btn" data-dact="reveal" data-v="sec:standings">Show standings</button></div>`);
      } else {
        const cols = L.standingCols;
        const rows = found.grp.rows.map((x, i) => {
          const tt = L.teamById(x.teamId) || { abbr: x.abbr, color: '#667085' };
          const me = x.teamId === r.id;
          const masked = HP.hidesTeam(r.lg, x.teamId) && !ui().revealed.has('sec:standings'); // a hidden team keeps its place but not its numbers
          const cm = !masked && x.clinch;
          const mark = cm ? `<abbr class="clinch${cm.out ? ' out' : ''}" title="${esc(cm.text)}">${esc(cm.mark)}</abbr>` : '';
          return `<tr class="${me ? 'fav' : ''}"><td class="team">${found.pos ? `<span class="rk">${i + 1}</span>` : ''}${ui().logo(tt, 'sm')}${me || !L.teamById(x.teamId) ? esc(L.college ? (tt.city || x.abbr) : x.abbr) : nav('team', r.lg, x.teamId, esc(L.college ? (tt.city || x.abbr) : x.abbr))}${mark}</td>${x.cells.map((c) => `<td>${masked ? '–' : esc(c)}</td>`).join('')}</tr>`;
        });
        standCard = card(found.grp.name || 'Standings', table('Standings', ['Team', ...cols.map(([l]) => esc(l))], rows) + HP.tables.standingsKey(tkey('Standings'), L.sport, cols.map(([l]) => l)));
      }
    }

    let schedCard;
    if (sched instanceof Error) schedCard = card('Schedule', fail(sched));
    else {
      const done = sched.filter((g) => g.state === 'post').slice(-8).reverse();
      const up = sched.filter((g) => g.state !== 'post' && g.state !== 'postponed').slice(0, 8);
      schedCard = card('Schedule', `<div class="dt-cols"><div class="dt-col"><h3>Upcoming</h3>${up.map((g) => gameLine(g, t)).join('') || '<div class="empty">No more games scheduled.</div>'}</div><div class="dt-col"><h3>Recent results</h3>${done.map((g) => gameLine(g, t)).join('') || '<div class="empty">No results yet.</div>'}</div></div>`, '', 'dt-wide');
    }

    let leadCard;
    if (leaders instanceof Error) leadCard = card('Team leaders', fail(leaders));
    else if (!leaders.length) leadCard = '';
    else {
      const { list, shown } = teamLeaderOrder(leaders, L.sport);
      const cats = (st.open.has('leaders') ? list : list.slice(0, shown)).map((c) => `<div class="dt-col"><h3>${esc(c.name)}</h3>${c.rows.map((x, i) => `<div class="dt-ld"><span class="rk">${i + 1}</span>${avatar(x.headshot, 'sm')}<div class="grow">${nav('player', r.lg, x.id, esc(x.name))}</div><b>${esc(x.value)}</b></div>`).join('')}</div>`).join('');
      leadCard = card('Team leaders', `<div class="dt-cols dt-cols3">${cats}</div>${list.length > shown ? moreButton('leaders', `Show all ${list.length} categories`, 'Show fewer') : ''}`, '', 'dt-wide');
    }

    let rosterCard;
    if (roster instanceof Error) rosterCard = card('Roster', fail(roster));
    else if (!roster.length) rosterCard = '';
    else {
      const groups = [];
      roster.forEach((p) => { const k = p.group || ''; let g = groups.find((x) => x.k === k); if (!g) groups.push(g = { k, ps: [] }); g.ps.push(p); });
      if (L.sport === 'soccer') groups.sort((a, c) => HP.pitchOrder(a.k) - HP.pitchOrder(c.k));
      // On a phone the list starts folded; the stylesheet does it, so turning the screen needs no repaint.
      rosterCard = card('Roster', `${moreButton('roster', `Show all ${roster.length} players`, 'Hide roster', 'dt-narrow')}<div class="dt-roster${st.open.has('roster') ? '' : ' folded'}">${groups.map((g) => `<div class="dt-col">${g.k ? `<h3>${esc(g.k)}</h3>` : ''}${g.ps.map((p) => `<div class="dt-ld">${avatar(p.headshot, 'sm')}<div class="grow">${nav('player', r.lg, p.id, esc(p.name))}<div class="t2">${esc([p.pos, p.jersey && '#' + p.jersey].filter(Boolean).join(' · '))}</div></div></div>`).join('')}</div>`).join('')}</div>`, '', 'dt-wide');
    }

    const hurt = Array.isArray(roster) ? roster.filter((p) => p.injury) : [];
    const injCard = hurt.length ? card('Injuries', `<div class="dt-cols">${hurt.map((p) => injuryRow(r.lg, p, avatar(p.headshot, 'sm'))).join('')}</div>`, '', 'dt-wide') : '';

    const newsKey = `sec:teamnews:${r.lg}:${r.id}`;
    const safeNews = Array.isArray(news) ? news.filter((a) => HP.safeUrl(a.url)) : [];
    const newsCard = safeNews.length
      ? card('Latest news', HP.hidesTeam(r.lg, r.id) && !ui().revealed.has(newsKey)
        ? `<div class="empty">${S().hideScores ? 'News headlines are hidden in spoiler-free mode.' : 'News headlines are hidden for this team.'}<br><br><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(newsKey)}">Show headlines</button></div>`
        : `<div class="dt-news">${safeNews.slice(0, 6).map((a) => `<a class="dt-story" href="${esc(HP.safeUrl(a.url))}" target="_blank" rel="noopener noreferrer"><b>${esc(a.headline)}</b><small class="muted">${esc(HP.timeAgo(a.published))}</small></a>`).join('')}</div>`) : '';

    setTitle(t.name);
    paint(shell(t.name, `${L.name} · Team`, ui().tc(t), marked(run, head + `<div class="dt-grid">${blocks(r, { schedule: schedCard, stats: `<div class="dt-extra dt-stats">${hideSt ? '' : kept('stats')}</div>`, injuries: injCard, leaders: leadCard, standings: standCard, news: newsCard, moves: `<div class="dt-extra dt-moves">${kept('moves')}</div>`, roster: rosterCard })}</div>`), acts), !refresh, timer);
    // Neither is needed to read the page, so it never waits for them. Stats follow the standings' spoiler rule.
    if (!hideSt) L.teamStats(r.id).then((s) => fill(tok, '.dt-stats', 'stats', teamStatsCard(s, r.lg)), () => {});
    L.transactions(r.id).then((list) => fill(tok, '.dt-moves', 'moves', movesCard(list)), () => {});
    const soon = (g) => g.state === 'in' || (g.state === 'pre' && Math.abs(new Date(g.date) - Date.now()) < 3600e3); // about to start, or late to
    if (Array.isArray(sched) && sched.some(soon)) st.timer = setInterval(() => { if (!document.hidden && st.route && same(st.route, r) && S().autoRefresh) show(r, { refresh: true, timer: true }); }, 30000);
    retrySoon(r, run);
    shown = true;
    if (left) redraw();
  }

  /* ================================================================ PLAYER */
  async function drawPlayer(ctx, refresh, timer) {
    const { r, tok, L } = ctx;
    const run = HP.cache.run();
    const d = await L.playerFull(r.id, run);
    if (tok !== st.token) return;
    const b = d.bio;
    if (!b.name) throw new Error('Player not found');
    const team = L.teamById(b.teamId);
    const accent = team ? ui().tc(team) : '#667085';
    const fav = HP.favs.isPlayer(r.lg, r.id);
    const acts = followBtn('follow-player', fav);
    const bioFacts = [['Height', b.height], ['Weight', b.weight], ['Age', b.age || ''], ['Born', b.birthPlace], ['Draft', b.draft], ['Experience', b.experience], ['Debut', b.debutYear || '']].filter(([, v]) => v);
    const statusBadge = b.injury ? ` ${injuryChip(b.injury)}` : b.status && !/^active$/i.test(b.status) ? ` <span class="chip">${esc(b.status)}</span>` : '';
    const head = `<section class="card dt-card dt-hero dt-teamhead" aria-label="Player summary" style="--tc:${esc(accent)}">
      ${avatar(b.headshot, 'xl', true)}<div class="grow"><div class="dt-sub">${team ? nav('team', r.lg, b.teamId, `${ui().logo(team, 'sm', true)}${esc(team.name)}`, 'dt-team') : esc(b.teamName)} ${b.jersey ? `· ${esc(b.jersey)}` : ''} ${b.pos ? `· ${esc(b.pos)}` : ''}<span class="dt-now">${statusBadge}</span></div>
      <div class="dt-facts">${bioFacts.map(([k, v]) => `<span class="stat"><b>${esc(v)}</b><small>${esc(k)}</small></span>`).join('')}</div></div></section>`;

    const pk = `sec:player:${r.lg}:${r.id}`;
    const hideP = HP.hidesTeam(r.lg, b.teamId) && !ui().revealed.has(pk);
    const sp = d.splits;
    const seasonCols = sp.labels.map((l, i) => [l, i]).filter(([l]) => !(hideP && RESULT_COL.test(l)));
    const seasonCard = sp.rows.length && seasonCols.length
      ? card('Season stats', table('Season stats', ['Split', ...seasonCols.map(([l]) => esc(l))], sp.rows.map((x) => `<tr${x.name === 'Career' ? ' class="dt-tot"' : ''}><td class="team">${esc(x.name)}</td>${seasonCols.map(([, i]) => `<td>${esc(x.stats[i] ?? '')}</td>`).join('')}</tr>`)) + HP.tables.legend(tkey('Season stats'), seasonCols.map(([l, i]) => [l, (sp.titles || [])[i]])), '', 'dt-wide')
      : card('Season stats', `<div class="empty">${sp.rows.length ? 'These stats are hidden in spoiler-free mode.' : 'Stats are not available for this player.'}</div>`, '', 'dt-wide');

    // The next game comes with the player's own feed. It is a schedule line, so it gives nothing away. Out of season ESPN can leave a past one there.
    const nx = d.next && Date.parse(d.next.date) > Date.now() - 6 * 3600e3 ? d.next : null;
    const nextCard = nx ? card(Date.parse(nx.date) > Date.now() ? 'Next game' : 'Today’s game', `<div class="row dt-gl">${L.teamById(nx.oppId) ? ui().logo(L.teamById(nx.oppId), 'sm') : ''}<div class="grow"><div class="t1">${nx.atHome ? 'vs' : '@'} ${esc(nx.opp)}</div><div class="t2">${esc(new Date(nx.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', ...(nx.timeValid ? {} : { timeZone: 'America/New_York' }) }))}</div></div><div class="r">${esc(HP.fmtGameTime({ date: nx.date, tbd: !nx.timeValid }, ui().h24()))}</div>${nav('game', r.lg, nx.id, 'Details ›', 'pill-btn dt-go')}</div>`, '', 'dt-wide') : '';
    // A won-lost record among the ranked numbers is a result too.
    const rk = hideP ? Object.assign({}, d.ranks, { rows: d.ranks.rows.filter((x) => !RESULT_LABEL.test(x.label)) }) : d.ranks;
    const rankCard = rk.rows.length ? card('League ranks', `<div class="card-b">${facts(rk.rows.map((x) => [`${x.label} · ${x.rank}`, x.value]))}${L.statGroups ? `<p>${nav('stats', r.lg, L.statGroupAt(b.posAbbr), 'Full league stats ›', 'pill-btn')}</p>` : ''}${rk.title ? `<p class="muted dt-note">${esc(rk.title)}</p>` : ''}</div>`, '', 'dt-wide') : '';

    const lg = d.log;
    // A game against a spoiler-free team is that team's result too, so its line is held back.
    const vsHidden = (x) => HP.hidesTeam(r.lg, x.oppId) && !ui().revealed.has(pk);
    const logCard = lg.rows.length && lg.labels.length
      ? card('Recent games', hideP
        ? `<div class="empty">${S().hideScores ? 'Recent game stats and news are hidden in spoiler-free mode.' : 'Recent game stats and news are hidden for this team.'}<br><br><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(pk)}">Show recent games &amp; news</button></div>`
        : (lg.rows.some(vsHidden) ? `<div class="card-b"><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(pk)}">Show games against spoiler-free teams</button></div>` : '') + table('Recent games', ['Game', ...lg.labels.map((l) => esc(l === 'TOI/G' ? 'TOI' : l))], lg.rows.map((x) => {
          const when = x.date ? HP.fmtShortDate(new Date(x.date)) : '';
          const res = x.result && !hideP && !vsHidden(x) ? ` <span class="chip wl ${x.result === 'W' ? 'win' : x.result === 'L' ? 'loss' : ''}">${esc(x.result)}</span>` : '';
          return `<tr><td class="team">${nav('game', r.lg, x.gameId, `${esc(when)} ${esc(x.atVs)} ${esc(x.opp)}`)}${res}</td>${lg.labels.map((_, i) => `<td>${vsHidden(x) ? '–' : esc(x.stats[i] ?? '')}</td>`).join('')}</tr>`;
        }), '', '0') + HP.tables.legend(tkey('Recent games'), lg.labels.map((l, i) => [l === 'TOI/G' ? 'TOI' : l, (lg.titles || [])[i]])), '', 'dt-wide') : '';

    const note = d.note && d.note.headline ? (hideP ? (logCard ? '' : card('Latest', `<div class="empty">${S().hideScores ? 'Player news is hidden in spoiler-free mode.' : 'Player news is hidden for this team.'}<br><br><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(pk)}">Show news</button></div>`)) : card('Latest', `<div class="card-b"><b>${esc(d.note.headline)}</b>${d.note.date ? `<div class="muted dt-when">${esc(HP.fmtShortDate(new Date(d.note.date)))}</div>` : ''}<p>${esc(d.note.story)}</p></div>`)) : '';
    // With no log or news to carry the button, columns and ranks held back still need a way to show.
    const unhide = hideP && !logCard && !note && (sp.labels.some((l) => RESULT_COL.test(l)) || d.ranks.rows.some((x) => RESULT_LABEL.test(x.label)))
      ? card('Results', `<div class="empty">${S().hideScores ? 'Wins and losses are hidden in spoiler-free mode.' : 'Wins and losses are hidden for this team.'}<br><br><button type="button" class="pill-btn" data-dact="reveal" data-v="${esc(pk)}">Show wins &amp; losses</button></div>`) : '';
    const link = HP.safeUrl(`https://www.espn.com/${LG(r.lg).webPath}/player/_/id/${encodeURIComponent(r.id)}`);
    setTitle(b.name);
    paint(shell(b.name, `${L.name} · Player`, accent, marked(run, head + `<div class="dt-grid">${blocks(r, { injury: `<div class="dt-extra dt-hurt">${b.injury ? injuryCard(b.injury, d.note, hideP) : kept(`hurt:${hideP}`)}</div>`, contract: `<div class="dt-extra dt-deal">${kept(`deal:${hideP}`)}</div>`, next: nextCard, ranks: rankCard, season: seasonCard, splits: `<div class="dt-extra dt-splits">${kept(`splits:${hideP}`)}</div>`, recent: logCard || unhide, career: `<div class="dt-extra dt-career">${kept(`career:${hideP}`)}</div>`, latest: note })}</div>` + (link ? `<p class="dt-ext"><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Full player page on ESPN ↗</a></p>` : '')), acts, team), !refresh, timer);
    retrySoon(r, run);
    // The team's roster has the salary, and sometimes an injury the player's own feed leaves out. It is added when it arrives, so the page never waits for it.
    if (L.sport !== 'soccer') L.playerSplits(r.id).then((x) => {
      // How many games were won and lost is a result too.
      const rows = hideP ? x.rows.filter((row) => !/^(wins|losses)/i.test(row.name)) : x.rows;
      const cols = x.labels.map((l, i) => [l, i]).filter(([l]) => !(hideP && RESULT_COL.test(l)));
      if (!rows.length || !cols.length) return;
      fill(tok, '.dt-splits', `splits:${hideP}`, card('Splits', table('Splits', ['Split', ...cols.map(([l]) => esc(l))], rows.map((row) => `<tr><td class="team">${esc(row.name)}</td>${cols.map(([, i]) => `<td>${esc(row.stats[i] ?? '')}</td>`).join('')}</tr>`)) + HP.tables.legend(tkey('Splits'), cols.map(([l, i]) => [l, (x.titles || [])[i]])), '', 'dt-wide'));
    }, () => {});
    L.playerCareer(r.id).then((c) => fill(tok, '.dt-career', `career:${hideP}`, careerCards(c, r.lg, hideP)), () => {});
    if (team) L.roster(b.teamId).then((list) => {
      const me = tok === st.token && list.find((p) => p.id === b.id);
      const slot = me && $('#detail .dt-deal');
      if (!slot) return;
      const hurt = b.injury ? null : me.injury;
      slot.innerHTML = st.late[`deal:${hideP}`] = contractCard(me.contract, L.sport);
      // Written even when empty, so a redraw doesn't bring back an injury the roster has since dropped.
      if (!b.injury) $('#detail .dt-hurt').innerHTML = st.late[`hurt:${hideP}`] = injuryCard(hurt, d.note, hideP);
      if (hurt) $('#detail .dt-now').innerHTML = ` ${injuryChip(hurt)}`;
    }, () => {});
  }

  /* ---------- full stat tables ---------- */
  /** How a table is sorted and which page it is on. Kept for each while pages are open, so Back returns to the same place. */
  const viewOf = (r) => st.tables[`${r.lg}/${r.id}`] || { sort: LG(r.lg).statStart(r.id), asc: LG(r.lg).fewestFirst(LG(r.lg).statStart(r.id)), page: 1 };
  /** The team and position chosen beside a league's tables. The team goes along to its other tables, and so does a position they have. */
  const pickOf = (lg) => st.pick[lg] || { team: '', pos: '' };
  async function drawStats(ctx, refresh) {
    const { r, tok, L } = ctx;
    const k = `${r.lg}/${r.id}`;
    // Won and lost columns are results: gone with everything hidden, blank for a hidden team's players. With either, nothing is ordered by them, which would give the blanks away.
    const result = (key) => /^(wins|losses|overtimeLosses|otLosses)$/.test(key);
    const spoilers = S().hideScores || (S().spoilerTeams || []).some((x) => x.startsWith(`${r.lg}:`));
    if (spoilers && st.tables[k] && result(st.tables[k].sort)) delete st.tables[k];
    const view = viewOf(r);
    const pick = pickOf(r.lg);
    const places = L.statPositions(r.id);
    const pos = !(L.positionNeedsTeam && !pick.team) && places.all && places.list.some((p) => p.key === pick.pos && p.group === r.id) ? pick.pos : '';
    let d;
    const run = HP.cache.run();
    try { d = await L.statTable(r.id, view.sort, view.asc, view.page, run, { team: pick.team, pos }); } catch (e) {
      if (tok !== st.token || !refresh || !st.shown[k] || !st.painted) throw e; // no table is up to keep: the error page stays
      st.tables[k] = st.shown[k].view; st.pick[r.lg] = st.shown[k].pick; // keep the table that is up, as it was
      $$('#detail [data-stpick]').forEach((x) => { x.value = x.dataset.was; });
      const busy = $('#detail [aria-busy]'); if (busy) busy.removeAttribute('aria-busy');
      st.refocus = '';
      ui().toast("ESPN couldn't load that. Try again.");
      return;
    }
    if (tok !== st.token) return;
    st.shown[k] = { view, pick };
    const cols = d.cols.map((c, i) => [c, i]).filter(([c]) => !(S().hideScores && result(c.key)));
    const tabs = d.groups.map((g) => `<button type="button" class="pill-btn" data-nav="stats|${esc(r.lg)}|${esc(g.key)}" aria-pressed="${g.key === r.id}">${esc(g.name)}</button>`).join('');
    const head = ([c]) => {
      if (!L.canSort(c.key) || (spoilers && result(c.key))) return `<th scope="col" title="${esc(c.title)}">${esc(c.label)}</th>`;
      const on = c.key === view.sort;
      return `<th scope="col" aria-sort="${on ? (view.asc ? 'ascending' : 'descending') : 'none'}"><button type="button" class="dt-sort" data-dact="sort" data-v="${esc(c.key)}" title="${esc(c.title)}">${esc(c.label)}${on ? (view.asc ? ' ▲' : ' ▼') : ''}</button></th>`;
    };
    const first = (view.page - 1) * 50;
    const rows = d.rows.map((x, i) => `<tr><td class="team"><span class="rk">${first + i + 1}</span> ${x.id ? nav('player', r.lg, x.id, esc(x.name)) : esc(x.name)} <span class="muted">${esc(x.team)}</span></td>${cols.map(([c, i]) => `<td>${result(c.key) && HP.hidesTeam(r.lg, x.teamId) ? '–' : esc(x.stats[i])}</td>`).join('')}</tr>`);
    const title = `${d.season ? seasonName(d.season, r.lg) + ' ' : ''}${L.short} player stats`;
    const pager = d.pages > 1 ? `<div class="ld-pager"><button type="button" class="pill-btn" data-dact="page" data-v="${view.page - 1}" ${view.page <= 1 ? 'disabled' : ''}>‹ Prev</button><span class="muted" role="status">Page ${view.page} of ${d.pages} · ${esc(d.total)} players</span><button type="button" class="pill-btn" data-dact="page" data-v="${view.page + 1}" ${view.page >= d.pages ? 'disabled' : ''}>Next ›</button></div>` : '';
    const option = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
    const select = (kind, label, cur, opts, more = '') => `<select class="input" name="dt-${esc(kind)}" data-stpick="${kind}" data-was="${esc(cur)}" aria-label="${label}"${more}>${opts}</select>`;
    const byName = (a, b) => a.name.localeCompare(b.name);
    const mine = (((S().favorites || {})[r.lg] || {}).teams || []).map((x) => L.teamById(x)).filter(Boolean).sort(byName);
    const teamOpts = (list) => list.map((t) => option(t.id, t.name, pick.team)).join('');
    const others = teamOpts(L.teams.filter((t) => !mine.includes(t)).sort(byName));
    const noPos = L.positionNeedsTeam && !pick.team;
    const filters = `<div class="st-pick">${select('team', 'Team', pick.team, option('', 'All teams', pick.team) + (mine.length ? `<optgroup label="Followed">${teamOpts(mine)}</optgroup><optgroup label="Other teams">${others}</optgroup>` : others))}${
      places.list.length ? select('pos', 'Position', places.all ? pos : places.list.find((p) => p.group === r.id).key, (places.all ? option('', noPos ? 'Pick a team to filter by position' : places.all, pos) : '') + places.list.map((p) => option(p.key, p.label, places.all ? pos : p.group === r.id ? p.key : '')).join(''), noPos ? ' disabled' : '') : ''}${
      d.unranked ? '<small class="muted">Includes players with too few games to qualify.</small>' : ''}</div>`;
    const body = filters + (rows.length
      ? `<div class="st-wrap dt-scroll" tabindex="0" role="group" aria-label="${esc(title)}"><table class="st dt-full" aria-label="${esc(title)}"><thead><tr><th scope="col">Player</th>${cols.map(head).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>${HP.tables.legend(tkey('Stats'), cols.map(([c]) => [c.label, c.title]))}`
      : `<div class="empty">${pick.team || pos ? 'No players match these filters.' : 'ESPN has no players for this table yet.'}</div>`);
    setTitle(title);
    paint(shell(title, `${L.name} · Stats`, '#667085', marked(run, `<div class="dt-tabs">${tabs}</div><section class="card dt-card dt-full-card" aria-label="Stat table">${body}${pager}</section>`)), !refresh);
    retrySoon(r, run);
  }

  /* ---------- events ---------- */
  function overlayOpen() { return $('#picker').classList.contains('on') || $('#drawer').classList.contains('on') || $('#welcome').classList.contains('on') || !$('#board').hidden || !$('#wfull').hidden || $('#gsearch').open; }

  document.addEventListener('pointerdown', (e) => { st.down = e.target; }, true);
  document.addEventListener('click', (e) => {
    // The dimmed edge around the sheet closes it, unless the press began inside it (a text selection dragged out).
    if (e.target.id === 'detail' && st.down === e.target && st.route && !overlayOpen()) { close(); return; }
    const act = e.target.closest('[data-dact]');
    if (act) {
      e.preventDefault();
      const a = act.dataset.dact; const r = st.route;
      if (a === 'close') close();
      else if (a.startsWith('pl-')) arrangeAction(a, act.dataset.v);
      else if (a === 'sync') { st.syncOpen = !st.syncOpen; st.refocus = st.syncOpen ? '.dt-sync select' : '[data-dact="sync"]'; show(r, { refresh: true }); }
      else if (a === 'sync-off') { HP.sync.set(r.lg, r.id, 0); st.syncOpen = false; st.dirty = true; st.refocus = '[data-dact="sync"]'; show(r, { refresh: true }); }
      else if (a === 'league' && ui().page()) { const lg = r.lg; close(); ui().browseSport(lg); const tab = document.querySelector('#browse-tabs [aria-selected="true"]'); if (tab) tab.focus({ preventScroll: true }); }
      else if (a === 'league') { const lg = r.lg; leave(); if (ui().openTab) ui().openTab(lg); const tab = document.querySelector('#tabs [aria-current]'); if (tab) tab.focus({ preventScroll: true }); }
      else if (a === 'retry') { st.refocus = '[data-dact="retry"]'; show(r, { refresh: true }); }
      else if (a === 'crumb') goTo(st.trail.slice(0, +act.dataset.v + 1));
      else if (a === 'box-team') { st.boxTeam = act.dataset.v; st.refocus = `[data-dact="box-team"][data-v="${CSS.escape(st.boxTeam)}"]`; show(r, { refresh: true }); }
      else if (a === 'plays-mode') { st.plays = act.dataset.v === 'scoring' ? 'scoring' : 'all'; st.refocus = `[data-dact="plays-mode"][data-v="${st.plays}"]`; show(r, { refresh: true }); }
      else if (a === 'spray-load') {
        const g = st.sprayGame; if (!g || !HP.mlb) return;
        const key = `${g.league}:${g.id}`, asked = g.state, done = (v) => { st.spray = Object.assign({ key, state: asked }, v); if (same(st.route, r)) show(r, { refresh: true }); };
        st.spray = { key, status: 'loading' }; show(r, { refresh: true });
        HP.cache.expire((k) => k === `mlb:hits:${g.id}:${g.state}`); // "Check again" asks again
        HP.mlb.hits(g).then((data) => done({ status: 'ok', data }), () => done({ status: 'error' }));
      }
      else if (a === 'more') { const k = act.dataset.v; if (!st.open.delete(k)) st.open.add(k); st.refocus = `[data-dact="more"][data-v="${k}"]`; show(r, { refresh: true }); }
      else if (a === 'sort') {
        const key = act.dataset.v, was = viewOf(r);
        st.tables[`${r.lg}/${r.id}`] = { sort: key, asc: was.sort === key ? !was.asc : LG(r.lg).fewestFirst(key), page: 1 };
        st.refocus = `[data-dact="sort"][data-v="${CSS.escape(key)}"]`; show(r, { refresh: true });
      }
      else if (a === 'page') { st.tables[`${r.lg}/${r.id}`] = Object.assign({}, viewOf(r), { page: Math.max(1, +act.dataset.v || 1) }); st.refocus = '#dt-h'; show(r, { refresh: true }); }
      else if (a === 'shot-kind') { const k = act.dataset.v; if (!st.shotsOff.delete(k)) st.shotsOff.add(k); st.refocus = `[data-dact="shot-kind"][data-v="${CSS.escape(k)}"]`; show(r, { refresh: true }); }
      else if (a === 'plays-all') { st.playsAll = !st.playsAll; st.refocus = '[data-dact="plays-all"]'; show(r, { refresh: true }); }
      else if (a === 'ics') { const g = st.calGame; if (g && HP.ui.downloadCalendar([g], `homeplate-${g.away.abbr}-at-${g.home.abbr}`)) ui().toast('Calendar file downloaded'); }
      else if (a === 'reveal') { ui().revealed.add(act.dataset.v); st.refocus = '#dt-h'; show(r, { refresh: true }); }
      else if (a === 'follow-team') { HP.favs.toggleTeam(r.lg, r.id); HP.applyTheme(); st.dirty = true; st.refocus = '[data-dact="follow-team"]'; show(r, { refresh: true }); }
      else if (a === 'make-main') { HP.favs.setMain(r.lg, r.id); HP.applyTheme(); st.dirty = true; st.refocus = '#dt-h'; show(r, { refresh: true }); }
      else if (a === 'follow-player') {
        st.refocus = '[data-dact="follow-player"]';
        LG(r.lg).playerFull(r.id).then((d) => {
          const b = d.bio;
          HP.favs.togglePlayer(r.lg, { id: r.id, name: b.name, teamId: b.teamId, pos: b.posAbbr, jersey: String(b.jersey || '').replace(/^#/, ''), headshot: b.headshot });
          st.dirty = true; if (st.route && same(st.route, r)) show(r, { refresh: true });
        }).catch(() => { ui().toast("Couldn't update favorite right now. Try again."); });
      }
      return;
    }
    const el = e.target.closest('[data-nav]');
    if (!el) return;
    // A card can be a link as a whole; real controls inside it (links, buttons) keep their own job.
    if (ui().editing() || st.arranging) return; // while rearranging, a click on a card is part of arranging it
    const inner = e.target.closest('a, button, select, input, label');
    if (inner && inner !== el && el.contains(inner)) return;
    const [kind, lg, id] = String(el.dataset.nav).split('|');
    e.preventDefault();
    open(kind, lg, id);
  });

  document.addEventListener('submit', (e) => {
    if (!st.route || !e.target.matches('[data-sync]')) return;
    e.preventDefault();
    applySync(e.target);
  });

  document.addEventListener('change', (e) => {
    const kind = e.target.dataset && e.target.dataset.stpick, r = st.route;
    if (!kind || !r || r.kind !== 'stats') return;
    const go = kind === 'pos' && LG(r.lg).statPositions(r.id).list.find((p) => p.key === e.target.value);
    st.pick[r.lg] = Object.assign({}, pickOf(r.lg), { [kind]: e.target.value });
    Object.keys(st.tables).forEach((k) => { if (k.startsWith(`${r.lg}/`)) st.tables[k] = Object.assign({}, st.tables[k], { page: 1 }); });
    if (go && go.group !== r.id) { open('stats', r.lg, go.group); return; } // hockey's goalies and skaters have a table each
    const box = $('#detail .dt-full-card'); if (box) box.setAttribute('aria-busy', 'true');
    st.refocus = `[data-stpick="${kind}"]`; show(r, { refresh: true });
  });

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    const h = st.arranging && e.target.closest && e.target.closest('[data-plmove]');
    if (h && /^Arrow/.test(e.key)) { e.preventDefault(); moveBlock(h.dataset.plmove, /Up|Left/.test(e.key) ? -1 : 1); return; }
    if (e.key === 'Escape' && st.route && !overlayOpen()) { if (st.arranging) setArranging(false); else close(); }
  });

  function onHash() {
    if (st.closing) { // landed back on the page we started from after a close: clear it, keep the dashboard
      const on = savedTrail(parse(location.hash));
      if (on && last(on.trail).d > 0) return; // still the end of a jump made just before the close
      st.closing = false;
      if (parse(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* the dashboard still shows */ } }
      return;
    }
    if (st.going) {
      const { trail, fromDash, close: closed } = st.going; st.going = null;
      if (closed) { unwind(last(trail).d); return; }
      // Closing a page clears its address, and Forward can bring back the pages after it: put the page back in its place.
      if (!parse(location.hash)) { try { history.replaceState({ hpPage: { trail, fromDash } }, '', location.pathname + location.search + hashOf(last(trail))); } catch (e) { /* the dashboard shows instead */ } }
    }
    const r = parse(location.hash);
    // The same page can sit at two places in history, each with its own path to it.
    const path = (t) => (t || []).map((x) => `${hashOf(x)} ${x.d}`).join();
    const moved = () => { const s = savedTrail(r); return !!s && path(s.trail) !== path(st.trail); };
    if (r) { if (!same(r, st.route) || moved()) show(r); } else hide();
  }
  window.addEventListener('hashchange', onHash);
  // Going back across a header-tab change (/nhl back to /#/team/nhl/29) is a new path, and between two visits to one page the address
  // is the same, so the browser sends no hashchange for either. Where it sends both, the second finds nothing left to do.
  window.addEventListener('popstate', onHash);

  /** Redraw an open game or team page after scores in its league moved, keeping it up if that fails. A page still
      loading is left to finish. */
  function rescore(leagues) {
    const r = st.route;
    if (!r || r.kind === 'player' || r.kind === 'stats' || !st.painted || !leagues.has(r.lg)) return;
    HP.cache.expire((k) => k === fullKey(r.lg, r.id));
    show(r, { refresh: true, timer: true });
  }

  /** Brings the open page up to date at once, rather than at its next timed refresh. */
  function wake() {
    const r = st.route;
    if (!r || !st.painted || (r.kind !== 'game' && r.kind !== 'team')) return null;
    show(r, { refresh: true, timer: true });
    return st.loading;
  }
  /** After a page is painted from saved data because the request failed: ask again soon. */
  function retrySoon(r, run) {
    if (!run.fellBack || !S().autoRefresh) { st.fails = 0; return; }
    clearInterval(st.timer);
    const again = () => {
      if (!st.route || !same(st.route, r)) return;
      if (document.hidden) st.timer = setTimeout(again, 30000); else show(r, { refresh: true, timer: true });
    };
    st.timer = setTimeout(again, HP.retryDelay(st.fails++));
  }
  /** A page's body, marked when it came from saved data. */
  const marked = (run, html) => (run.fellBack ? HP.staleNote(run) + HP.unlive(html, HP.oldLeagues(run)) : html);

  HP.detail = { arrange: setArranging, arranging: () => st.arranging, rescore, wake, parse, hashOf, open, close, show, hide, leave, current: () => st.route, title: () => st.title || '', start: () => { onHash(); return st.loading; } };
})(window.HP);
