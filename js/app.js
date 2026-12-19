/* HomePlate: UI. Plain DOM, event delegation, no frameworks, no inline handlers. */
(function (HP) {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const S = () => HP.settings.get();
  const h24 = () => S().timeFormat === '24';
  const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#667085');
  const LG = (id) => HP.leagues[id];

  const ui = {
    date: new Date(),          // day shown in the games widget
    expanded: new Set(),       // expanded games, "league:id"
    revealed: new Set(),       // spoiler-free mode: games whose score was revealed ("league:id")
    schedTeam: null,           // "league:id"
    pickerTab: 'teams',
    pickerLeague: null,
    pickerTeam: null,
    pickerQuery: '',
    pickerFocus: false,
    token: 0,
    seq: {},                   // per-widget request counter (drops stale responses)
    liveSeen: false,
    editing: false,            // layout edit mode (drag and drop)
    tick: 0,
  };
  const gkey = (g) => `${g.league}:${g.id}`;

  /* ---------------- context: which leagues the current tab covers ---------------- */
  function view() { return S().view; }
  /** Leagues shown on the current tab. Home = leagues with favorites (else enabled pro leagues). */
  function ctxLeagues() {
    const v = view();
    if (v !== 'home') return LG(v) ? [v] : [];
    const withFavs = Object.keys(HP.leagues).filter((id) => HP.favs.teams(id).length || HP.favs.players(id).length);
    if (withFavs.length) return withFavs;
    return S().leagues.filter((id) => !LG(id).college).slice(0, 4);
  }
  /** Favorite teams on the current tab, main team first. */
  function ctxFavs() {
    const lgs = new Set(ctxLeagues());
    return HP.favs.all().filter((f) => lgs.has(f.lg) && LG(f.lg).teamById(f.id));
  }
  const teamOf = (lg, id) => LG(lg) && LG(lg).teamById(id);
  const tc = (t) => safeColor(t && (HP.luminance(t.color) < 0.03 && t.color2 && HP.luminance(t.color2) > 0.03 && HP.luminance(t.color2) < 0.8 ? HP.mix(t.color, t.color2, 0.55) : t.color));

  /* ---------------- small view helpers ---------------- */
  function logo(t, cls = '') {
    const c = safeColor(t.color);
    const src = HP.safeUrl(t.logo);
    if (!S().showLogos || !src) return `<span class="badge ${cls}" style="background:${c}">${HP.esc(String(t.abbr || '?').slice(0, 4))}</span>`;
    return `<img class="logo ${cls}" src="${HP.esc(src)}" alt="" loading="lazy" data-abbr="${HP.esc(String(t.abbr || '?').slice(0, 4))}" data-color="${c}">`;
  }
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.classList.contains('logo')) {
      const b = document.createElement('span');
      b.className = img.className.replace('logo', 'badge');
      b.style.background = img.dataset.color || '#667085';
      b.textContent = img.dataset.abbr || '?';
      img.replaceWith(b);
    } else if (img.classList.contains('avatar')) img.removeAttribute('src');
    else img.remove();
  }, true);

  const skeleton = (n = 3) => Array.from({ length: n }, () => '<div class="skeleton"></div>').join('');
  const errBox = (msg) => `<div class="err">Couldn't load this right now (${HP.esc(msg)}). It will retry automatically.</div>`;
  const lgTag = (lg) => `<span class="lg-tag">${HP.esc(LG(lg).short)}</span>`;
  const rankTag = (t) => (t.rank ? `<span class="rank">${HP.esc(t.rank)}</span>` : '');

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  /** Compact record from a standings row, e.g. "22-10-5 · 49 PTS" or "11-2 · 7-2 Conf". */
  function recordText(L, row) {
    if (!row) return '';
    const m = {}; L.standingCols.forEach(([label], i) => { m[label] = row.cells[i]; });
    if (m.Overall) return m.Overall + (m.Conf ? ` · ${m.Conf} conf` : '');
    const parts = [m.W, m.L];
    ['OTL', 'T', 'D'].forEach((k) => { if (m[k] && m[k] !== '0') parts.push(m[k]); });
    let s = parts.filter((x) => x !== undefined && x !== '').join('-');
    if (m.PTS) s += ` · ${m.PTS} pts`; else if (m.PCT) s += ` · ${m.PCT}`;
    return s;
  }
  function findRow(st, teamId) {
    for (const g of st.groups) { const i = g.rows.findIndex((r) => r.teamId === String(teamId)); if (i >= 0) return { row: g.rows[i], pos: i + 1, group: g.name }; }
    return null;
  }

  /* ---------------- header ---------------- */
  function updateClock() {
    const now = new Date();
    $('#clock').classList.toggle('hidden', !S().showClock);
    $('#clock-t').textContent = HP.fmtTime(now, h24());
    $('#clock-d').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  let heroLine = '';
  function renderGreeting() {
    const s = S();
    $('#greet').classList.toggle('hidden', !s.showGreeting);
    const hr = new Date().getHours();
    const part = hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening';
    $('#greet-h').textContent = `Good ${part}${s.userName ? ', ' + s.userName : ''}`;
    $('#greet-p').textContent = heroLine || 'Here is what is happening around your leagues.';
  }
  function renderTabs() {
    const v = view();
    const tabs = [['home', 'My Teams'], ...S().leagues.map((id) => [id, LG(id).short])];
    const ico = (id) => HP.icon ? HP.icon(id === 'home' ? 'star' : LG(id).sport) : '';
    $('#tabs').innerHTML = tabs.map(([id, label]) => `<button class="tab" role="tab" data-act="view" data-v="${HP.esc(id)}" aria-selected="${v === id}">${ico(id)}<span>${HP.esc(label)}</span></button>`).join('');
  }

  /* ---------------- widgets ---------------- */
  const W = {};

  /* --- My teams (hero cards) --- */
  W.myteams = {
    bare: true, col: 'main',
    async body() {
      const favs = ctxFavs();
      heroLine = '';
      if (!favs.length) {
        renderGreeting();
        const where = view() === 'home' ? '' : ` in ${LG(view()).name}`;
        return `<div class="card"><div class="empty">Pick favorite teams${HP.esc(where)} to see their next game, live score and record here.<br><br><button class="btn primary" data-act="open-picker" data-v="teams">Choose teams</button></div></div>`;
      }
      const now = new Date();
      const lgs = [...new Set(favs.map((f) => f.lg))];
      const per = {};
      await Promise.all(lgs.map(async (lg) => {
        const L = LG(lg);
        const [st, today, yday] = await Promise.all([
          L.standings().catch(() => ({ groups: [] })), L.scoreboard(now).catch(() => []), L.scoreboard(HP.addDays(now, -1)).catch(() => []),
        ]);
        per[lg] = { st, todays: [...today, ...yday.filter((g) => g.state === 'in')] };
      }));
      const cards = await HP.pool(favs, 4, async ({ lg, id }) => {
        const L = LG(lg); const t = L.teamById(id); const { st, todays } = per[lg];
        const sched = await L.teamSchedule(id).catch(() => []);
        const fresh = (g) => todays.find((x) => x.id === g.id) || g;
        const nowMs = Date.now();
        const all = sched.map(fresh);
        todays.forEach((g) => { if ((g.home.id === id || g.away.id === id) && !all.some((x) => x.id === g.id)) all.push(g); });
        const live = all.find((g) => g.state === 'in');
        const next = all.filter((g) => g.state === 'pre' && new Date(g.date).getTime() > nowMs - 3 * 3600e3).sort((a, b) => new Date(a.date) - new Date(b.date))[0];
        const last = all.filter((g) => g.state === 'post').sort((a, b) => new Date(b.date) - new Date(a.date))[0];
        return { lg, L, t, game: live || next, live: !!live, last, found: findRow(st, id) };
      });
      if (cards.some((c) => c && c.live)) ui.liveSeen = true;
      // Chronological: live games first, then by start time; teams with no game last.
      const when = (c) => (c.live ? -Infinity : c.game ? new Date(c.game.date).getTime() : Infinity);
      const sorted = cards.filter(Boolean).map((c, i) => ({ c, i })).sort((a, b) => (when(a.c) - when(b.c)) || (a.i - b.i)).map((x) => x.c);
      // Greeting follows the main team; fall back to the soonest game if it has none.
      const first = (cards[0] && cards[0].game) ? cards[0] : sorted.find((c) => c.game);
      if (first && first.game) {
        const g = first.game; const home = g.home.id === first.t.id; const opp = home ? g.away : g.home;
        const d = new Date(g.date);
        heroLine = first.live ? `The ${first.t.short} are playing right now.` : `The ${first.t.short} play ${(() => { const l = HP.fmtDayLabel(d); return /^(Today|Tomorrow|Yesterday)$/.test(l) ? l.toLowerCase() : 'on ' + l; })()} ${home ? 'vs' : 'at'} ${opp.short} at ${HP.fmtTime(d, h24())}.`;
      }
      renderGreeting();
      const style = S().heroStyle;
      return style === 'list' ? heroList(sorted) : `<div class="hero-grid">${sorted.map(heroCard).join('')}</div>`;
    },
  };

  /** Small facts for the list style. */
  function heroBits(c) {
    const { t, game: g } = c;
    if (!g) return null;
    const home = g.home.id === t.id;
    const opp = home ? g.away : g.home;
    const hide = S().hideScores && !ui.revealed.has(gkey(g));
    const live = g.state === 'in';
    const score = live ? (hide ? '• – •' : `${g.away.score ?? 0} – ${g.home.score ?? 0}`) : '';
    return { g, home, opp, live, score, d: new Date(g.date) };
  }

  function heroList(cards) {
    const multi = new Set(cards.map((c) => c.lg)).size > 1;
    const rows = cards.map((c) => {
      const { lg, L, t, found } = c;
      const b = heroBits(c);
      const rec = found ? `${recordText(L, found.row)} · ${HP.ordinal(found.pos)} in ${found.group}` : '';
      if (!b) return `<div class="row hl-row" style="--tc:${tc(t)}"><div class="hl-when muted">—</div>${logo(t, 'sm')}<div class="grow"><div class="t1">${HP.esc(t.name)}${multi ? lgTag(lg) : ''}</div><div class="t2">No upcoming games${rec ? ' · ' + HP.esc(rec) : ''}</div></div></div>`;
      const { g, home, opp, live, score, d } = b;
      const when = live ? `<span class="chip live">Live</span>` : `<b>${HP.esc(HP.fmtDayLabel(d))}</b><small>${HP.esc(HP.fmtTime(d, h24()))}</small>`;
      return `<div class="row hl-row ${live ? 'live' : ''}" style="--tc:${tc(t)}"><div class="hl-when">${when}</div>${logo(t, 'sm')}<div class="grow"><div class="t1">${HP.esc(t.short)} ${home ? 'vs' : 'at'} ${rankTag(opp)}${HP.esc(opp.short)}${multi ? lgTag(lg) : ''}</div><div class="t2">${HP.esc(rec)}</div></div><div class="r">${live ? `<b>${HP.esc(score)}</b><br><small>${HP.esc(g.status)}</small>` : HP.esc(g.broadcasts.slice(0, 2).join(', '))}</div></div>`;
    }).join('');
    return `<div class="card hl">${rows}</div>`;
  }

  function heroCard(c) {
    const { lg, L, t, game: g, last, found } = c;
    const s = S();
    const multi = view() === 'home' && new Set(ctxFavs().map((f) => f.lg)).size > 1;
    let inner;
    if (g) {
      const live = g.state === 'in';
      const d = new Date(g.date);
      const hide = s.hideScores && !ui.revealed.has(gkey(g));
      const side = (x) => `<div class="hero-team">${logo(x, 'lg')}<span>${rankTag(x)}${HP.esc(x.short)}</span><small>${HP.esc(x.record || '')}</small></div>`;
      const mid = live
        ? `<div class="hero-score">${hide ? '<span class="hidden-score">• – •</span>' : `${HP.esc(g.away.score ?? 0)} – ${HP.esc(g.home.score ?? 0)}`}</div><div class="hero-sub">${HP.esc(g.status)}</div>${g.situation && !hide ? `<div class="hero-sub">${HP.esc(g.situation)}</div>` : ''}`
        : `<div class="hero-when">${HP.esc(HP.fmtDayLabel(d))}</div><div class="hero-score" style="font-size:1.5rem">${HP.esc(HP.fmtTime(d, h24()))}</div>`;
      inner = `<div class="lbl">${live ? '<span class="chip live">Live</span>' : 'Next game'} <span class="tn">${HP.esc(t.name)}</span>${multi ? lgTag(lg) : ''}</div>
        <div class="hero-row">${side(g.away)}<div class="hero-mid">${mid}</div>${side(g.home)}</div>
        <div class="hero-foot">${g.venue ? `<span>${HP.esc(g.venue)}</span>` : ''}${g.broadcasts.length ? `<span>📺 ${HP.esc(g.broadcasts.slice(0, 3).join(', '))}</span>` : ''}${g.note ? `<span>${HP.esc(g.note)}</span>` : ''}</div>`;
    } else {
      inner = `<div class="lbl"><span class="tn">${HP.esc(t.name)}</span>${multi ? lgTag(lg) : ''}</div><div class="hero-row"><div class="hero-team">${logo(t, 'lg')}</div><div class="hero-mid hero-sub">No upcoming games scheduled</div><div></div></div>`;
    }
    let lastLine = '';
    if (last) {
      const home = last.home.id === t.id; const me = home ? last.home : last.away; const opp = home ? last.away : last.home;
      const res = me.score > opp.score ? 'W' : me.score < opp.score ? 'L' : 'T';
      const hide = s.hideScores && !ui.revealed.has(gkey(last));
      const extra = /OT|SO|\//.test(last.status) ? ' (' + HP.esc(last.status.replace(/^Final\/?/, '')) + ')' : '';
      lastLine = `<span>Last: <b>${hide ? 'hidden' : `${res} ${HP.esc(me.score)}–${HP.esc(opp.score)}`}</b> ${home ? 'vs' : 'at'} ${HP.esc(opp.abbr)}${hide ? '' : extra}</span>`;
    }
    const rec = found ? `<span><b>${HP.esc(recordText(L, found.row))}</b></span><span>${HP.esc(HP.ordinal(found.pos))} in ${HP.esc(found.group)}</span>` : '';
    const foot = (rec || lastLine) ? `<div class="hero-rec">${rec}${lastLine}</div>` : '';
    return `<article class="card hero ${g && g.state === 'in' ? 'live' : ''}" style="--tc:${tc(t)}">${inner}${foot}</article>`;
  }

  /* --- Games for a day --- */
  W.games = {
    col: 'main', title: 'Games',
    head() {
      const s = S();
      const college = ctxLeagues().some((id) => LG(id).college);
      const opts = [['all', 'All'], ...(college ? [['top25', 'Top 25']] : []), ['favorites', 'Favorites']];
      const cur = opts.some(([v]) => v === s.gamesFilter) ? s.gamesFilter : 'all';
      return `<div class="seg" role="group" aria-label="Filter games">${opts.map(([v, l]) => `<button data-act="filter" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>
        <div class="date-nav"><button class="pill-btn" data-act="date-prev" aria-label="Previous day">‹</button><button class="pill-btn" data-act="date-today">Today</button><button class="pill-btn" data-act="date-next" aria-label="Next day">›</button></div>`;
    },
    async body() {
      const s = S();
      const today = new Date(); today.setHours(12, 0, 0, 0);
      const sel = new Date(ui.date); sel.setHours(12, 0, 0, 0);
      const start = new Date(Math.min(HP.addDays(today, -s.daysBack), HP.addDays(sel, -1)));
      const end = new Date(Math.max(HP.addDays(today, s.daysAhead), HP.addDays(sel, 1)));
      const days = [];
      for (let d = new Date(start); d <= end; d = HP.addDays(d, 1)) days.push(new Date(d));
      const strip = `<div class="day-strip" role="group" aria-label="Pick a day">${days.map((d) => `<button class="day" data-act="date-pick" data-v="${HP.ymd(d)}" aria-pressed="${HP.sameDay(d, sel)}">${d.toLocaleDateString([], { weekday: 'short' })}<b>${d.getDate()}</b>${HP.sameDay(d, today) ? '<span class="dot"></span>' : ''}</button>`).join('')}</div>`;

      const lgs = ctxLeagues();
      const college = lgs.some((id) => LG(id).college);
      const filter = s.gamesFilter === 'top25' && !college ? 'all' : s.gamesFilter;
      const isHome = view() === 'home';
      const lists = await Promise.all(lgs.map((lg) => LG(lg).scoreboard(sel).then((gs) => ({ lg, gs }), (e) => ({ lg, gs: [], err: e }))));
      if (lists.length && lists.every((x) => x.err)) throw lists[0].err;
      let total = 0;
      const sections = lists.map(({ lg, gs, err }) => {
        const L = LG(lg);
        if (gs.some((g) => g.state === 'in')) ui.liveSeen = true;
        const fav = (g) => !!HP.favs.gameFav(lg, g);
        let list = gs;
        if (filter === 'favorites') list = list.filter(fav);
        else if (filter === 'top25') list = list.filter((g) => fav(g) || (L.college ? (g.home.rank || g.away.rank) : true));
        else if (isHome && L.college) list = list.filter((g) => fav(g) || g.home.rank || g.away.rank); // keep Home readable
        if (s.favoritesFirst) list = list.slice().sort((a, b) => fav(b) - fav(a));
        total += list.length;
        if (!list.length && !err) return '';
        const head = lgs.length > 1 ? `<div class="row lg-head"><b>${HP.esc(L.name)}</b>${isHome && L.college && filter === 'all' ? '<span class="muted">Your teams and Top 25</span>' : ''}<span class="muted" style="margin-left:auto">${list.length}</span></div>` : '';
        return head + (err ? errBox(err.message || 'network error') : list.map(gameRow).join(''));
      }).join('');
      const label = `<div class="row" style="background:var(--surface2)"><b>${HP.esc(HP.fmtDayLabel(sel))}</b><span class="muted">${HP.esc(sel.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }))}</span><span class="muted" style="margin-left:auto">${total} game${total === 1 ? '' : 's'}</span></div>`;
      if (!total && !sections) {
        // Point to the next day with games (weekly sports like football often have empty days)
        let next = null;
        for (let i = 1; i <= 7 && !next && filter !== 'favorites'; i++) {
          const d = HP.addDays(sel, i);
          const any = await Promise.all(lgs.map((lg) => LG(lg).scoreboard(d).catch(() => [])));
          if (any.some((gs) => gs.length)) next = d;
        }
        const hint = next ? `<br><br><button class="pill-btn" data-act="date-pick" data-v="${HP.ymd(next)}">Next games: ${HP.esc(HP.fmtDayLabel(next))} ›</button>` : '';
        return strip + label + `<div class="empty">${filter === 'favorites' ? 'None of your teams play this day.' : 'No games scheduled.'}${hint}</div>`;
      }
      return strip + label + sections;
    },
  };

  function gameRow(g) {
    const s = S(); const lg = g.league;
    const favId = HP.favs.gameFav(lg, g);
    const ft = favId ? teamOf(lg, favId) : null;
    const started = g.state === 'in' || g.state === 'post';
    const hide = s.hideScores && !ui.revealed.has(gkey(g)) && started;
    const lost = (me, other) => !hide && g.state === 'post' && me.score < other.score;
    const team = (x, o) => `<div class="tm ${lost(x, o) ? 'lost' : ''}">${logo(x)}<span class="nm">${rankTag(x)}${HP.esc(x.name)}${HP.favs.isTeam(lg, x.id) ? ' <span class="star" title="Favorite">★</span>' : ''}<span class="rec">${HP.esc(x.record)}</span></span>${started ? `<span class="sc">${hide ? '<span class="hidden-score">–</span>' : HP.esc(x.score ?? '')}</span>` : ''}</div>`;
    const d = new Date(g.date);
    let side;
    if (g.state === 'in') side = `<span class="chip live">Live</span><span class="big">${HP.esc(g.status)}</span>${g.situation && !hide ? `<span>${HP.esc(g.situation)}</span>` : ''}`;
    else if (g.state === 'post') side = `<span class="chip">${HP.esc(g.status)}</span>`;
    else if (g.state === 'postponed') side = `<span class="chip">${HP.esc(g.status || 'Postponed')}</span>`;
    else side = `<span class="big">${HP.esc(HP.fmtTime(d, h24()))}</span><span>${HP.esc(g.broadcasts.slice(0, 2).join(', '))}</span>`;
    const k = gkey(g); const open = ui.expanded.has(k);
    return `<div class="game ${favId ? 'fav' : ''}" style="--tc:${ft ? tc(ft) : 'transparent'}">
      <button class="game-main" data-act="game-toggle" data-id="${HP.esc(k)}" aria-expanded="${open}">
        <div>${team(g.away, g.home)}${team(g.home, g.away)}</div>
        <div class="game-side">${side}</div>
      </button>
      ${open ? `<div class="detail" data-detail="${HP.esc(k)}">${detailStatic(g, hide)}<div data-dyn>Loading…</div></div>` : ''}
    </div>`;
  }

  function lineScore(g) {
    const L = LG(g.league);
    const n = Math.max(g.away.linescores.length, g.home.linescores.length);
    if (!n || L.sport === 'soccer') return '';
    const heads = Array.from({ length: n }, (_, i) => `<th>${HP.esc(L.periodLabel(i, g))}</th>`).join('');
    const row = (t) => `<tr><td class="team">${HP.esc(t.abbr)}</td>${Array.from({ length: n }, (_, i) => `<td>${HP.esc(t.linescores[i] ?? '')}</td>`).join('')}<td class="pts">${HP.esc(t.score ?? '')}</td></tr>`;
    return `<div class="ls-wrap"><table class="st ls"><thead><tr><th></th>${heads}<th>T</th></tr></thead><tbody>${row(g.away)}${row(g.home)}</tbody></table></div>`;
  }

  function detailStatic(g, hide) {
    const bits = [];
    if (g.venue) bits.push(`<span>📍 ${HP.esc(g.venue)}</span>`);
    if (g.broadcasts.length) bits.push(`<span>📺 ${HP.esc(g.broadcasts.join(', '))}</span>`);
    if (g.odds && g.odds.details) bits.push(`<span>Line: ${HP.esc(g.odds.details)}${g.odds.overUnder ? ' · O/U ' + HP.esc(g.odds.overUnder) : ''}</span>`);
    if (g.note) bits.push(`<span>${HP.esc(g.note)}</span>`);
    let html = `<div class="meta-line">${bits.join('')}</div>`;
    if (hide) html += `<div><button class="pill-btn" data-act="reveal" data-id="${HP.esc(gkey(g))}">Reveal score &amp; details</button></div>`;
    else if (g.state === 'in' || g.state === 'post') html += lineScore(g);
    return html;
  }

  async function loadDetail(k) {
    const box = document.querySelector(`[data-detail="${CSS.escape(k)}"] [data-dyn]`);
    if (!box) return;
    const [lg, gid] = k.split(':');
    const L = LG(lg); if (!L) return;
    const day = await L.scoreboard(ui.date).catch(() => []);
    const g = day.find((x) => x.id === gid);
    if (!g) { box.textContent = ''; return; }
    const started = g.state === 'in' || g.state === 'post';
    if (S().hideScores && !ui.revealed.has(k) && started) { box.textContent = ''; return; }
    let html = '';
    if (g.state === 'pre') {
      const pr = [g.away, g.home].filter((t) => t.goalie);
      if (pr.length) html += `<div><h4>Probable starters</h4>${pr.map((t) => `<div>${HP.esc(t.abbr)}: ${HP.esc(t.goalie.name)}</div>`).join('')}</div>`;
    }
    try {
      const d = await L.gameDetail(gid, g.state === 'in');
      if (d.goals.length) {
        html += `<div><h4>Scoring</h4>${d.goals.map((x) => { const t = x.teamId && teamOf(lg, x.teamId); return `<div class="goal"><span class="when">${HP.esc(x.period || '')} ${HP.esc(x.clock || '')}</span><span>${t ? `<b>${HP.esc(t.abbr)}</b> ` : ''}${HP.esc(x.text)}</span><span class="scr">${HP.esc(x.away)}–${HP.esc(x.home)}</span></div>`; }).join('')}</div>`;
      }
      if (d.stars.length) html += `<div><h4>Three stars</h4>${d.stars.map((x) => `<div>${HP.esc(x.label)}: <b>${HP.esc(x.name)}</b> ${x.teamId && teamOf(lg, x.teamId) ? '(' + HP.esc(teamOf(lg, x.teamId).abbr) + ')' : ''}</div>`).join('')}</div>`;
      if (d.seriesSummary) html += `<div class="muted">Season series: ${HP.esc(d.seriesSummary)}</div>`;
    } catch (e) { html += `<div class="muted">Game details are not available yet.</div>`; }
    const leaders = [g.away, g.home].filter((t) => t.leaders && t.leaders.length);
    if (leaders.length && started) html += `<div class="leaders">${leaders.map((t) => `<div><h4>${HP.esc(t.abbr)} leaders</h4>${t.leaders.map((l) => `<div>${HP.esc(l.label)}: <b>${HP.esc(l.name)}</b> (${HP.esc(l.value)})</div>`).join('')}</div>`).join('')}</div>`;
    const link = HP.safeUrl(g.link);
    if (link) html += `<div><a href="${HP.esc(link)}" target="_blank" rel="noopener noreferrer">Full game page on ESPN ↗</a></div>`;
    if (document.body.contains(box)) box.innerHTML = html;
  }

  /* --- Team schedule --- */
  W.schedule = {
    col: 'side', title: 'Team schedule',
    head() { return ''; },
    async body() {
      const favs = ctxFavs();
      if (!favs.length) return `<div class="empty">Choose a favorite team to see its schedule.</div>`;
      const keys = favs.map((f) => `${f.lg}:${f.id}`);
      if (!keys.includes(ui.schedTeam)) ui.schedTeam = keys[0];
      const multiLg = new Set(favs.map((f) => f.lg)).size > 1;
      const tabs = favs.length > 1 ? `<div class="team-tabs">${favs.map((f) => { const k = `${f.lg}:${f.id}`; const t = teamOf(f.lg, f.id); return `<button class="pill-btn" data-act="sched-team" data-id="${HP.esc(k)}" aria-pressed="${k === ui.schedTeam}">${HP.esc(t.abbr)}${multiLg ? ` <small>${HP.esc(LG(f.lg).short)}</small>` : ''}</button>`; }).join('')}</div>` : '';
      const [lg, tid] = ui.schedTeam.split(':');
      const L = LG(lg); const t = L.teamById(tid); const s = S();
      const sched = await L.teamSchedule(tid);
      const now = Date.now();
      const done = sched.filter((g) => g.state === 'post').slice(-3);
      const upcoming = sched.filter((g) => (g.state === 'pre' || g.state === 'in') && new Date(g.date).getTime() > now - 6 * 3600e3).slice(0, 6);
      const row = (g) => {
        const home = g.home.id === t.id; const opp = home ? g.away : g.home; const me = home ? g.home : g.away;
        const d = new Date(g.date);
        let r;
        if (g.state === 'post') {
          const res = me.score > opp.score ? 'W' : me.score < opp.score ? 'L' : 'T';
          const hide = s.hideScores && !ui.revealed.has(gkey(g));
          r = hide ? '<span class="chip">Final</span>' : `<span class="chip ${res === 'W' ? 'win' : res === 'L' ? 'loss' : ''}">${res}</span> ${HP.esc(me.score)}–${HP.esc(opp.score)}${/OT|SO/.test(g.status) ? ' ' + HP.esc(g.status.replace(/^Final\/?/, '')) : ''}`;
        } else if (g.state === 'in') r = `<span class="chip live">Live</span>`;
        else r = HP.esc(HP.fmtTime(d, h24()));
        return `<div class="row">${logo(opp, 'sm')}<div class="grow"><div class="t1">${home ? 'vs' : '@'} ${rankTag(opp)}${HP.esc(opp.name)}</div><div class="t2">${HP.esc(HP.fmtShortDate(d))}</div></div><div class="r">${r}</div></div>`;
      };
      return tabs + `<div style="padding-top:8px">${done.map(row).join('')}${upcoming.map(row).join('') || '<div class="empty">No more games scheduled.</div>'}</div>`;
    },
  };

  /* --- Standings --- */
  function standingsLeague() {
    if (view() !== 'home') return view();
    const m = HP.favs.main();
    if (m && ctxLeagues().includes(m.lg)) return m.lg;
    return ctxLeagues()[0];
  }
  W.standings = {
    col: 'side', title: 'Standings',
    head() { return ''; },
    async body() {
      const lg = standingsLeague();
      if (!lg) return `<div class="empty">Choose a league to see standings.</div>`;
      const L = LG(lg);
      const st = await L.standings();
      if (!st.groups.length) return `<div class="empty">Standings aren't available right now.</div>`;
      // options: each group, each parent (conference), and the whole league (pro only)
      const parents = [...new Set(st.groups.map((g) => g.parent).filter(Boolean))];
      const opts = [];
      st.groups.forEach((g) => opts.push([`g:${g.name}`, g.name]));
      parents.forEach((p) => opts.push([`p:${p}`, p]));
      if (!L.college) opts.push(['all', `Entire ${L.short}`]);
      let cur = S().standingsGroup[lg];
      if (!opts.some(([v]) => v === cur)) {
        const fav = HP.favs.teams(lg).map((id) => findRow(st, id)).find(Boolean);
        cur = fav ? `g:${fav.group}` : opts[0][0];
      }
      let rows;
      if (cur === 'all' || cur.startsWith('p:')) {
        const par = cur.slice(2);
        rows = st.groups.filter((g) => cur === 'all' || g.parent === par).flatMap((g) => g.rows)
          .sort((a, b) => { for (let i = 0; i < a.sort.length; i++) { const d = (b.sort[i] || 0) - (a.sort[i] || 0); if (d) return d; } return 0; });
      } else rows = (st.groups.find((g) => g.name === cur.slice(2)) || st.groups[0]).rows;
      const favs = HP.favs.teams(lg);
      const select = `<div class="st-pick"><label class="sr" for="st-group">Standings group</label>${view() === 'home' ? `<span class="lg-tag">${HP.esc(L.short)}</span>` : ''}<select class="input" id="st-group" data-lg="${HP.esc(lg)}">${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${v === cur ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select></div>`;
      const cols = L.standingCols;
      const tr = (r, i) => { const t = L.teamById(r.teamId) || { abbr: r.abbr, color: '#667085' }; return `<tr class="${favs.includes(r.teamId) ? 'fav' : ''}"><td class="team"><span class="rk">${i + 1}</span>${logo(t, 'sm')}<span title="${HP.esc(r.name)}">${HP.esc(L.college ? (t.city || r.abbr) : r.abbr)}</span></td>${r.cells.map((c, j) => `<td class="${['PTS', 'PCT', 'Overall'].includes(cols[j][0]) ? 'pts' : ''}">${HP.esc(c)}</td>`).join('')}</tr>`; };
      return select + `<div class="st-wrap"><table class="st"><thead><tr><th>Team</th>${cols.map(([l]) => `<th>${HP.esc(l)}</th>`).join('')}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>`;
    },
  };

  /* --- Favorite players --- */
  const LABEL = { WINS: 'W' };
  W.players = {
    col: 'side', title: 'My players',
    head() { return `<button class="pill-btn" data-act="open-picker" data-v="players">Edit</button>`; },
    async body() {
      const lgs = ctxLeagues();
      const ps = lgs.flatMap((lg) => HP.favs.players(lg).map((p) => ({ lg, p })));
      if (!ps.length) return `<div class="empty">Follow players to see their season stats here.<br><br><button class="btn primary" data-act="open-picker" data-v="players">Choose players</button></div>`;
      const out = await HP.pool(ps, 4, async ({ lg, p }) => ({ lg, p, d: await LG(lg).player(p.id).catch(() => null) }));
      const multi = new Set(ps.map((x) => x.lg)).size > 1;
      return out.filter(Boolean).map(({ lg, p, d }) => {
        const L = LG(lg); const t = L.teamById(p.teamId) || { abbr: '', color: '#667085' };
        let stats;
        if (d && d.stats.length) {
          let pick = L.statPrefs(p.pos).map((l) => d.stats.find((x) => x.label === l)).filter(Boolean);
          if (pick.length < 3) pick = d.stats.slice(0, 5);
          stats = `<div class="stats">${pick.map((x) => `<div class="stat"><b>${HP.esc(x.value)}</b><span>${HP.esc(LABEL[x.label] || x.label)}</span></div>`).join('')}</div>`;
        } else stats = `<div class="sub">Stats not available</div>`;
        const lg0 = d && d.games && d.games[0];
        if (lg0) {
          let want = L.lastGamePrefs(p.pos).map((l) => lg0.stats.find((x) => x.label === l)).filter(Boolean);
          if (want.length < 2) want = lg0.stats.slice(0, 4);
          const bits = want.filter((x) => x.value !== undefined).map((x) => `${HP.esc(x.label === 'TOI/G' ? 'TOI' : x.label)} ${HP.esc(x.value)}`);
          stats += `<div class="sub" style="margin-top:6px">Last game: ${HP.esc(lg0.atVs || '')} ${HP.esc(lg0.opp || '')}${S().hideScores ? '' : ` · ${HP.esc(lg0.result || '')} ${HP.esc(lg0.score || '')}`} · ${bits.join(' · ')}</div>`;
        }
        const hs = HP.safeUrl(p.headshot);
        return `<div class="player" style="--tc:${tc(t)}">
          ${hs ? `<img class="avatar" src="${HP.esc(hs)}" alt="" loading="lazy">` : '<span class="avatar"></span>'}
          <div><div class="nm">${HP.esc(p.name)}${multi ? lgTag(lg) : ''}</div><div class="sub">${HP.esc(t.abbr)}${p.pos ? ' · ' + HP.esc(p.pos) : ''}${p.jersey ? ' · #' + HP.esc(p.jersey) : ''} · This season</div>${stats}</div></div>`;
      }).join('');
    },
  };

  /* --- News --- */
  W.news = {
    col: 'side', title: 'News',
    head() { return ''; },
    async body() {
      const favs = ctxFavs().slice(0, 4);
      const reqs = favs.length ? favs.map((f) => [f.lg, f.id]) : ctxLeagues().slice(0, 3).map((lg) => [lg, null]);
      const lists = await Promise.all(reqs.map(([lg, id]) => LG(lg).news(id).catch(() => [])));
      const seen = new Set(); const items = [];
      lists.flat().sort((a, b) => new Date(b.published) - new Date(a.published)).forEach((a) => { if (!seen.has(a.id)) { seen.add(a.id); items.push(a); } });
      if (!items.length) return `<div class="empty">No news right now.</div>`;
      const multi = new Set(reqs.map((r) => r[0])).size > 1;
      return items.slice(0, 8).map((a) => `<a class="news" href="${HP.esc(HP.safeUrl(a.url))}" target="_blank" rel="noopener noreferrer"><div><div class="h">${HP.esc(a.headline)}</div><div class="m">${HP.esc(HP.timeAgo(a.published))} · ESPN${multi ? ' · ' + HP.esc(LG(a.league).short) : ''}</div></div>${HP.safeUrl(a.image) ? `<img src="${HP.esc(HP.safeUrl(a.image))}" alt="" loading="lazy">` : ''}</a>`).join('');
    },
  };

  /* ---------------- layout & refresh ---------------- */
  const WNAMES = { myteams: 'My teams', games: 'Games', schedule: 'Team schedule', standings: 'Standings', players: 'My players', news: 'News' };
  const COLS = { full: '#col-full', main: '#col-main', side: '#col-side' };

  /** Controls shown on each section while editing the layout. */
  function editBar(id, place) {
    const full = place === 'full';
    return `<div class="edit-bar"><span class="edit-handle" title="Drag to move" aria-hidden="true">${HP.icon('drag')}</span><b>${HP.esc(WNAMES[id] || id)}</b>
      <span class="right"><button class="icon-btn sm" data-act="widget-width" data-id="${id}" aria-pressed="${full}" aria-label="${full ? 'Fit ' + HP.esc(WNAMES[id]) + ' to its column' : 'Show ' + HP.esc(WNAMES[id]) + ' full width'}" title="${full ? 'Fit to column' : 'Full width'}">${HP.icon(full ? 'shrink' : 'expand')}</button>
      <button class="icon-btn sm" data-act="widget-hide" data-id="${id}" aria-label="Hide ${HP.esc(WNAMES[id])}" title="Hide">${HP.icon('hide')}</button></span></div>`;
  }

  function renderLayout() {
    const s = S();
    const cols = { full: [], main: [], side: [] };
    s.widgets.filter((w) => w.on && W[w.id]).forEach((w) => cols[w.place || W[w.id].col].push(w.id));
    const shell = (id, place) => {
      const bar = ui.editing ? editBar(id, place) : '';
      return W[id].bare
        ? `<section data-w="${id}">${bar}<div data-body>${skeleton(1)}</div></section>`
        : `<section class="card" data-w="${id}">${bar}<div class="card-h"><h2>${HP.esc(W[id].title)}</h2><div class="right" data-head></div></div><div data-body>${skeleton(3)}</div></section>`;
    };
    Object.entries(COLS).forEach(([place, selr]) => { $(selr).innerHTML = cols[place].map((id) => shell(id, place)).join(''); });
    syncColumns();
    renderEditTray();
    [...cols.full, ...cols.main, ...cols.side].forEach((id) => refreshWidget(id));
  }

  /** Show or hide columns to match what is in them. While editing, the main and side columns stay open as drop targets. */
  function syncColumns() {
    const has = (selr) => !!$(selr).querySelector('[data-w]');
    const full = has('#col-full'), main = has('#col-main'), side = has('#col-side'), ed = !!ui.editing;
    $('#col-full').classList.toggle('hidden', !full);
    $('#col-main').classList.toggle('hidden', !main && !ed);
    $('#col-side').classList.toggle('hidden', !side && !ed);
    $('.grid').classList.toggle('hidden', !main && !side && !ed);
    $('.grid').style.gridTemplateColumns = ed || (main && side) ? '' : '1fr';
  }

  function renderEditTray() {
    const tray = $('#edit-tray');
    tray.classList.toggle('hidden', !ui.editing);
    if (!ui.editing) { tray.innerHTML = ''; return; }
    const hidden = S().widgets.filter((w) => !w.on && W[w.id]);
    tray.innerHTML = `<div class="edit-tray-in"><span class="edit-tip">${HP.icon('drag')} Drag any section to move it. Use ${HP.icon('expand')} to make one full width.</span>
      ${hidden.length ? `<span class="edit-hidden">${hidden.map((w) => `<button class="pill-btn" data-act="widget-show" data-id="${w.id}" aria-label="Show ${HP.esc(WNAMES[w.id])}">${HP.icon('add')} ${HP.esc(WNAMES[w.id])}</button>`).join('')}</span>` : ''}
      <button class="btn primary" data-act="edit-done">${HP.icon('check')} Done</button></div>`;
  }

  /** Save the order and placement from the page after a drag. Hidden widgets keep their spot. */
  function saveLayoutFromDom() {
    const ws = S().widgets;
    const seen = [];
    Object.entries(COLS).forEach(([place, selr]) => {
      $(selr).querySelectorAll(':scope > [data-w]').forEach((sec) => {
        const w = ws.find((x) => x.id === sec.dataset.w);
        if (w) { w.place = place; seen.push(w); }
      });
    });
    const next = [...seen, ...ws.filter((w) => !seen.includes(w))];
    HP.settings.set({ widgets: next });
    // Refresh the width button on the moved sections without refetching anything.
    next.forEach((w) => { const bar = document.querySelector(`[data-w="${w.id}"] > .edit-bar`); if (bar) bar.outerHTML = editBar(w.id, w.place); });
    syncColumns();
  }

  let sortables = [];
  function setEditing(on) {
    ui.editing = !!on;
    document.body.classList.toggle('editing', ui.editing);
    $('#edit-layout').setAttribute('aria-pressed', String(ui.editing));
    sortables.forEach((x) => x.destroy()); sortables = [];
    renderLayout();
    if (ui.editing && window.Sortable) {
      sortables = Object.values(COLS).map((selr) => window.Sortable.create($(selr), {
        group: 'hp-layout', draggable: '[data-w]', animation: 150,
        ghostClass: 'drag-ghost', chosenClass: 'drag-chosen', forceFallback: true, fallbackClass: 'drag-float', filter: 'button, input, select, a', preventOnFilter: false,
        onEnd: saveLayoutFromDom,
      }));
    }
  }

  async function refreshWidget(id, token = ui.token) {
    const sec = document.querySelector(`[data-w="${id}"]`);
    if (!sec || !W[id]) return;
    const head = sec.querySelector('[data-head]');
    if (head && W[id].head) head.innerHTML = W[id].head();
    const seq = (ui.seq[id] = (ui.seq[id] || 0) + 1);
    try {
      const html = await W[id].body();
      if (token !== ui.token || seq !== ui.seq[id] || !document.body.contains(sec)) return;
      sec.querySelector('[data-body]').innerHTML = html;
      if (id === 'games') [...ui.expanded].forEach((k) => loadDetail(k));
    } catch (e) {
      if (token !== ui.token || seq !== ui.seq[id]) return;
      sec.querySelector('[data-body]').innerHTML = errBox(e.message || 'network error');
    }
    $('#updated').textContent = 'Updated ' + HP.fmtTime(new Date(), h24());
  }

  function renderAll() {
    ui.token++;
    HP.applyTheme();
    updateClock(); renderTabs(); renderGreeting();
    renderLayout();
  }
  function refreshLive() { ['myteams', 'games', 'schedule'].forEach((id) => refreshWidget(id)); }

  /* ---------------- settings drawer ---------------- */
  const sel = (key, val, opts) => `<select class="input" data-set="${key}">${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select>`;
  const sw = (key, val, label) => `<span class="switch"><input type="checkbox" data-set="${key}" ${val ? 'checked' : ''} aria-label="${HP.esc(label)}"><span></span></span>`;
  const field = (label, ctl) => `<div class="field"><span>${label}</span>${ctl}</div>`;

  function renderDrawer() {
    const s = S();
    const favs = HP.favs.all().filter((f) => teamOf(f.lg, f.id));
    const themes = HP.THEMES.map((t) => `<button class="theme-opt" data-act="theme" data-v="${t.id}" aria-pressed="${s.theme === t.id}"><span class="sw" style="background:${t.sw[0]}"><i style="background:${t.sw[1]}"></i></span>${HP.esc(t.name)}</button>`).join('');
    const wnames = WNAMES;
    const placeSel = (w) => `<select class="input mini-sel" data-act="widget-place-sel" data-id="${w.id}" aria-label="Where to show ${wnames[w.id]}">${[['full', 'Full width'], ['main', 'Main'], ['side', 'Sidebar']].map(([v, l]) => `<option value="${v}" ${w.place === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const widgets = s.widgets.map((w, i) => `<div class="witem"><span class="grow">${wnames[w.id]}</span>${placeSel(w)}<button class="mini" data-act="widget-move" data-id="${w.id}" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="mini" data-act="widget-move" data-id="${w.id}" data-v="1" ${i === s.widgets.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><span class="switch"><input type="checkbox" data-act="widget-toggle" data-id="${w.id}" ${w.on ? 'checked' : ''} aria-label="Show ${wnames[w.id]}"><span></span></span></div>`).join('');
    const teams = favs.length ? favs.map((f, i) => { const t = teamOf(f.lg, f.id); const k = `${f.lg}:${f.id}`; return `<div class="witem">${logo(t, 'sm')}<span class="grow">${HP.esc(t.name)} ${lgTag(f.lg)}${i === 0 ? ' <span class="muted">(main)</span>' : ''}</span>${i === 0 ? '' : `<button class="mini" data-act="team-main" data-id="${HP.esc(k)}" title="Make main team" aria-label="Make ${HP.esc(t.name)} your main team">☆</button>`}<button class="mini" data-act="team-remove" data-id="${HP.esc(k)}" aria-label="Remove ${HP.esc(t.name)}">✕</button></div>`; }).join('') : '<div class="muted">No teams yet.</div>';
    const leagues = Object.values(HP.leagues).map((L) => `<label class="lg-opt"><input type="checkbox" data-act="league-toggle" data-id="${HP.esc(L.id)}" ${s.leagues.includes(L.id) ? 'checked' : ''}> ${HP.esc(L.name)}</label>`).join('');
    $('#drawer-b').innerHTML = `
      <div class="sec"><h3>Favorite teams</h3><div class="wlist">${teams}</div>
        <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="open-picker" data-v="teams">Add / edit teams</button><button class="btn" data-act="open-picker" data-v="players">Players</button></div>
        <p class="note">Your main team drives the Team Colors theme and the standings on My Teams. Tap ☆ to change it.</p></div>
      <div class="sec"><h3>Leagues in the top bar</h3><div class="lg-grid">${leagues}</div></div>
      <div class="sec"><h3>Theme</h3><div class="themes">${themes}</div>
        ${field('Custom accent color', `<span style="display:flex;gap:6px;align-items:center"><input class="input" type="color" data-set="accent" aria-label="Custom accent color" value="${HP.esc(/^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : '#58a6ff')}"><button class="btn" data-act="accent-reset">Reset</button></span>`)}</div>
      <div class="sec"><h3>Look &amp; feel</h3>
        ${field('Density', sel('density', s.density, [['comfortable', 'Comfortable'], ['compact', 'Compact']]))}
        ${field('Corners', sel('radius', s.radius, [['sharp', 'Sharp'], ['round', 'Rounded'], ['pill', 'Extra round']]))}
        ${field('Font', sel('font', s.font, [['system', 'System'], ['rounded', 'Rounded'], ['serif', 'Serif'], ['mono', 'Monospace']]))}
        ${field('Background', sel('background', s.background, [['glow', 'Glow'], ['plain', 'Plain'], ['grid', 'Grid']]))}
        ${field('Team logos', sw('showLogos', s.showLogos, 'Team logos'))}</div>
      <div class="sec"><h3>Dashboard</h3>
        ${field('Your name', `<input class="input" type="text" data-set="userName" value="${HP.esc(s.userName)}" placeholder="Optional" maxlength="30" style="width:150px" aria-label="Your name">`)}
        ${field('Greeting', sw('showGreeting', s.showGreeting, 'Greeting'))}
        ${field('Clock', sw('showClock', s.showClock, 'Clock'))}
        ${field('Time format', sel('timeFormat', s.timeFormat, [['12', '12-hour'], ['24', '24-hour']]))}
        ${field('Favorite games first', sw('favoritesFirst', s.favoritesFirst, 'Favorite games first'))}
        ${field('Hide scores (spoiler-free)', sw('hideScores', s.hideScores, 'Hide scores'))}
        ${field('Days shown before today', sel('daysBack', s.daysBack, [0, 1, 2, 3, 5, 7].map((n) => [n, n])))}
        ${field('Days shown ahead', sel('daysAhead', s.daysAhead, [1, 3, 5, 7, 10, 14].map((n) => [n, n])))}
        ${field('Auto-refresh live games', sw('autoRefresh', s.autoRefresh, 'Auto-refresh live games'))}</div>
      <div class="sec"><h3>Widgets</h3>
        ${field('My teams style', sel('heroStyle', s.heroStyle, [['cards', 'Cards'], ['list', 'Compact list']]))}
        <div class="wlist" style="margin-top:8px">${widgets}</div>
        <p class="note">Full width widgets sit above the two columns, in the order listed.</p></div>
      <div class="sec"><h3>Your data</h3>
        <p class="note" style="margin-top:0">Everything is stored only in this browser. No account, no tracking.</p>
        <div class="btn-row"><button class="btn" data-act="export">Export settings</button><button class="btn" data-act="import">Import…</button><button class="btn" data-act="clear-cache">Clear cached data</button><button class="btn danger" data-act="reset">Reset everything</button></div>
        <input type="file" id="import-file" accept="application/json,.json" class="hidden">
        <div id="reset-confirm" class="hidden" style="margin-top:10px"><p class="note">Reset all settings and favorites? This can't be undone.</p><div class="btn-row"><button class="btn danger" data-act="reset-yes">Yes, reset</button><button class="btn" data-act="reset-no">Cancel</button></div></div></div>`;
  }

  function openDrawer() { renderDrawer(); $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#drawer').removeAttribute('inert'); $('#drawer-close').focus(); }
  function closeDrawer() { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('inert', ''); if (!$('#picker').classList.contains('on')) $('#scrim').classList.remove('on'); $('#open-settings').focus(); }

  /* ---------------- picker (teams & players) ---------------- */
  function renderPicker() {
    const L = LG(ui.pickerLeague); const b = $('#picker-b');
    $('#picker-tabs').innerHTML = `<div class="seg" role="group"><button data-act="picker-tab" data-v="teams" aria-pressed="${ui.pickerTab === 'teams'}">Teams</button><button data-act="picker-tab" data-v="players" aria-pressed="${ui.pickerTab === 'players'}">Players</button></div>`;
    const lgBar = `<div class="lg-bar" role="group" aria-label="League">${Object.values(HP.leagues).map((x) => `<button class="pill-btn" data-act="picker-league" data-v="${HP.esc(x.id)}" aria-pressed="${x.id === L.id}">${HP.esc(x.short)}${HP.favs.teams(x.id).length ? ` <small>★${HP.favs.teams(x.id).length}</small>` : ''}</button>`).join('')}</div>`;
    if (ui.pickerTab === 'teams') {
      const q = ui.pickerQuery.toLowerCase().trim();
      const teams = L.teams.filter((t) => !q || `${t.name} ${t.abbr} ${t.group}`.toLowerCase().includes(q));
      b.innerHTML = `${lgBar}<input class="input" id="picker-q" type="search" placeholder="Search ${HP.esc(L.teams.length)} ${HP.esc(L.short)} teams${L.college ? ' or conferences' : ''}" value="${HP.esc(ui.pickerQuery)}" style="width:100%;margin:12px 0" aria-label="Search teams">
        <div class="team-grid">${teams.map((t) => `<button class="team-opt" style="--tc:${tc(t)}" data-act="toggle-team" data-id="${HP.esc(t.id)}" aria-pressed="${HP.favs.isTeam(L.id, t.id)}">${logo(t)}<span class="n">${HP.esc(t.city)}<small>${HP.esc(t.nickname || t.group)}</small></span></button>`).join('') || '<div class="muted">No teams match.</div>'}</div>`;
      const q2 = $('#picker-q'); if (q2 && ui.pickerFocus) { q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); }
    } else {
      const favT = HP.favs.teams(L.id);
      if (!ui.pickerTeam || !L.teamById(ui.pickerTeam)) ui.pickerTeam = favT[0] || L.teams[0].id;
      const sorted = L.teams.slice().sort((a, c) => (HP.favs.isTeam(L.id, c.id) - HP.favs.isTeam(L.id, a.id)) || a.name.localeCompare(c.name));
      const opts = sorted.map((t) => `<option value="${HP.esc(t.id)}" ${t.id === ui.pickerTeam ? 'selected' : ''}>${HP.esc(t.name)}${HP.favs.isTeam(L.id, t.id) ? ' ★' : ''}</option>`).join('');
      const mine = HP.favs.players(L.id);
      b.innerHTML = `${lgBar}${mine.length ? `<div class="meta-line" style="margin:12px 0 0">Following: ${mine.map((p) => HP.esc(p.name)).join(', ')}</div>` : ''}
        <div style="margin-top:12px"><label class="muted" for="picker-team" style="font-size:.8rem">Browse a roster</label><br><select class="input" id="picker-team" style="margin-top:4px;max-width:100%">${opts}</select></div>
        <div id="roster" class="player-pick"><div class="muted">Loading roster…</div></div>`;
      loadRosterInto(L.id, ui.pickerTeam);
    }
  }
  async function loadRosterInto(lg, teamId) {
    const box = $('#roster'); if (!box) return;
    try {
      const r = await LG(lg).roster(teamId);
      if (ui.pickerTeam !== teamId || ui.pickerLeague !== lg || !document.body.contains(box)) return;
      r.sort((a, c) => (a.group || '').localeCompare(c.group || '') || a.name.localeCompare(c.name));
      box.innerHTML = r.map((p) => `<button class="pp" data-act="toggle-player" data-id="${HP.esc(p.id)}" data-team="${HP.esc(teamId)}" aria-pressed="${HP.favs.isPlayer(lg, p.id)}">${p.headshot ? `<img class="avatar" src="${HP.esc(HP.safeUrl(p.headshot))}" alt="" loading="lazy">` : '<span class="avatar"></span>'}<span>${HP.esc(p.name)}<small>${HP.esc(p.pos)}${p.jersey ? ' · #' + HP.esc(p.jersey) : ''}</small></span></button>`).join('') || '<div class="muted">No roster available.</div>';
    } catch (e) { box.innerHTML = errBox(e.message); }
  }
  function openPicker(tab) {
    ui.pickerTab = tab || 'teams';
    if (!ui.pickerLeague || !LG(ui.pickerLeague)) ui.pickerLeague = view() !== 'home' ? view() : ((HP.favs.main() || {}).lg || 'nhl');
    ui.pickerQuery = ''; ui.pickerFocus = false;
    $('#picker').classList.add('on'); $('#scrim').classList.add('on');
    renderPicker(); $('#picker-close').focus();
  }
  function closePicker() {
    $('#picker').classList.remove('on');
    if (!$('#drawer').classList.contains('on')) $('#scrim').classList.remove('on');
    if ($('#drawer').classList.contains('on')) renderDrawer();
    renderAll();
  }

  /* ---------------- events ---------------- */
  const actions = {
    'view': (el) => { HP.settings.set({ view: el.dataset.v }); ui.expanded.clear(); renderAll(); },
    'open-settings': openDrawer,
    'close-settings': closeDrawer,
    'open-picker': (el) => openPicker(el.dataset.v),
    'close-picker': closePicker,
    'picker-tab': (el) => { ui.pickerTab = el.dataset.v; ui.pickerFocus = false; renderPicker(); },
    'picker-league': (el) => { ui.pickerLeague = el.dataset.v; ui.pickerTeam = null; ui.pickerQuery = ''; ui.pickerFocus = false; renderPicker(); },
    'toggle-team': (el) => { HP.favs.toggleTeam(ui.pickerLeague, el.dataset.id); el.setAttribute('aria-pressed', HP.favs.isTeam(ui.pickerLeague, el.dataset.id)); renderTabs(); },
    'toggle-player': async (el) => {
      const lg = ui.pickerLeague;
      const r = await LG(lg).roster(el.dataset.team);
      const p = r.find((x) => x.id === el.dataset.id);
      if (p) { HP.favs.togglePlayer(lg, p); el.setAttribute('aria-pressed', HP.favs.isPlayer(lg, p.id)); }
    },
    'theme': (el) => { HP.settings.set({ theme: el.dataset.v }); HP.applyTheme(); renderDrawer(); },
    'accent-reset': () => { HP.settings.set({ accent: '' }); HP.applyTheme(); renderDrawer(); },
    'filter': (el) => { HP.settings.set({ gamesFilter: el.dataset.v }); refreshWidget('games'); },
    'date-prev': () => { ui.date = HP.addDays(ui.date, -1); refreshWidget('games'); },
    'date-next': () => { ui.date = HP.addDays(ui.date, 1); refreshWidget('games'); },
    'date-today': () => { ui.date = new Date(); refreshWidget('games'); },
    'date-pick': (el) => { ui.date = HP.parseYmd(el.dataset.v); refreshWidget('games'); },
    'game-toggle': (el) => { const k = el.dataset.id; ui.expanded.has(k) ? ui.expanded.delete(k) : ui.expanded.add(k); refreshWidget('games'); },
    'reveal': (el) => { ui.revealed.add(el.dataset.id); refreshLive(); },
    'sched-team': (el) => { ui.schedTeam = el.dataset.id; refreshWidget('schedule'); },
    'edit-layout': () => setEditing(!ui.editing),
    'edit-done': () => setEditing(false),
    'widget-width': (el) => { const w = S().widgets.find((x) => x.id === el.dataset.id); if (w) setPlace(w.id, w.place === 'full' ? (W[w.id].col || 'main') : 'full'); },
    'widget-hide': (el) => { const w = S().widgets.find((x) => x.id === el.dataset.id); if (w) { w.on = false; HP.settings.set({ widgets: S().widgets }); renderAll(); } },
    'widget-show': (el) => { const w = S().widgets.find((x) => x.id === el.dataset.id); if (w) { w.on = true; HP.settings.set({ widgets: S().widgets }); renderAll(); } },
    'widget-move': (el) => {
      const ws = S().widgets; const i = ws.findIndex((w) => w.id === el.dataset.id); const j = i + +el.dataset.v;
      if (i < 0 || j < 0 || j >= ws.length) return;
      [ws[i], ws[j]] = [ws[j], ws[i]]; HP.settings.set({ widgets: ws }); renderDrawer(); renderAll();
    },
    'team-main': (el) => { const [lg, id] = el.dataset.id.split(':'); HP.favs.setMain(lg, id); renderDrawer(); renderAll(); },
    'team-remove': (el) => { const [lg, id] = el.dataset.id.split(':'); HP.favs.toggleTeam(lg, id); renderDrawer(); renderAll(); },
    'export': () => {
      const blob = new Blob([HP.settings.export()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'homeplate-settings.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    'import': () => $('#import-file').click(),
    'clear-cache': () => { HP.cache.clear(); toast('Cached data cleared'); renderAll(); },
    'reset': () => $('#reset-confirm').classList.remove('hidden'),
    'reset-no': () => $('#reset-confirm').classList.add('hidden'),
    'reset-yes': () => { HP.settings.reset(); HP.settings.sanitize(); HP.cache.clear(); ui.revealed.clear(); ui.expanded.clear(); renderDrawer(); renderAll(); toast('HomePlate was reset'); },
  };

  function setPlace(id, place) {
    const ws = S().widgets; const w = ws.find((x) => x.id === id);
    if (!w || !['full', 'main', 'side'].includes(place)) return;
    w.place = place; HP.settings.set({ widgets: ws });
    if ($('#drawer').classList.contains('on')) renderDrawer();
    renderAll();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && el.tagName !== 'INPUT') { const fn = actions[el.dataset.act]; if (fn) { e.preventDefault(); fn(el); } return; }
    if (e.target.id === 'picker') { closePicker(); return; }
    if (e.target.id === 'scrim') { if ($('#picker').classList.contains('on')) closePicker(); else closeDrawer(); }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'picker-team') { ui.pickerTeam = el.value; loadRosterInto(ui.pickerLeague, el.value); return; }
    if (el.id === 'st-group') { const g = Object.assign({}, S().standingsGroup, { [el.dataset.lg]: el.value }); HP.settings.set({ standingsGroup: g }); refreshWidget('standings'); return; }
    if (el.id === 'import-file') {
      const f = el.files[0]; if (!f) return;
      f.text().then((t) => { try { HP.settings.import(t); HP.settings.sanitize(); renderDrawer(); renderAll(); toast('Settings imported'); } catch (err) { toast('That file is not a valid settings export'); } });
      el.value = ''; return;
    }
    if (el.dataset.act === 'widget-place-sel') { setPlace(el.dataset.id, el.value); return; }
    if (el.dataset.act === 'widget-toggle') {
      const w = S().widgets.find((x) => x.id === el.dataset.id); if (w) { w.on = el.checked; HP.settings.set({ widgets: S().widgets }); renderAll(); } return;
    }
    if (el.dataset.act === 'league-toggle') {
      const on = new Set(S().leagues); el.checked ? on.add(el.dataset.id) : on.delete(el.dataset.id);
      const leagues = Object.keys(HP.leagues).filter((id) => on.has(id));
      HP.settings.set({ leagues, view: leagues.includes(view()) ? view() : 'home' }); renderAll(); return;
    }
    const key = el.dataset.set; if (!key || key === 'userName' || key === 'accent') return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (['daysBack', 'daysAhead'].includes(key)) v = +v;
    HP.settings.set({ [key]: v });
    renderAll();
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'picker-q') { ui.pickerQuery = el.value; ui.pickerFocus = true; renderPicker(); }
    else if (el.dataset.set === 'userName') { HP.settings.set({ userName: el.value.slice(0, 30) }); renderGreeting(); }
    else if (el.dataset.set === 'accent') { if (/^#[0-9a-f]{6}$/i.test(el.value)) { HP.settings.set({ accent: el.value }); HP.applyTheme(); } }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if ($('#picker').classList.contains('on')) closePicker(); else if ($('#drawer').classList.contains('on')) closeDrawer(); else if (ui.editing) setEditing(false); }
  });

  /* ---------------- boot ---------------- */
  function boot() {
    HP.settings.sanitize();
    $('#drawer').setAttribute('inert', '');
    renderAll();
    setInterval(updateClock, 1000);
    setInterval(() => {
      if (!S().autoRefresh || document.hidden) return;
      ui.tick++;
      // every 30s while a game is live, otherwise every 5 minutes
      if (ui.liveSeen || ui.tick % 10 === 0) { ui.liveSeen = false; refreshLive(); }
    }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshLive(); });
    // new-day rollover: move the games strip to the new day once late games end
    let day = HP.ymd(new Date());
    setInterval(async () => {
      const n = HP.ymd(new Date());
      if (n === day) return;
      if (HP.ymd(ui.date) === day) {
        const old = await Promise.all(ctxLeagues().map((lg) => LG(lg).scoreboard(HP.parseYmd(day)).catch(() => [])));
        if (old.flat().some((g) => g.state === 'in')) return;
        ui.date = new Date();
      }
      day = n; renderAll();
    }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.HP);
