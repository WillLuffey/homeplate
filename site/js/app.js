/* HomePlate: UI. Plain DOM, event delegation, no frameworks, no inline handlers. */
(function (HP) {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const S = () => HP.settings.get();
  const h24 = () => S().timeFormat === '24';
  const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#667085');
  const LG = (id) => HP.leagues[id];
  /** Where "Support HomePlate" in Customize → About points (e.g. a GitHub Sponsors page). Empty hides the link and the QR code under it. img/support-qr.png holds this same address, so replace the image when this changes. */
  const SUPPORT_URL = 'https://buymeacoffee.com/homeplate';
  /** Feedback in Customize → About. The email address is for people without a GitHub account; Cloudflare Email Routing forwards it (docs/operations.md), so no personal address is in the code. */
  const ISSUES_URL = 'https://github.com/willluffey/homeplate/issues/new';
  const FEEDBACK_EMAIL = 'feedback@homeplate.page';

  const ui = {
    date: new Date(),          // day shown in the games widget (and picked in the calendar)
    calMonth: new Date(),      // month shown by the calendar widget and the games date picker
    gcalOpen: false,           // the games widget's calendar picker is open
    stripStart: null,          // first day of the games widget's week strip; null puts today in its usual place
    stripFor: '',              // the picked day when the strip was last placed: the arrows move the strip, not this
    stripBack: null,           // the "days before today" that place was worked out with
    expanded: new Set(),       // expanded games, "league:id"
    revealed: new Set(),       // spoiler-free mode: games whose score was revealed ("league:id")
    ldPage: { c: 0, f: 0 }, ldKey: { c: '', f: '' }, // league leaders: the page showing on the card (c) and in full screen (f), and which list each belongs to (a new list starts at page 1)
    more: {},                  // "Show more" presses for News and full screen leaders, per list: { key, n }
    pickerTab: 'teams',
    page: '', // 'teams' or 'players' while one of those pages is open
    pickerLeague: null,
    pickerTeam: null,
    pickerQuery: '',
    pickerFocus: false,
    token: 0,
    seq: {},                   // per-widget request counter (drops stale responses)
    liveSeen: false,
    refreshedAt: Date.now(), // when the scores on screen were last asked for
    catchUpUntil: 0, // until then, a redraw shows new scores before it waits for anything else
    titleGame: null,
    alertTitle: '',            // a game alert shown in the tab title until you come back to the tab
    titleAt: 0,
    editing: false,            // layout edit mode (drag and drop)
    saveOpen: false,           // the Save layout box in the edit bar
    tick: 0,
  };
  const gkey = (g) => `${g.league}:${g.id}`;
  /** A game's score is hidden (spoiler-free mode, or for one of its teams) and hasn't been revealed. */
  const hidesNow = (g) => HP.hidesGame(g) && !ui.revealed.has(gkey(g));
  /** A team's record and place are hidden (a "Show standings" press brings them back). */
  const hidesRec = (lg, id) => HP.hidesTeam(lg, id) && !ui.revealed.has('sec:standings');
  const postStatus = (g, hide) => (hide ? 'Final' : g.status || '');
  const shootText = (g, hide) => (!hide && g.away.shootoutScore != null && g.home.shootoutScore != null ? ` (${g.away.shootoutScore}–${g.home.shootoutScore} pens)` : '');
  const gameLost = (me, other, g, hide) => !hide && g.state === 'post' && (me.winner !== other.winner ? !me.winner : Number(me.score) < Number(other.score));

  /* ---------------- context: which leagues the current tab covers ---------------- */
  function view() { return S().view; }
  /** Leagues shown on the current tab. Home = followed sports and those with a followed player (else enabled pro leagues). */
  function ctxLeagues() {
    const v = view();
    if (v !== 'home') return LG(v) && !LG(v).special ? [v] : [];
    const followed = Object.keys(HP.leagues).filter((id) => !LG(id).special && (HP.sports.isFollowed(id) || HP.favs.players(id).length));
    if (followed.length) return followed;
    return S().leagues.filter((id) => !LG(id).college && !LG(id).special).slice(0, 4);
  }
  /** Favorite teams on the current tab, main team first. */
  function ctxFavs() {
    const lgs = new Set(ctxLeagues());
    return HP.favs.all().filter((f) => lgs.has(f.lg) && LG(f.lg).teamById(f.id));
  }
  const teamOf = (lg, id) => LG(lg) && LG(lg).teamById(id);
  /** On My Sports, the sports followed by name that have no favorite team: they show whole, not through a team. */
  const bySportOnly = () => (view() === 'home' ? S().sports.filter((lg) => LG(lg) && !LG(lg).special && !HP.favs.teams(lg).length) : []);
  /** Quick sport filters for a widget ('games' or 'myteams'): the sports someone switched off on this tab. Several sports
      on one tab get a chip each; switching a chip off hides that sport. Keeping at least one on is up to the toggle. */
  const sportsOff = (w) => new Set(String(pref(`${w}.off:${view()}`, '')).split(',').filter(Boolean));
  const sportsShown = (w, lgs) => { const off = sportsOff(w); const on = lgs.filter((x) => !off.has(x)); return on.length ? on : lgs; };
  function sportChips(w, lgs) {
    if (lgs.length < 2) return '';
    const on = new Set(sportsShown(w, lgs));
    return `<div class="sport-chips" role="group" aria-label="Sports shown">${lgs.map((x) => `<button class="pill-btn" data-act="sport-toggle" data-for="${w}" data-v="${HP.esc(x)}" aria-pressed="${on.has(x)}">${HP.esc(LG(x).short)}</button>`).join('')}</div>`;
  }
  /** The games filter in effect: nothing chosen means Favorites on My Sports (when there are favorites) and All on a sport's tab. */
  const gamesFilter = () => S().gamesFilter || (view() === 'home' && ctxFavs().length ? 'favorites' : 'all');
  /** Picks up to n items spread evenly across leagues (round-robin), so a long list of teams in one sport can't crowd out the rest. */
  function spreadByLeague(items, n, lgOf = (x) => x[0]) {
    const by = new Map(); items.forEach((x) => { const k = lgOf(x); if (!by.has(k)) by.set(k, []); by.get(k).push(x); });
    const qs = [...by.values()]; const out = [];
    for (let i = 0; out.length < n && qs.some((q) => i < q.length); i++) qs.forEach((q) => { if (q[i] && out.length < n) out.push(q[i]); });
    return out;
  }
  /** Filter choices for a widget that lists every favorite: all, one league (when there are several), or one favorite.
      Offered from 4 favorites up, where a long list starts to bury the one you want. Values: 'all', 'l:<league>', 't:<league>:<id>'. */
  function favFilterOptions(favs) {
    if (favs.length < 4) return [];
    const lgs = [...new Set(favs.map((f) => f.lg))];
    const multi = lgs.length > 1;
    return [['all', 'All my teams'], ...(multi ? lgs.map((l) => [`l:${l}`, `${LG(l).short} teams`]) : []), ...favs.map((f) => [`t:${f.lg}:${f.id}`, (multi ? LG(f.lg).short + ' ' : '') + teamOf(f.lg, f.id).name])];
  }
  const favFilterKey = (id) => `${id}.filter:${view()}`;
  function favFilterValue(id, opts) { const c = pref(favFilterKey(id), 'all'); return opts.some(([v]) => v === c) ? c : 'all'; }
  /** A card's name where a copy has to be told from the first one: "News 2". */
  const fullName = (id) => { const n = String(id).split('~')[1]; return n ? `${W[id].title} ${n}` : W[id].title; };
  const favFilterSelect = (id, opts, cur) => (opts.length ? `<select class="input news-filter" name="${HP.esc(favFilterKey(id))}" data-wpref="${HP.esc(favFilterKey(id))}" aria-label="Filter ${HP.esc(fullName(id))} by team">${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${v === cur ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select>` : '');
  const applyFavFilter = (favs, cur) => (cur === 'all' ? favs : cur.startsWith('l:') ? favs.filter((f) => f.lg === cur.slice(2)) : favs.filter((f) => cur === `t:${f.lg}:${f.id}`));
  const tc = (t) => safeColor(t && (HP.luminance(t.color) < 0.03 && t.color2 && HP.luminance(t.color2) > 0.03 && HP.luminance(t.color2) < 0.8 ? HP.mix(t.color, t.color2, 0.55) : t.color));

  /* ---------------- small view helpers ---------------- */
  /** A button that opens a game, team or player page (js/detail.js handles the click). */
  const navBtn = (kind, lg, id, html, cls = 'dt-lnk', attrs = '') => `<button type="button" class="${cls}"${attrs} data-nav="${kind}|${HP.esc(lg)}|${HP.esc(id)}">${html}</button>`;
  function logo(t, cls = '', eager = false, onPaper = false) { // onPaper: a light surface under a dark theme
    const c = safeColor(t.color);
    const src = HP.safeUrl(t.logo);
    if (!S().showLogos || !src) return `<span class="badge ${cls}" style="background:${c}">${HP.esc(String(t.abbr || '?').slice(0, 4))}</span>`;
    // Dark themes use ESPN's dark-background logos (dark marks like Washington's stay visible); the usual one is the fallback.
    const dark = !onPaper && HP.isDark() && /^https:\/\/a\.espncdn\.com\/i\/teamlogos\/[a-z]+\/500\//.test(src) ? src.replace('/500/', '/500-dark/') : '';
    return `<img class="logo ${cls}" src="${HP.esc(dark || src)}"${dark ? ` data-light="${HP.esc(src)}"` : ''} alt=""${eager ? '' : ' loading="lazy"'} decoding="async" data-abbr="${HP.esc(String(t.abbr || '?').slice(0, 4))}" data-color="${c}">`;
  }
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.classList.contains('logo') && img.dataset.light) { img.src = img.dataset.light; delete img.dataset.light; return; }
    if (img.classList.contains('logo')) {
      const b = document.createElement('span');
      b.className = img.className.replace('logo', 'badge');
      b.style.background = img.dataset.color || '#667085';
      b.textContent = img.dataset.abbr || '?';
      img.replaceWith(b);
    } else if (img.classList.contains('avatar')) img.outerHTML = `<span class="${HP.esc(img.className)}" aria-hidden="true"></span>`;
    else if (img.classList.contains('ev-flag')) img.outerHTML = `<small class="muted">${HP.esc(img.alt)}</small>`;
    else if (img.dataset.art) img.outerHTML = newsArt(img.dataset.art); // a story picture that fails gets the drawn one
    else img.remove();
  }, true);

  /** For a team's schedule, the piece a widget can't say anything true without: a failed load
      reads as "no games" normally (the widget carries on), but when drawing from saved data
      only, it means "not saved yet", so the widget keeps its loading placeholder instead. */
  const schedFail = (run) => (e) => { if (run && run.savedOnly) throw e; return []; };
  /** Placeholder rows shaped like a team row (logo, two lines of text, a score), shown only
      while a widget has nothing saved to show. */
  const skeleton = (n = 3) => '<div class="sk-wrap"><span class="sr-only">Loading</span>'
    + Array.from({ length: n }, () => '<div class="skeleton" aria-hidden="true"><i class="sk-dot"></i><span class="sk-lines"><i></i><i></i></span><i class="sk-end"></i></div>').join('') + '</div>';
  const errBox = (msg) => `<div class="err">Couldn't load this right now (${HP.esc(msg)}). It will retry automatically.</div>`;
  const lgTag = (lg) => `<span class="lg-tag">${HP.esc(LG(lg).short)}</span>`;
  const rankTag = (t) => (t.rank ? `<span class="rank">${HP.esc(t.rank)}</span>` : '');

  /** A short message at the bottom of the page, with an optional Undo button. */
  function toast(msg, undo, label = 'Undo', restores = false) {
    document.querySelectorAll('.toast:not(.alert-toast):not(.main-toast):not(.layout-toast)').forEach((t) => t.remove());
    const el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('role', 'status');
    const txt = document.createElement('span'); txt.textContent = msg; el.appendChild(txt);
    if (undo) {
      const b = document.createElement('button');
      b.className = 'toast-btn'; b.textContent = label;
      b.addEventListener('click', () => { el.remove(); undo(); });
      el.appendChild(b);
    }
    if (restores) el.classList.add('undo-state'); // dropped when another tab saves: it would put old state back over theirs
    document.body.appendChild(el);
    setTimeout(() => el.remove(), undo ? 7000 : 2600);
  }

  /** Puts `text` on the clipboard. The browser offers no clipboard to a page served over plain http, so `fail` covers that too. */
  function copyText(text, done, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }

  /** The star beside a followed team: gold for the main team. */
  const teamStar = (lg, id) => (HP.favs.isMain(lg, id) ? ' <span class="star main" title="Main team">★<span class="sr-only"> Main team</span></span>' : ' <span class="star" title="Favorite">★</span>');

  /** Says which team became the main one, with a way to change it. It stands apart from the other messages, which would replace it. */
  function mainTeamToast(t) {
    document.querySelectorAll('.main-toast').forEach((x) => x.remove());
    const el = document.createElement('div');
    el.className = 'toast main-toast'; el.setAttribute('role', 'status');
    const star = document.createElement('span'); star.className = 'star main'; star.textContent = '★'; star.setAttribute('aria-hidden', 'true');
    const txt = document.createElement('span'); txt.textContent = `${t.name} is now your main team. Your Team Colors theme and countdowns follow it.`;
    const b = document.createElement('button'); b.className = 'toast-btn'; b.textContent = 'Change';
    b.addEventListener('click', () => { el.remove(); if (!$('#board').hidden) uncover(); closeWelcome(true); if ($('#picker').classList.contains('on')) closePicker(); if (!$('#drawer').classList.contains('on')) openDrawer(); const s = $('#d-teams'); if (s) s.scrollIntoView({ block: 'start' }); const to = $('#d-teams [data-act="team-main"]') || $('#drawer-close'); to.focus({ preventScroll: true }); });
    el.append(star, txt, b);
    // Nothing to change to with one team. Asked after the welcome screen has followed all its picks, one at a time.
    queueMicrotask(() => { b.hidden = HP.favs.all().length < 2; document.body.style.setProperty('--main-toast-h', `${el.offsetHeight}px`); });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 8000);
  }

  /** The gold star on the team lists (the picker and the welcome screen). On the first visit nothing is followed yet, and the
      first team picked will be the main one. */
  const mainAttr = (on) => (on ? ' data-main title="Main team"' : '');
  const welcomeMain = (lg, id) => [...welcome.picks][0] === `${lg}:${id}`;
  /** Moves that star after a team is followed or dropped, without redrawing the list. */
  function markMainPicks() {
    document.querySelectorAll('.team-opt[data-id]').forEach((el) => {
      const on = el.dataset.act === 'welcome-toggle' ? welcomeMain(el.dataset.lg, el.dataset.id) : HP.favs.isMain(ui.pickerLeague, el.dataset.id);
      el.toggleAttribute('data-main', on);
      if (on) el.title = 'Main team'; else el.removeAttribute('title');
    });
  }

  /** A team or game page open under Customize or the team picker shows the follows as they are now. */
  function redrawDetail() { const r = HP.detail && HP.detail.current(); if (r) HP.detail.show(r, { refresh: true }); }

  /** Makes a team the main one from the button `el`, redraws, and leaves the keyboard on that same team: the button itself is
      gone, and whatever takes its place in a list must not be something that unfollows. */
  function makeMain(lg, id, el) {
    const team = CSS.escape(`team|${lg}|${id}`);
    const widget = el.closest('[data-w]'); const sec = el.closest('#browse-res [data-sec]'); const drawer = !!el.closest('#drawer');
    HP.favs.setMain(lg, id);
    if ($('#drawer').classList.contains('on')) renderDrawer();
    renderAll();
    redrawDetail();
    const focus = (sel) => { const n = document.querySelector(sel); if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } }; // the team may have moved up its list
    if (drawer) focus(`#drawer [data-act="team-spoiler"][data-id="${CSS.escape(`${lg}:${id}`)}"]`);
    else if (sec) focus(`#browse-res [data-sec="${sec.dataset.sec}"] .find-row[data-nav="${team}"]`);
    else if (el.closest('#browse-res')) focus(`#browse-res .find-row[data-nav="${team}"]`);
    else if (widget) {
      // The card may have to wait on the network: by then, leave alone anyone who has moved on or scrolled away.
      const at = window.scrollY;
      refreshWidget(widget.dataset.w).then(() => { if (document.activeElement === document.body && window.scrollY === at) focus(`[data-w="${CSS.escape(widget.dataset.w)}"] .hero .lbl [data-nav="${team}"]`); });
    }
  }

  /** A game alert: its own stack at the top right of the page, so it never replaces an Undo message and several can show at once
      (the newest three). It opens the game when you press Open, and goes away by itself. */
  function alertToast(msg, open) {
    let box = document.getElementById('alert-stack');
    if (!box) { box = document.createElement('div'); box.id = 'alert-stack'; box.className = 'alert-stack'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'toast alert-toast';
    const txt = document.createElement('span'); txt.textContent = msg; el.appendChild(txt);
    const go = document.createElement('button'); go.className = 'toast-btn'; go.textContent = 'Open';
    go.addEventListener('click', () => { el.remove(); open(); });
    const x = document.createElement('button'); x.className = 'toast-btn muted'; x.textContent = '✕'; x.setAttribute('aria-label', 'Dismiss alert');
    x.addEventListener('click', () => el.remove());
    el.append(go, x);
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => el.remove(), 9000);
  }

  /** Compact record from a standings row, e.g. "22-10-5 · 49 PTS" or "11-2 · 7-2 Conf". */
  function recordText(L, row) {
    if (!row) return '';
    const m = {}; L.standingCols.forEach(([label], i) => { m[label] = row.cells[i]; });
    if (m.Overall) return m.Overall + (m.Conf && m.Conf !== '0-0' ? ` · ${m.Conf} conf` : ''); // 0-0 says nothing: no conference games yet, or an independent
    // Soccer reads wins-draws-losses; the other sports put overtime losses and ties last.
    const parts = m.D !== undefined ? [m.W, m.D, m.L] : [m.W, m.L];
    ['OTL', 'T'].forEach((k) => { if (m[k] && m[k] !== '0') parts.push(m[k]); });
    let s = parts.filter((x) => x !== undefined && x !== '').join('-');
    if (m.PTS) s += ` · ${m.PTS} pts`; else if (m.PCT) s += ` · ${m.PCT}`;
    return s;
  }
  /** A team's record from the standings, as the scoreboard writes it: team schedules leave it off games still to come. */
  const standingRecord = (L, st, teamId) => {
    const found = findRow(st, teamId);
    const text = found ? recordText(L, found.row).split(' · ')[0] : '';
    return L.sport === 'hockey' && /^\d+-\d+$/.test(text) ? `${text}-0` : text; // hockey writes its overtime losses even when there are none
  };
  function findRow(st, teamId) {
    for (const g of st.groups) { const i = g.rows.findIndex((r) => r.teamId === String(teamId)); if (i >= 0) return { row: g.rows[i], pos: st.unplaced ? 0 : i + 1, group: g.name }; } // 0: no place to quote
    return null;
  }

  /* ---------------- where to watch ---------------- */
  // Official pages for the networks and services ESPN lists for a game. Matched in order; the first hit wins.
  const PLUS_URL = 'https://plus.espn.com/';
  const WATCH = [
    [/ESPN\+|ESPN Unlimited/i, PLUS_URL],
    [/^(ESPN\d?|ESPNU|ESPNEWS|SEC ?Network|SECN|ACC ?Network|ACCN|Longhorn Network|ABC)\b/i, 'https://www.espn.com/watch/'],
    [/Prime Video|Amazon/i, 'https://www.amazon.com/primevideo'],
    [/Peacock/i, 'https://www.peacocktv.com/sports'],
    [/^NBC|NBCSN|USA Net|^USA\b/i, 'https://www.nbcsports.com/watch'],
    [/^(FOX|FS1|FS2|Big Ten Network|BTN)\b/i, 'https://www.foxsports.com/live'],
    [/^CBS|CBSSN|Paramount\+/i, 'https://www.paramountplus.com/'],
    [/^(TNT|TBS|truTV)\b|^Max\b|HBO Max/i, 'https://www.max.com/sports'],
    [/Apple TV|MLS Season Pass/i, 'https://tv.apple.com/'],
    [/Netflix/i, 'https://www.netflix.com/'],
    [/YouTube/i, 'https://tv.youtube.com/'],
    [/NFL ?Network|NFL\+/i, 'https://www.nfl.com/plus/'],
    [/\bNBA ?TV|\bNBA League Pass/i, 'https://www.nba.com/watch'], // \b: not WNBA League Pass
    [/MLB\.?TV|MLB Network/i, 'https://www.mlb.com/tv'],
    [/NHL Network|NHL\.?TV/i, 'https://www.nhl.com/info/how-to-watch'],
    [/FanDuel Sports|Bally Sports/i, 'https://www.fanduelsportsnetwork.com/'],
    [/^Sportsnet( ONE| 360| (East|West|Ontario|Pacific|Prairies))?$/i, 'https://www.sportsnet.ca/'],
    [/^TSN/i, 'https://www.tsn.ca/live'],
    [/^ION\b|WNBA League Pass/i, 'https://www.wnba.com/watch'],
  ];
  const watchUrl = (name) => { const hit = WATCH.find(([re]) => re.test(String(name || '').trim())); return hit ? hit[1] : ''; };
  HP.watchUrl = watchUrl;
  /** Broadcast names, each linked to its official watch page when we know one. Pass the game `g` to send ESPN+ to
      ESPN's page for it while it is live: that page links to the game's own stream (the feeds
      don't give the stream's address). Not while the score is hidden, since the page shows it. */
  function watchLinks(list, max = 3, g = null) {
    const page = g && g.state === 'in' && !hidesNow(g) ? HP.safeUrl(g.link) : '';
    return (list || []).slice(0, max).map((b) => {
      let url = watchUrl(b), title = `Where to watch on ${b}`;
      if (page && url === PLUS_URL) { url = page; title = `ESPN's page for this game, with a link to stream it on ${b}`; }
      return url ? `<a class="watch" href="${HP.esc(url)}" target="_blank" rel="noopener noreferrer" title="${HP.esc(title)}">${HP.esc(b)}</a>` : HP.esc(b);
    }).join(', ');
  }

  /* ---------------- header ---------------- */
  function updateClock() {
    const now = new Date();
    $('#clock').classList.toggle('hidden', !S().showClock);
    $('#clock-t').textContent = HP.fmtTime(now, h24());
    $('#clock-d').textContent = HP.fmtDate(now, { weekday: 'long', month: 'long', day: 'numeric' });
    // Widgets that tick: the big clock and game countdowns.
    // Only when the picture changed: a clock without seconds changes once a minute, and rebuilding it every second makes the browser repaint (and re-measure) it for nothing.
    const setHtml = (el, html) => {
      if (el._hpHtml === html) return;
      el._hpHtml = html;
      const t = document.createElement('div'); t.innerHTML = html;
      if (t.innerHTML !== el.innerHTML) el.replaceChildren(...t.childNodes);
    };
    document.querySelectorAll('[data-bigclock]').forEach((el) => {
      const before = [...el.querySelectorAll('.bc-tile')].map((t) => t.textContent);
      const html = clockFace(el.closest('[data-w]').dataset.w, now);
      if (el._hpHtml === html) return;
      setHtml(el, html);
      flipTiles(el, before);
    });
    document.querySelectorAll('[data-countdown]').forEach((el) => {
      if (new Date(el.dataset.countdown).getTime() <= now.getTime()) { el.removeAttribute('data-countdown'); const w = el.closest('[data-w]'); if (w) refreshWidget(w.dataset.w); else renderSpecial(); return; }
      setHtml(el, countdownHtml(el.dataset.countdown));
    });
  }
  /** The flip clock's moving flaps, added to each card whose number just changed: the old top half falls, then the new bottom half
      lands over the old one. They draw their number from data-v, so the clock's text stays the time and nothing else. */
  function flipTiles(el, before) {
    el.querySelectorAll('.bc-tile').forEach((tile, i) => {
      const value = tile.textContent;
      if (before[i] === undefined || before[i] === value) return;
      [['old-bottom', before[i]], ['old-top', before[i]], ['new-bottom', value]].forEach(([cls, v]) => {
        const flap = document.createElement('i');
        flap.className = `bc-flap ${cls}`; flap.dataset.v = v; flap.setAttribute('aria-hidden', 'true');
        tile.appendChild(flap);
      });
    });
  }
  let heroLine = '';
  // One random seed per visit (tab), so the greeting's wording is stable across refreshes of the data.
  let seedMem = '';
  function visitSeed() {
    if (seedMem) return seedMem;
    // A new seed on every page load (the load counter, so tests that pin `hp:seed` stay deterministic): the wording stays put while the page is open (data refreshes don't reshuffle it) but differs on the next reload.
    let base = '';
    try { base = sessionStorage.getItem('hp:seed') || ''; if (!base) { base = Math.random().toString(36).slice(2); sessionStorage.setItem('hp:seed', base); } } catch (e) { /* no storage */ }
    let n;
    try { n = (Number(sessionStorage.getItem('hp:loads')) || 0) + 1; sessionStorage.setItem('hp:loads', String(n)); } catch (e) { n = Math.floor(Math.random() * 1e6); }
    return (seedMem = `${base}|${n}`);
  }
  /* The last few filler lines shown, read once per page load so the line stays put while this page is open. */
  let recentAtLoad = null, recentRun = null, shownLine = '';
  const recentGreetings = () => recentAtLoad || (recentAtLoad = (() => {
    try { const r = JSON.parse(localStorage.getItem('hp:greet-recent')); return Array.isArray(r) ? r.filter((x) => typeof x === 'string' && x.length < 200).slice(0, 8) : []; } catch (e) { return []; }
  })());
  function rememberGreeting(line) {
    if (!line || shownLine) return; // only the line shown at first paint counts; tab switches and typing a name don't evict real history
    shownLine = line;
    recentRun = [line, ...(recentRun || recentGreetings()).filter((x) => x !== line)].slice(0, 8);
    try { localStorage.setItem('hp:greet-recent', JSON.stringify(recentRun)); } catch (e) { /* no storage */ }
  }
  /* The sport of the open league tab, if any, and the sports of the teams followed in this view. */
  function greetSports() {
    const v = view();
    const sport = v === 'home' ? '' : LG(v).sport || '';
    const sports = [...new Set(ctxFavs().map((f) => LG(f.lg).sport).filter(Boolean))];
    return { sport, sports, offSeason: v !== 'home' && !HP.inSeason(v) };
  }
  function renderGreeting() {
    const h = $('#greet-h'), p = $('#greet-p');
    if (h) h.textContent = greetHead();
    if (p) p.textContent = greetLine();
  }
  const greetHead = () => HP.greetingHead(new Date().getHours(), S().userName, visitSeed());
  const greetLine = () => {
    if (heroLine) return heroLine;
    const line = HP.greetingIdle({ hour: new Date().getHours(), date: new Date(), name: S().userName, teams: followedNames(), ...greetSports(), recent: recentGreetings() }, visitSeed());
    rememberGreeting(line);
    return line;
  };
  /* Short names of the teams followed in this view (the main team first), for the line shown when there is no game to talk about. */
  const followedNames = () => ctxFavs().map((f) => LG(f.lg).teamById(f.id).short).slice(0, 4);

  function renderTabs() {
    const v = ui.page || view();
    const tabs = [['home', 'My Sports'], ...HP.tabLeagues().map((id) => [id, LG(id).short]), ...PAGES.map((id) => [id, PAGE_NAME[id]])];
    const ico = (id) => (PAGES.includes(id) ? '' : HP.icon(id === 'home' ? 'star' : LG(id).sport));
    const sep = (id) => (id === PAGES[0] ? '<span class="tab-sep" role="presentation" aria-hidden="true"></span>' : ''); // sports before it, pages after
    // Real links, so a tab can be opened in a new one or its address copied; a plain click is handled here, without loading a page.
    const link = ([id, label]) => `${sep(id)}<a class="tab" href="${HP.esc(tabHref(id))}" data-act="view" data-v="${HP.esc(id)}"${v === id ? ' aria-current="page"' : ''}>${ico(id)}<span>${HP.esc(label)}</span></a>`;
    const row1 = tabs.map(link);
    const had = document.activeElement; const inRow = had && had.closest && had.closest('#tabs, #tabs-menu'); // redrawing must not drop a keyboard user's place
    const at = inRow && { row: inRow.id, v: had.dataset.v };
    // Teams and Players are wrapped so a wide header can hold them in view while the sports scroll under them
    $('#tabs').innerHTML = `${row1.slice(0, -PAGES.length).join('')}<span class="tab-pages" role="presentation">${row1.slice(-PAGES.length).join('')}</span>`;
    // The phone's sport picker: every league in one grid, a tap away (the row above only scrolls)
    $('#tabs-menu').innerHTML = row1.join('');
    if (at) { const same = document.querySelector(`#${at.row} [data-v="${CSS.escape(at.v || '')}"]`); if (same) same.focus({ preventScroll: true }); }
    const cur = tabs.find(([id]) => id === v); const lbl = $('#tabs-all-l'); if (lbl && cur) lbl.textContent = cur[1];
    const row = $('#tabs'), on = row.querySelector(':focus-visible') || row.querySelector('[aria-current]'); // keep the focused or open sport in view
    tabsFade(); // first: the More button takes its room from the row, which the centring has to know
    if (on && row.scrollWidth > row.clientWidth) centreTab(row, on);
    tabsFade();
  }
  /** Scrolls the header's tabs so the open one sits midway between whatever is pinned at either end of the row. */
  function centreTab(row, on) {
    const pinned = (el) => (el && getComputedStyle(el).position === 'sticky' ? el.offsetWidth : 0);
    const home = row.querySelector('[data-v="home"]');
    if (on === home) { row.scrollLeft = 0; return; }
    if (on.closest('.tab-pages') && pinned(on.closest('.tab-pages'))) return; // pinned itself: nothing to bring into view
    const left = pinned(home), right = pinned(row.querySelector('.tab-pages'));
    const at = on.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft; // from the start of the row, not of the header
    row.scrollLeft = Math.max(0, at - left - Math.max(0, row.clientWidth - left - right - on.offsetWidth) / 2);
  }
  // Every tab is a stop for the keyboard, so one reached part way off the row, or under a pinned one, is brought out whole.
  $('#tabs').addEventListener('focusin', (e) => { if (e.target.matches('.tab:focus-visible')) centreTab(e.currentTarget, e.target); });
  function setTabsMenu(open) {
    const m = $('#tabs-menu'), b = $('#tabs-all'); if (!m || !b) return;
    m.hidden = !open; b.setAttribute('aria-expanded', String(open));
  }
  const slotHeader = window.matchMedia('(min-width: 1100px)');
  /** Marks the league tabs with data-fade (start, end or both) while more tabs lie off-screen, so the header can fade that edge: on a phone the row scrolls and nothing else says so. */
  function tabsFade() {
    const el = $('#tabs'); if (!el) return;
    if (!el.dataset.fadeInit) { el.dataset.fadeInit = '1'; el.addEventListener('scroll', tabsFade, { passive: true }); window.addEventListener('resize', tabsFade); new ResizeObserver(tabsFade).observe(el); }
    // Whether the tabs overflow is judged as if the button were not there: its own width must not be what keeps it on screen.
    // Worked out, not by hiding it to measure: a wider row, even for a moment, pulls the scroll position back.
    // In the divider's place (a wide header, see the stylesheet) the button takes no room of its own, but the gap it stands in is wider than the divider.
    const btn = $('#tabs-all'), inSlot = slotHeader.matches, shown = !!(btn && btn.offsetWidth);
    const gap = btn ? parseFloat(getComputedStyle(btn.parentElement).columnGap) || 0 : 0;
    const room = shown && !inSlot ? btn.offsetWidth + gap : 0;
    const extra = shown && inSlot ? 25 : 0; // 34px and 2px each side, instead of 1px and 6px each side
    const over = el.scrollWidth - extra > el.clientWidth + room + 2 ? '1' : '';
    if (btn && btn.dataset.over !== over) btn.dataset.over = over;
    const pages = el.querySelector('.tab-pages');
    if (btn && pages && inSlot) btn.style.setProperty('--pages-w', `${pages.getBoundingClientRect().width}px`);
    const start = Math.abs(el.scrollLeft) > 4; const end = Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 4;
    if (start && end) el.dataset.fade = 'both'; else if (end) el.dataset.fade = 'end'; else if (start) el.dataset.fade = 'start'; else delete el.dataset.fade;
    nameTabsButton();
  }

  /** On a phone the button by the tabs names the open sport; on a wider screen the open tab is in view, so it is only an arrow, read aloud as "More". */
  const phoneHeader = window.matchMedia('(max-width: 640px)');
  function nameTabsButton() {
    const b = $('#tabs-all'), l = $('#tabs-all-l'); if (!b || !l) return;
    b.setAttribute('aria-label', `${phoneHeader.matches ? l.textContent : 'More'}, choose a sport`);
  }
  phoneHeader.addEventListener('change', nameTabsButton);

  /* ---------------- since your last visit ---------------- */
  /** When the page was last looked at, kept in this browser only. A gap of VISIT_GAP or more starts a new visit, and
      `since` is where the one before it ended; 0 means there is nothing to catch up on. */
  const VISIT_KEY = 'hp:visit', VISIT_GAP = 6 * 3600e3;
  function noteVisit() {
    let was = {};
    try { was = JSON.parse(localStorage.getItem(VISIT_KEY)) || {}; } catch (e) { /* no storage, or not ours */ }
    const now = Date.now(), seen = Number(was.seen) || 0;
    const fresh = seen > 0 && now - seen >= VISIT_GAP;
    const since = fresh ? seen : Number(was.since) || 0;
    ui.since = since;
    try { localStorage.setItem(VISIT_KEY, JSON.stringify({ seen: now, since })); } catch (e) { /* no storage */ }
    return fresh;
  }
  function dismissVisit() {
    ui.since = 0;
    try { localStorage.setItem(VISIT_KEY, JSON.stringify({ seen: Date.now(), since: 0 })); } catch (e) { /* no storage */ }
  }
  /** A finished game's score with each team's mark beside its own number, away first as in the title, so nobody has to
      guess whose is whose. */
  const finalScore = (g, hide) => `<div class="r final">${logo(g.away, 'sm')}<b>${hide ? '• – •' : `${HP.esc(g.away.score)} – ${HP.esc(g.home.score)}`}</b>${logo(g.home, 'sm')}</div>`;
  /** Your teams' games that finished since the last visit (newest first, at most two weeks back), from the schedules My Sports already has. */
  function sinceCard(cards) {
    if (!S().sinceVisit || !ui.since || view() !== 'home') return '';
    const from = Math.max(ui.since, Date.now() - 14 * 864e5);
    const seen = new Set();
    const done = cards.flatMap((c) => (c ? c.done.map((g) => ({ g, lg: c.lg, me: c.t })) : []))
      .filter(({ g }) => new Date(g.date).getTime() + 3 * 3600e3 > from && !seen.has(gkey(g)) && seen.add(gkey(g))) // a game takes about three hours
      .sort((a, b) => new Date(b.g.date) - new Date(a.g.date));
    if (!done.length) return '';
    const rows = done.slice(0, 8).map(({ g, lg, me }) => {
      const hide = hidesNow(g); const mine = g.home.id === me.id ? g.home : g.away; const other = mine === g.home ? g.away : g.home;
      const result = hide || mine.score === '' || other.score === '' || +mine.score === +other.score ? '' : +mine.score > +other.score ? 'Win · ' : 'Loss · ';
      return `<div class="row hl-row navcard" style="--tc:${tc(me)}" data-nav="game|${HP.esc(lg)}|${HP.esc(g.id)}"><div class="grow"><div class="t1">${navBtn('game', lg, g.id, `${HP.esc(g.away.short)} ${HP.vsAt(g)} ${HP.esc(g.home.short)}`)}</div><div class="t2">${result}${HP.esc(HP.fmtShortDate(new Date(g.date)))}</div></div>${finalScore(g, hide)}</div>`;
    }).join('');
    const rest = done.length > 8 ? `<div class="empty more">${done.length - 8} more on your teams' pages.</div>` : '';
    return `<section class="card hl since" aria-label="Since your last visit"><div class="row day-head"><b>Since your last visit</b><button type="button" class="icon-btn sm" style="margin-left:auto" data-act="since-dismiss" aria-label="Dismiss" title="Dismiss">${HP.icon('close')}</button></div>${rows}${rest}</section>`;
  }

  /** Saves these games as a calendar file, made here on the page. False when there are none. */
  function downloadCalendar(games, name) {
    if (!games.length) return false;
    const HOURS = { baseball: 3, football: 3.5, hockey: 2.5, basketball: 2.5, soccer: 2, lacrosse: 2.5 };
    const timed = games.map((g) => Object.assign({}, g, { hours: HOURS[(LG(g.league) || {}).sport] }));
    const blob = new Blob([HP.icsFile(timed)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${String(name).replace(/[^A-Za-z0-9-]+/g, '-')}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return true;
  }

  /* ---------------- widgets ---------------- */
  const W = {};

  /* Wins or losses in a row, newest first: { won, n }. */
  function gameStreak(done, id) {
    let won = null, n = 0;
    for (const g of done) {
      const me = g.home.id === id ? g.home : g.away; const op = me === g.home ? g.away : g.home;
      const a = me.score === '' || me.score == null ? NaN : Number(me.score), b = op.score === '' || op.score == null ? NaN : Number(op.score);
      if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) break;
      if (won === null) won = a > b; else if ((a > b) !== won) break;
      n++;
    }
    return { won, n };
  }
  /* The streak, or nothing when a game in it (or the one that ended it) has its score hidden. */
  function openStreak(done, id) {
    const s = gameStreak(done, id);
    return done.slice(0, s.n + 1).some(HP.hidesGame) ? null : s;
  }
  /* The form strip, or none when one of the games in it has its score hidden: leaving that game out would pass an older run off as the latest. */
  const openForm = (done, id) => (done.slice(0, 10).some(HP.hidesGame) ? [] : HP.formOf(done, id));
  /* The greeting's second line, from the card of the team with the live or soonest game. */
  function greetingFor(c) {
    if (!c) return '';
    const now = new Date(); const hideScores = HP.hidesTeam(c.lg, c.t.id);
    // A finished game or a streak goes by a college's nickname ("the Blue Devils"); beside an opponent it keeps the school's name ("Army at Navy"), with no "the". Nor does a soccer club take one.
    const L = LG(c.lg); const nick = L.college && !c.game ? c.t.nickname : '';
    const base = { team: nick || c.t.short, bare: L.sport === 'soccer' || (L.college && !nick), article: L.sport !== 'soccer' && !L.college, streak: hideScores ? null : c.streak, hour: now.getHours() };
    const num = (v) => (v === '' || v == null ? NaN : Number(v));
    const scores = (g) => { const me = g.home.id === c.t.id ? g.home : g.away; const op = me === g.home ? g.away : g.home; return { me, op, mine: num(me.score), theirs: num(op.score) }; };
    if (c.game) {
      const g = c.game; const hide = hidesNow(g);
      const { op, mine, theirs } = scores(g); const d = new Date(g.date);
      const l = HP.fmtDayLabel(d);
      return HP.greetingLine({ ...base, hide, state: c.live ? 'in' : 'pre', opp: op.short, home: g.neutral || g.home.id === c.t.id, mine: hide && c.live ? NaN : mine, theirs: hide && c.live ? NaN : theirs,
        day: HP.greetingDay(l), time: HP.fmtGameTime(g, h24()), note: g.note, gameKey: g.id }, visitSeed()) || '';
    }
    const g = c.last;
    if (g && now - new Date(g.date) < 30 * 3600e3) {
      const hide = hidesNow(g);
      const { op, mine, theirs } = scores(g);
      const d = new Date(g.date); const sameDay = d.toDateString() === now.toDateString();
      if (!sameDay && d.toDateString() !== new Date(now - 864e5).toDateString()) return '';
      if (hide) return HP.greetingLine({ ...base, hide: true, state: 'post', opp: op.short, home: g.neutral || g.home.id === c.t.id, when: sameDay ? 'today' : 'yesterday', gameKey: g.id }, visitSeed()) || '';
      if (Number.isFinite(mine) && Number.isFinite(theirs) && mine !== theirs) {
        return HP.greetingLine({ ...base, state: 'post', opp: op.short, won: mine > theirs, mine, theirs, when: sameDay ? 'today' : 'yesterday', gameKey: g.id }, visitSeed()) || '';
      }
    }
    return '';
  }

  /* --- Greeting: a hello for the time of day, then a line about the live or soonest game (set by My teams). --- */
  W.greeting = {
    bare: true,
    body: async () => { if (!onPage().has('myteams')) heroLine = ''; return `<div class="greet"><h2 id="greet-h">${HP.esc(greetHead())}</h2><p id="greet-p">${HP.esc(greetLine())}</p></div>`; }, // the second line comes from My teams, so without it the generic one shows
  };

  /* --- My teams (hero cards) --- */
  /** The narrowest a card gets: a side stub ticket needs room for both halves. */
  const least = (grid) => (grid.querySelector('.tkt-d-side') ? 520 : 300);
  /** Share the cards out evenly: as few rows as fit, each filling the width (five cards where four fit make 3 and 2, not 4 and 1). */
  function balanceHeroes(grid) {
    const cards = [...grid.children], gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const fit = Math.max(1, Math.floor((grid.clientWidth + gap) / (least(grid) + gap))); // the stylesheet's smallest card
    const rows = Math.ceil(cards.length / fit), fewest = Math.floor(cards.length / rows), longer = cards.length % rows;
    grid.classList.add('balanced');
    let i = 0;
    for (let r = 0; r < rows; r++) {
      const n = fewest + (r < longer ? 1 : 0);
      for (let k = 0; k < n; k++) cards[i++].style.flex = `0 0 calc((100% - ${n - 1} * var(--gap)) / ${n} - .1px)`;
    }
    lineUpTickets(cards, rows, fewest, longer);
  }
  /** Tickets in a row share one tear line: each upper part takes the tallest one's height, whatever its game is missing. */
  function lineUpTickets(cards, rows, fewest, longer) {
    const mains = cards.map((card) => card.querySelector('.tkt-main'));
    mains.forEach((m) => { if (m) m.style.minHeight = ''; });
    for (let r = 0, i = 0; r < rows; r++) {
      const row = mains.slice(i, i += fewest + (r < longer ? 1 : 0)).filter(Boolean);
      const tallest = Math.max(0, ...row.map((m) => m.getBoundingClientRect().height));
      row.forEach((m) => { m.style.minHeight = `${tallest}px`; });
    }
  }
  let heroFramePending = false; // one pass per frame, outside the observer (see the News observer)
  const heroSize = new ResizeObserver(() => {
    if (heroFramePending) return;
    heroFramePending = true;
    requestAnimationFrame(() => { heroFramePending = false; document.querySelectorAll('#layout .hero-grid').forEach(balanceHeroes); });
  });
  // A late font can shorten a ticket's upper part, which its set height would hide from the observer.
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => document.querySelectorAll('#layout .hero-grid').forEach(balanceHeroes));
  /** After a redraw: lay the new cards out now, and again whenever their room changes. */
  function watchHeroes(box) {
    const grid = box.querySelector('.hero-grid'); if (!grid) return;
    heroSize.disconnect(); heroSize.observe(grid);
    grid.querySelectorAll('.tkt-main').forEach((m) => heroSize.observe(m)); // a late font can grow one without growing the grid
    balanceHeroes(grid);
  }
  W.myteams = {
    bare: true, col: 'main', partialOk: true, // shows saved schedules even before today's scoreboard is saved
    options: () => `<label class="opt"><span>Style</span>${sel('heroStyle', S().heroStyle, [['cards', 'Cards'], ['list', 'Compact list']])}</label><label class="opt"><span>Card design</span>${sel('heroTicket', S().heroTicket, TICKETS)}</label>`,
    async body(run) {
      const allFavs = ctxFavs();
      const shown = new Set(sportsShown('myteams', [...new Set(allFavs.map((f) => f.lg))]));
      const favs = allFavs; // the tab title follows every favorite; the chips change which cards are drawn and which sports the greeting talks about
      const chips = sportChips('myteams', [...new Set(allFavs.map((f) => f.lg))]);
      if (!run.savedOnly) heroLine = '';
      if (!favs.length) {
        if (!run.savedOnly) renderGreeting();
        const where = view() === 'home' ? '' : ` in ${LG(view()).name}`;
        return `<h2 class="sr-only">My teams</h2><div class="card"><div class="empty slim"><span>Pick favorite teams${HP.esc(where)} to see their next game, live score and record here.</span><button class="btn primary" data-act="open-picker" data-v="teams">Choose teams</button></div></div>`;
      }
      const now = new Date();
      const lgs = [...new Set(favs.map((f) => f.lg))];
      const per = {};
      await Promise.all(lgs.map(async (lg) => {
        const L = LG(lg);
        const [st, today, yday] = await Promise.all([
          L.standings(run).catch(() => ({ groups: [] })), L.scoreboard(now, run).catch(() => []), L.scoreboard(HP.addDays(now, -1), run).catch(() => []),
        ]);
        per[lg] = { st, todays: [...today, ...yday.filter((g) => g.state === 'in')] };
      }));
      const cards = await HP.pool(favs, 4, async ({ lg, id }) => {
        const L = LG(lg); const t = L.teamById(id); const { st, todays } = per[lg];
        let loadFailed = false;
        const sched = await L.teamSchedule(id, run).catch((e) => { loadFailed = true; return schedFail(run)(e); });
        const fresh = (g) => todays.find((x) => x.id === g.id) || g;
        const nowMs = Date.now();
        const all = sched.map(fresh);
        todays.forEach((g) => { if ((g.home.id === id || g.away.id === id) && !all.some((x) => x.id === g.id)) all.push(g); });
        const live = all.find((g) => g.state === 'in');
        const coming = all.filter((g) => g.state === 'pre' && new Date(g.date).getTime() > nowMs - 3 * 3600e3).sort((a, b) => new Date(a.date) - new Date(b.date));
        const next = coming[0], after = coming[live ? 0 : 1]; // and the game after the one on the card
        const last = all.filter((g) => g.state === 'post').sort((a, b) => new Date(b.date) - new Date(a.date))[0];
        const done = all.filter((g) => g.state === 'post').sort((a, b) => new Date(b.date) - new Date(a.date));
        return { lg, L, t, st, after, game: live || next, live: !!live, last, found: findRow(st, id), streak: openStreak(done, id), form: openForm(done, id), done, loadFailed: loadFailed && !all.length };
      });
      if (run.savedOnly && cards.some((c) => !c)) throw new Error('not saved');
      if (!run.savedOnly && cards.some((c) => c && c.live)) ui.liveSeen = true;
      if (!run.savedOnly) setLiveTitle(cards.filter((c) => c && !HP.oldLeagues(run).has(c.lg)));
      // Chronological: live games first, then by start time; teams with no game last.
      const when = (c) => (c.live ? -Infinity : c.game ? new Date(c.game.date).getTime() : Infinity);
      const sorted = cards.filter(Boolean).map((c, i) => ({ c, i })).sort((a, b) => (when(a.c) - when(b.c)) || (a.i - b.i)).map((x) => x.c);
      // The greeting talks about the live or soonest game among the teams on show (all sports on My teams, one sport on a
      // sport's tab or with a sport chip chosen). The sort is stable, so the main team wins a tie. With no game at all, it
      // falls back to a recent result.
      const inView = sorted.filter((c) => shown.has(c.lg));
      const first = inView.find((c) => c.game);
      if (!run.savedOnly) heroLine = first && first.live && HP.oldLeagues(run).has(first.lg) ? '' : greetingFor(first || inView.find((c) => c.last) || inView[0]);
      if (!run.savedOnly) renderGreeting(); // old data never writes "playing right now"
      const style = S().heroStyle;
      const drawn = sorted.filter((c) => shown.has(c.lg));
      const since = run.savedOnly ? '' : sinceCard(drawn);
      // On a phone a stack of cards is several screens long, so the style switch is on the page there, not only in the options.
      const pickStyle = drawn.length > 3 ? `<div class="hero-style" role="group" aria-label="My teams style">${[['cards', 'Cards', 'Cards'], ['list', 'List', 'Compact list']].map(([v, l, name]) => `<button type="button" class="pill-btn" data-act="hero-style" data-v="${v}" aria-label="${name}" aria-pressed="${style === v}">${l}</button>`).join('')}</div>` : '';
      const bar = chips || pickStyle ? `<div class="hero-bar">${chips}${pickStyle}</div>` : ''; // one row for both on a phone
      if (style === 'list') return `<h2 class="sr-only">My teams</h2>` + bar + since + heroList(drawn);
      // Teams between seasons (nothing scheduled, nothing failed to load) share one compact list under the teams with games, instead of a card each.
      const idle = drawn.filter((c) => !c.game && !c.loadFailed);
      const collapse = idle.length > 0 && drawn.length > 1; // the only team on show keeps its card
      const grid = collapse ? drawn.filter((c) => !idle.includes(c)) : drawn;
      const idleHead = `<div class="row day-head"><b>No upcoming games</b><span class="muted" style="margin-left:auto">${idle.length} ${idle.length === 1 ? 'team' : 'teams'}</span></div>`;
      return `<h2 class="sr-only">My teams</h2>` + bar + since + (grid.length ? `<div class="hero-grid">${grid.map(heroCard).join('')}</div>` : '') + (collapse ? heroList(idle, idleHead, drawn) : '');
    },
  };

  /** The browser tab's title shows the score of a live game for your teams (the main team first), so you can
      follow it from another tab. It goes back to the page title when no game is live. Spoiler-free mode hides the score. */
  const PAGE_TITLE = document.title;
  const heading = document.querySelector('main h1');
  const PAGE_HEADING = heading ? heading.textContent : '';
  /** A league's own page (/nfl, built by tools/league-pages.mjs) has a title and heading about that league: they apply only while its tab is open. */
  const { league: PAGE_LEAGUE, homeTitle: HOME_TITLE, homeH1: HOME_HEADING } = document.documentElement.dataset;
  const onOwnTab = () => !PAGE_LEAGUE || (!ui.page && view() === PAGE_LEAGUE); // the Teams and Players pages are about every league
  /** Draw the tab title from the live game last seen on My Sports (for the teams of the tab you are on). Runs again
      when a setting changes and every 30 seconds, and a game not refreshed for 2.5 minutes (ESPN down, auto-refresh off)
      stops showing, so a stale score never lingers. Spoiler-free mode keeps the page title: tab lists are seen elsewhere. */
  function showTitle() {
    if (heading) heading.textContent = onOwnTab() ? PAGE_HEADING : HOME_HEADING;
    const about = document.querySelector('.about'); if (about) about.classList.toggle('off-tab', !onOwnTab()); // that league's "About" text too
    const g = S().liveTitle && ui.titleGame && !HP.hidesGame(ui.titleGame) && Date.now() - ui.titleAt < 150000 && onPage().has('myteams') ? ui.titleGame : null;
    if (ui.alertTitle && document.hidden) { document.title = ui.alertTitle; return; } // alerts.js leaves the score out in spoiler-free mode
    if (HP.detail && HP.detail.current()) { if (HP.detail.title()) document.title = HP.detail.title(); return; } // a game, team or player page names the tab itself
    document.title = g ? `${g.away.abbr} ${g.away.score ?? 0} – ${g.home.abbr} ${g.home.score ?? 0}${g.status ? ` · ${g.status}` : ''}` : onOwnTab() ? PAGE_TITLE : HOME_TITLE;
  }
  function setLiveTitle(cards) {
    const c = cards.find((x) => x && x.live && x.game && !HP.hidesGame(x.game)); // a hidden game must not keep another one out of the tab's name
    ui.titleGame = c ? c.game : null; ui.titleAt = Date.now();
    showTitle();
  }

  /** Small facts for the list style. */
  function heroBits(c) {
    const { t, game: g } = c;
    if (!g) return null;
    const home = g.home.id === t.id;
    const opp = home ? g.away : g.home;
    const hide = hidesNow(g);
    const live = g.state === 'in';
    const score = live ? (hide ? '• – •' : `${g.away.score ?? 0} – ${g.home.score ?? 0}`) : '';
    return { g, home, opp, live, score, d: new Date(g.date) };
  }

  /** The last game of a season that is over, or null: nothing is coming (or not for two months) and the last game was over two weeks ago.
      Soccer is left out: a cup's next round can be undrawn or months away while the team is still in it. */
  function seasonOver(c) {
    const g = c.last;
    if (!g || c.L.sport === 'soccer' || c.loadFailed || Date.now() - new Date(g.date) < 14 * 864e5) return null;
    return !c.game || daysOff(c.game.date) > 60 ? g : null;
  }
  /** "Season ended Wed, Oct 7 · ALDS - Game 3". The round is left out when the score is hidden: "Game 3" can give a series away. */
  function seasonEnd(c) {
    const g = seasonOver(c);
    return g ? `Season ended ${HP.fmtShortDate(new Date(g.date))}${g.note && !hidesNow(g) ? ' · ' + g.note : ''}` : '';
  }

  /** " · Last: W 4–1" for a team with no game coming (nothing when the score is hidden or unknown). */
  function lastResult(c) {
    const g = c.last; if (!g || hidesNow(g)) return '';
    const home = g.home.id === c.t.id; const me = home ? g.home : g.away; const op = home ? g.away : g.home;
    if (me.score == null || op.score == null || me.score === '' || op.score === '') return '';
    return ` · Last: ${HP.resultLetter(c.lg, me.score, op.score)} ${HP.esc(me.score)}–${HP.esc(op.score)}`;
  }

  function heroList(cards, head = '', allCards = cards) {
    const multi = new Set(allCards.map((c) => c.lg)).size > 1;
    const rows = cards.map((c) => {
      const { lg, L, t, found } = c;
      const b = heroBits(c);
      const hideRec = hidesRec(lg, t.id);
      const rec = found && !hideRec ? `${recordText(L, found.row)}${found.pos ? ` · ${HP.ordinal(found.pos)} in ${found.group}` : ''}` : '';
      const main = HP.favs.isMain(lg, t.id) ? teamStar(lg, t.id) : '';
      if (!b) return `<div class="row hl-row" style="--tc:${tc(t)}"><div class="hl-when muted">—</div>${logo(t, 'sm', true)}<div class="grow"><div class="t1">${navBtn('team', lg, t.id, HP.esc(t.name))}${main}${multi ? lgTag(lg) : ''}</div><div class="t2">${c.loadFailed ? "Couldn't load games" : seasonOver(c) ? 'Season over' : 'No upcoming games'}${lastResult(c)}${rec ? ' · ' + HP.esc(rec) : ''}</div></div></div>`;
      const { g, home, opp, live, score, d } = b;
      const when = live ? HP.liveChip(g.league) : `<b>${HP.esc(HP.fmtDayLabel(d))}</b><small>${HP.esc(HP.fmtGameTime(g, h24()))}</small>`;
      return `<div class="row hl-row navcard ${live ? 'live' : ''}" style="--tc:${tc(t)}" data-nav="game|${HP.esc(lg)}|${HP.esc(g.id)}"><div class="hl-when">${when}</div>${logo(t, 'sm', true)}<div class="grow"><div class="t1">${HP.esc(t.short)}${main} ${home || g.neutral ? 'vs' : 'at'} ${rankTag(opp)}${HP.esc(opp.short)}${multi ? lgTag(lg) : ''}</div><div class="t2">${HP.esc(rec)}</div></div><div class="r">${live ? `<b>${HP.esc(score)}</b><br><small>${HP.esc(g.status)}</small>` : watchLinks(g.broadcasts, 2)}</div>${navBtn('game', lg, g.id, '›', 'dt-lnk dt-chev', ' aria-label="Game details"')}</div>`;
    }).join('');
    return `<div class="card hl${head ? ' idle-list' : ''}">${head}${rows}</div>`;
  }

  /** Whole calendar days from today to a date. */
  const daysOff = (d) => Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400e3);

  /** The star on a My teams card: gold on the main team, and on the others a button that makes that team the main one. */
  const heroStar = (lg, t) => (HP.favs.isMain(lg, t.id)
    ? '<span class="hero-star star main" title="Main team">★<span class="sr-only">Main team</span></span>'
    : `<button type="button" class="hero-star" data-act="team-main" data-id="${HP.esc(`${lg}:${t.id}`)}" title="Make main team" aria-label="Make ${HP.esc(t.name)} your main team">★</button>`);

  /** The card designs: the standard card, or one of three game tickets. */
  const TICKETS = [['off', 'Standard'], ['stub', 'Tear-off stub ticket'], ['vintage', 'Vintage box office ticket'], ['side', 'Side stub ticket']];
  const TICKET_FONT = { stub: 'shoulders', vintage: 'bebas', side: 'shoulders' };
  /** A team's name or logo, opening its page when HomePlate has one (not every opponent is in a followed league). */
  const teamLink = (lg, x, html, cls) => (LG(lg).teamById(x.id) ? navBtn('team', lg, x.id, html, cls, ` aria-label="${HP.esc(`${x.rank ? `Number ${x.rank} ` : ''}${x.name}`)} team page"`) : `<span class="${cls}">${html}</span>`);

  function heroCard(c) {
    const { lg, L, t, game: g, last, found } = c;
    const ticket = TICKETS.some(([v]) => v === S().heroTicket && v !== 'off') ? S().heroTicket : '';
    if (ticket) HP.loadFont(TICKET_FONT[ticket]);
    const paper = ticket === 'vintage'; // cream in every theme
    const multi = view() === 'home' && new Set(ctxFavs().map((f) => f.lg)).size > 1;
    const live = !!g && g.state === 'in';
    const name = teamLink(lg, t, HP.esc(t.name), 'tn').replace('class="tn"', () => `class="tn" title="${HP.esc(t.name)}"`); // a function, so "$" in a name stays text
    // A ticket leaves "Next game" out: its date says so, and the team's name keeps to one line.
    const head = `<div class="lbl">${g ? (live ? HP.liveChip(g.league) + ' ' : ticket ? '' : 'Next game ') : ''}${name}${multi ? lgTag(lg) : ''}${heroStar(lg, t)}</div>`;
    let row, foot = '';
    if (g) {
      const d = new Date(g.date);
      const hide = hidesNow(g);
      const side = (x) => `<div class="hero-team">${teamLink(lg, x, `${logo(x, 'lg', true, paper)}<span>${rankTag(x)}${HP.esc(x.short)}</span>`, 'hero-pick')}<small>${hidesRec(lg, x.id) ? '' : HP.esc(x.record || (c.done.length ? standingRecord(L, c.st, x.id) : ''))}</small></div>`;
      const mid = live
        ? `<div class="hero-score">${hide ? '<span class="hidden-score">• – •</span>' : `${HP.esc(g.away.score ?? 0)} – ${HP.esc(g.home.score ?? 0)}`}</div><div class="hero-sub">${HP.esc(g.status)}</div>${g.situation && !hide ? `<div class="hero-sub">${HP.esc(g.situation)}</div>` : ''}`
        : `<div class="hero-when">${HP.esc(HP.fmtDayLabel(d))}</div><div class="hero-score" style="font-size:1.5rem">${HP.esc(HP.fmtGameTime(g, h24()))}</div>${daysOff(d) > 13 ? `<div class="hero-sub">in ${daysOff(d)} days</div>` : ''}`;
      const ended = seasonEnd(c);
      row = `<div class="hero-row">${side(g.away)}<div class="hero-mid">${mid}</div>${side(g.home)}</div>`;
      foot = `<div class="hero-foot">${g.venue ? `<span>${HP.esc(g.venue)}</span>` : ''}${g.broadcasts.length ? `<span>📺 ${watchLinks(g.broadcasts, 3, g)}</span>` : ''}${g.note ? `<span>${HP.esc(HP.roundNote(g.note, hidesNow(g)))}</span>` : ''}${ended ? `<span>${HP.esc(ended)}</span>` : ''}</div>`;
    } else {
      row = `<div class="hero-row"><div class="hero-team">${teamLink(lg, t, logo(t, 'lg', true, paper), 'hero-pick')}</div><div class="hero-mid hero-sub">${c.loadFailed ? "Couldn't load games right now. It will retry automatically." : HP.esc(seasonEnd(c) || 'No upcoming games scheduled')}</div><div></div></div>`;
    }
    // The whole card opens the game (or the team page without one). This button does the same for the keyboard and screen readers.
    const open = g ? navBtn('game', lg, g.id, 'Game details', 'pill-btn hero-open') : '';
    const attrs = `style="--tc:${tc(t)}${ticket ? `;--tc-ink:${inkOn(tc(t))}` : ''}" data-nav="${g ? `game|${HP.esc(lg)}|${HP.esc(g.id)}` : `team|${HP.esc(lg)}|${HP.esc(t.id)}`}"`;
    if (ticket) {
      const strip = paper ? `<div class="tkt-strip" aria-hidden="true"><span>${live ? `<span data-live="${HP.esc(g.league)}">Now playing</span>` : 'Admit one'}</span></div>` : '';
      const tape = ticketTape(c), side = ticket === 'side'; // a side stub is narrow, so the comparison goes beside the matchup there
      return `<article class="card hero navcard tkt tkt-d-${ticket} ${live ? 'live' : ''}" ${attrs}><div class="tkt-wrap">${strip}<div class="tkt-main">${head}${row}${foot}${side ? tape : ''}</div><div class="tkt-stub">${ticketStats(c)}${side ? '' : tape}<div class="tkt-bars" aria-hidden="true"></div>${open}</div></div></article>`;
    }
    let lastLine = '';
    if (last && hasScore(last)) {
      const home = last.home.id === t.id; const me = home ? last.home : last.away; const opp = home ? last.away : last.home;
      const res = HP.resultLetter(lg, me.score, opp.score);
      const hide = hidesNow(last);
      const extra = /OT|SO|\//.test(last.status) ? ' (' + HP.esc(last.status.replace(/^Final\/?/, '')) + ')' : '';
      lastLine = `<span>Last: <b>${hide ? 'hidden' : `${res} ${HP.esc(me.score)}–${HP.esc(opp.score)}`}</b> ${home || last.neutral ? 'vs' : 'at'} ${HP.esc(opp.abbr)}${hide ? '' : extra}</span>`;
    }
    const strip = HP.hidesTeam(lg, t.id) ? '' : HP.formStrip(c.form || []);
    const rec = found && !hidesRec(lg, t.id) ? `<span><b>${HP.esc(recordText(L, found.row))}</b></span>${found.pos ? `<span>${HP.esc(HP.ordinal(found.pos))} in ${HP.esc(found.group)}</span>` : ''}` : '';
    const recLine = (rec || lastLine || strip) ? `<div class="hero-rec">${rec}${lastLine}${strip}</div>` : '';
    return `<article class="card hero navcard ${live ? 'live' : ''}" ${attrs}>${head}${row}${foot}${recLine}${open}</article>`;
  }

  /** Whether the feed gave both scores of a finished game. */
  const hasScore = (x) => [x.home.score, x.away.score].every((v) => v != null && v !== '');

  /** White or near black, whichever reads better on a team color. */
  const inkOn = (color) => (HP.contrast(color, '#ffffff') >= HP.contrast(color, '#0b0d12') ? '#ffffff' : '#0b0d12');

  /* The standings column that says most about a team's season, beside its place: the first of these the league has. */
  const TICKET_COLS = [['PTS', 'Points'], ['GB', 'Games back'], ['Conf', 'Conference'], ['DIFF', 'Point diff'], ['GD', 'Goal diff']];

  /** The stub of a ticket: what a fan wants to know about their team for this game. Before it: form, last result, how the
      season's meetings went, place in the standings, and who starts (or whom to watch). During it: the score by period and
      the team's leaders. Anything that would give away a hidden score is left out. */
  function ticketStats(c) {
    const { lg, L, t, game: g, last, found } = c;
    const live = !!g && g.state === 'in';
    const mine = (x) => (x.home.id === t.id ? x.home : x.away);
    const theirs = (x) => (x.home.id === t.id ? x.away : x.home);
    const stats = [];
    const add = (label, html) => stats.push(`<div class="tkt-stat"><dt>${HP.esc(label)}</dt><dd>${html}</dd></div>`);
    const form = HP.hidesTeam(lg, t.id) ? [] : c.form; // up to ten: a wide ticket shows them all, a narrow one the last five
    if (!live && form.length > 1) {
      const strip = (n, cls) => [`<span class="${cls}">Last ${Math.min(n, form.length)}</span>`, `<span class="${cls}">${HP.formStrip(form.slice(-n))}</span>`];
      const [few, many] = [strip(5, 'tkt-few'), strip(10, 'tkt-many')];
      stats.push(`<div class="tkt-stat${form.length > 5 ? ' tkt-form' : ''}"><dt>${few[0]}${many[0]}</dt><dd>${few[1]}${many[1]}</dd></div>`);
    }
    if (!live && last && hasScore(last)) {
      const me = mine(last), opp = theirs(last);
      add('Last game', hidesNow(last) ? 'Hidden' : `${HP.esc(`${HP.resultLetter(lg, me.score, opp.score)} ${me.score}–${opp.score}`)} ${last.home.id === t.id || last.neutral ? 'vs' : 'at'} ${HP.esc(opp.abbr)}`);
    }
    if (g) {
      const opp = theirs(g);
      const met = c.done.filter((x) => theirs(x).id === opp.id && mine(x).score != null && theirs(x).score != null);
      if (met.length && !met.some(HP.hidesGame)) {
        const n = { W: 0, L: 0, D: 0, T: 0 };
        met.forEach((x) => { n[HP.resultLetter(lg, mine(x).score, theirs(x).score)]++; });
        const tally = L.sport === 'soccer' ? [n.W, n.D, n.L] : [n.W, n.L, ...(n.T ? [n.T] : [])];
        add(`Season vs ${opp.abbr}`, HP.esc(tally.join('–')));
      }
    }
    if (found && !hidesRec(lg, t.id)) {
      if (!g || !found.pos) add('Record', HP.esc(recordText(L, found.row))); // no place to show: the record stands in
      if (found.pos) add(found.group, HP.esc(HP.ordinal(found.pos)));
      const cols = L.standingCols.map(([label]) => label);
      const col = TICKET_COLS.find(([k]) => cols.includes(k));
      const value = col && found.row.cells[cols.indexOf(col[0])];
      if (value && value !== '0-0' && value !== '-') add(col[0] === 'DIFF' && ['hockey', 'lacrosse'].includes(L.sport) ? 'Goal diff' : col[1], HP.esc(value));
    }
    if (g && c.after) {
      const d = new Date(c.after.date), opp = theirs(c.after);
      add('After this', HP.esc(`${HP.fmtDayLabel(d)} ${c.after.home.id === t.id || c.after.neutral ? 'vs' : 'at'} ${opp.abbr}`));
      stats[stats.length - 1] = stats[stats.length - 1].replace('"tkt-stat"', '"tkt-stat tkt-wide"');
    }
    return (stats.length ? `<dl class="tkt-stats">${stats.join('')}</dl>` : '') + (g ? ticketMore(c) : '');
  }

  /* The standings columns that compare two teams, in the order shown: the first six the league has. */
  const TAPE_COLS = [['Home', 'Home'], ['Away', 'Away'], ['L10', 'Last 10'], ['STRK', 'Streak'], ['RS', 'Runs scored'], ['RA', 'Runs allowed'], ['DIFF', 'Point diff'], ['GD', 'Goal diff'], ['PPG', 'Points a game'], ['OPP', 'Allowed a game'], ['GF', 'Goals for'], ['GA', 'Goals against'], ['PF', 'Points for'], ['PA', 'Points against'], ['Conf', 'Conference']];

  /** Both teams side by side from the standings, for a ticket wide enough to have the room. Nothing when either record is hidden or missing. */
  function ticketTape(c) {
    const { lg, L, game: g, st } = c;
    if (!g) return '';
    const teams = [g.away, g.home].map((x) => ({ x, found: hidesRec(lg, x.id) ? null : findRow(st, x.id) }));
    if (teams.some((tm) => !tm.found)) return '';
    const value = ({ found }, key) => {
      const main = L.standingCols.findIndex(([label]) => label === key);
      return main >= 0 ? found.row.cells[main] : (found.row.more || [])[L.standingMore.findIndex(([label]) => label === key)] || '';
    };
    const line = (label, values) => `<tr><th scope="row">${label}</th>${values.map((v) => `<td>${HP.esc(v || '–')}</td>`).join('')}</tr>`;
    const rows = TAPE_COLS.map(([key, label]) => ({ label, values: teams.map((tm) => value(tm, key)) })).filter((r) => r.values.some((v) => v && v !== '-')).slice(0, 6);
    if (L.sport === 'hockey' || L.sport === 'lacrosse') rows.forEach((r) => { if (r.label === 'Point diff') r.label = 'Goal diff'; });
    if (!teams[0].found.pos) return ''; // college hockey: no place, and no column these lines compare
    const apart = teams[0].found.group !== teams[1].found.group; // then a place means little without its table
    const places = teams.map(({ found }) => `${HP.ordinal(found.pos)}${apart ? ` ${found.group}` : ''}`);
    return `<table class="tkt-tape"><caption class="sr-only">Team comparison</caption><thead><tr><td></td>${teams.map((tm) => `<th scope="col">${HP.esc(tm.x.abbr)}</th>`).join('')}</tr></thead><tbody>${line('Place', places)}${rows.map((r) => line(r.label, r.values)).join('')}</tbody></table>`;
  }

  /** The wider part of a stub: the score by period and leaders of a live game, or the players to know before one. */
  function ticketMore(c) {
    const { lg, L, t, game: g } = c;
    const me = g.home.id === t.id ? g.home : g.away;
    const people = (title, list) => (list.length ? `<div class="tkt-people"><h3>${HP.esc(title)}</h3><ul>${list.join('')}</ul></div>` : '');
    const person = (key, who, value) => `<li><span>${HP.esc(key)}</span> <b>${HP.esc(who)}</b>${value ? ` <small>${HP.esc(value)}</small>` : ''}</li>`;
    const leaders = (title) => people(title, me.leaders.map((l) => person(l.label, l.name, l.value)));
    if (g.state === 'in') {
      if (hidesNow(g)) return '';
      const n = Math.max(g.away.linescores.length, g.home.linescores.length);
      const line = (x) => `<tr><th scope="row">${HP.esc(x.abbr)}</th>${Array.from({ length: n }, (_, i) => `<td>${HP.esc(x.linescores[i] ?? '')}</td>`).join('')}<td class="tkt-total">${HP.esc(x.score ?? 0)}</td></tr>`;
      const table = n ? `<div class="tkt-scroll" tabindex="0" role="region" aria-label="Score by period"><table class="tkt-line"><thead><tr><th scope="col"><span class="sr-only">Team</span></th>${Array.from({ length: n }, (_, i) => `<th scope="col">${HP.esc(L.periodLabel(i, g))}</th>`).join('')}<th scope="col">T</th></tr></thead><tbody>${line(g.away)}${line(g.home)}</tbody></table></div>` : '';
      return table + leaders(`${me.abbr} leaders`);
    }
    const starters = [g.away, g.home].filter((x) => x.goalie);
    if (starters.length) return people('Probable starters', starters.map((x) => person(x.abbr, x.goalie.name, hidesRec(lg, x.id) ? '' : x.goalie.stat)));
    return HP.hidesTeam(lg, t.id) ? '' : leaders(`${me.abbr} players to watch`);
  }


  /* --- Month calendar: the Calendar widget and the Games date picker share it --- */
  const monthStart = (d) => new Date(d.getFullYear(), d.getMonth(), 1, 12);
  /** First day of the week for the browser's language: 0 Sunday, 1 Monday, and so on. */
  function weekStart() {
    try { const l = new Intl.Locale(navigator.language); const w = l.weekInfo || (l.getWeekInfo && l.getWeekInfo()); return w ? w.firstDay % 7 : 0; } catch (e) { return 0; }
  }
  /** Games of the current tab's favorite teams, by day ("YYYYMMDD" -> [{ lg, g }]). */
  let dayCache = { key: '', at: 0, days: null };
  async function favGamesByDay(run) {
    // The same answer for a minute, so redraws (picking days, paging months, live polls) don't fetch every team's schedule again.
    const key = ctxFavs().map((f) => `${f.lg}:${f.id}`).join(',');
    if (dayCache.days && dayCache.key === key && Date.now() - dayCache.at < 60000) return dayCache.days;
    const days = await loadFavGames(run);
    if (!run.savedOnly && !run.quick && !run.fellBack) dayCache = { key, at: Date.now(), days };
    return days;
  }
  async function loadFavGames(run) {
    const lists = await HP.pool(ctxFavs(), 4, async ({ lg, id }) => (await LG(lg).teamSchedule(id, run).catch(schedFail(run))).map((g) => ({ lg, g })));
    const days = new Map(); const seen = new Set();
    lists.filter(Boolean).flat().forEach((x) => {
      const k = `${x.lg}:${x.g.id}`; if (seen.has(k)) return; seen.add(k);
      const day = HP.ymd(new Date(x.g.date));
      if (!days.has(day)) days.set(day, []);
      days.get(day).push(x);
    });
    days.forEach((l) => l.sort((a, b) => new Date(a.g.date) - new Date(b.g.date)));
    return days;
  }
  /** The month shown, with arrows and a Today button, then the days. Days your teams play have a dot. */
  function calendarHtml(games) {
    const month = monthStart(ui.calMonth); const sel = new Date(ui.date); const today = new Date();
    const lead = (month.getDay() - weekStart() + 7) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const first = HP.addDays(month, -lead);
    const names = Array.from({ length: 7 }, (_, i) => HP.addDays(first, i).toLocaleDateString([], { weekday: 'short' }));
    const inMonth = sel.getFullYear() === month.getFullYear() && sel.getMonth() === month.getMonth();
    const stop = HP.ymd(inMonth ? sel : month); // the one day that takes Tab; arrow keys move between days
    const cells = Array.from({ length: Math.ceil((lead + count) / 7) * 7 }, (_, i) => {
      const d = HP.addDays(first, i); const k = HP.ymd(d); const n = (games.get(k) || []).length;
      const out = d.getMonth() !== month.getMonth();
      const label = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + (n ? `, ${n} game${n === 1 ? '' : 's'} for your teams` : '');
      const marks = (games.get(k) || []).slice(0, 3).map(({ lg, g }) => logo(teamOf(lg, HP.favs.gameFav(lg, g)) || g.home, 'sm', true)).join(''); // a lazy picture hidden on a narrow card would never finish
      return `<button class="cal-day${out ? ' out' : ''}${HP.sameDay(d, today) ? ' today' : ''}${n ? ' has' : ''}" data-act="cal-pick" data-v="${k}" aria-pressed="${HP.sameDay(d, sel)}" aria-label="${HP.esc(label)}" tabindex="${k === stop ? 0 : -1}"><span class="cal-n">${d.getDate()}</span>${n ? `<span class="cal-logos" aria-hidden="true">${marks}</span><i class="cal-dot" aria-hidden="true"></i>` : ''}</button>`;
    }).join('');
    const title = month.toLocaleDateString([], { month: 'long', year: 'numeric' });
    return `<div class="cal"><div class="cal-head"><button class="icon-btn sm" data-act="cal-month" data-v="-1" aria-label="Previous month" title="Previous month">‹</button><b aria-live="polite">${HP.esc(title)}</b><button class="icon-btn sm" data-act="cal-month" data-v="1" aria-label="Next month" title="Next month">›</button><button class="icon-btn sm word" data-act="cal-today">Today</button></div>
      <div class="cal-dow" aria-hidden="true">${names.map((n) => `<span>${HP.esc(n)}</span>`).join('')}</div><div class="cal-days" role="group" aria-label="${HP.esc(title)}">${cells}</div></div>`;
  }
  /** The calendar opened from the Games widget; marks are optional, so it still opens without a schedule. */
  async function calPanel(run) {
    const games = await favGamesByDay(run).catch(() => new Map());
    return `<div class="cal-pop">${calendarHtml(games)}</div>`;
  }
  /** Run a change, redraw the widgets it affects, and keep keyboard focus on the same control. */
  async function keepFocus(ids, change, to) {
    const a = document.activeElement; const own = a && a.closest && a.closest('[data-w]'); // the same control in the same widget
    const sel = to || (a && a.dataset && a.dataset.act ? `${own ? `[data-w="${own.dataset.w}"] ` : ''}[data-act="${a.dataset.act}"]${a.dataset.v ? `[data-v="${CSS.escape(a.dataset.v)}"]` : ''}` : '');
    const had = !!(a && a !== document.body && document.querySelector('#layout').contains(a));
    change();
    await Promise.all(ids.map((id) => refreshWidget(id)));
    if (had && sel && (!document.activeElement || document.activeElement === document.body)) { const t = document.querySelector(`#layout ${sel.startsWith('[data-w=') ? '' : '[data-w] '}${sel}`); if (t) t.focus(); }
  }

  W.calendar = {
    col: 'side', title: 'Calendar', partialOk: true,
    async body(run) {
      const favs = ctxFavs();
      const games = await favGamesByDay(run).catch((e) => { if (run.savedOnly) throw e; return new Map(); });
      const sel = new Date(ui.date); const list = games.get(HP.ymd(sel)) || [];
      const multi = new Set(list.map((x) => x.lg)).size > 1;
      const day = list.map(({ lg, g }) => {
        const favId = HP.favs.gameFav(lg, g); const me = teamOf(lg, favId) || g.home;
        const home = g.home.id === favId; const opp = home ? g.away : g.home;
        const started = g.state === 'in' || g.state === 'post'; const hide = started && hidesNow(g);
        const right = g.state === 'in' ? HP.liveChip(g.league) : started ? (hide ? '' : `<b>${HP.esc(g.away.score ?? 0)}–${HP.esc(g.home.score ?? 0)}</b><br><small>${HP.esc(g.status)}</small>`) : `<b>${HP.esc(HP.fmtGameTime(g, h24()))}</b>`;
        return `<div class="row up-row" style="--tc:${tc(me)}">${logo(me, 'sm')}<div class="grow"><div class="t1">${HP.esc(me.short || me.name)} ${home || g.neutral ? 'vs' : 'at'} ${rankTag(opp)}${HP.esc(opp.short || opp.name)}${multi ? lgTag(lg) : ''}</div></div><div class="r">${right}</div></div>`;
      }).join('');
      const head = `<div class="row day-head"><b>${HP.esc(HP.fmtDayLabel(sel))}</b><span class="muted" style="margin-left:auto">${HP.esc(sel.toLocaleDateString([], { month: 'long', day: 'numeric' }))}</span></div>`;
      const none = favs.length ? `<div class="empty">None of your teams play this day.</div>` : `<div class="empty">Follow teams to see their game days here.<br><br><button class="btn primary" data-act="open-picker" data-v="teams">Choose teams</button></div>`;
      return calendarHtml(games) + head + (day || none);
    },
  };

  /* --- Games for a day --- */
  /** Leagues folded away in the Games list on this tab. */
  const closedLeagues = () => new Set(String(pref(`games.closed:${view()}`, '')).split(',').filter(Boolean));
  W.games = {
    col: 'main', title: 'Games',
    options: () => `<label class="opt"><span>Days before today</span>${sel('daysBack', S().daysBack, [0, 1, 2, 3, 4, 5, 6].map((n) => [n, n]))}</label>
      <label class="opt"><span>Your teams' games first</span>${sw('favoritesFirst', S().favoritesFirst, "Your teams' games first")}</label>`,
    head() {
      const college = sportsShown('games', ctxLeagues()).some((id) => LG(id).college);
      const opts = [['all', 'All'], ...(college ? [['top25', 'Top 25']] : []), ['favorites', 'Favorites']];
      const eff = gamesFilter();
      const cur = opts.some(([v]) => v === eff) ? eff : 'all';
      return `<div class="seg" role="group" aria-label="Filter games">${opts.map(([v, l]) => `<button data-act="filter" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>
        ${cur === 'favorites' ? `<button class="icon-btn sm" data-act="games-live" aria-pressed="${!!S().gamesLive}" aria-label="Live elsewhere" title="Live elsewhere: also list games that are live now, whoever is playing">${HP.icon('live')}</button>` : ''}
        ${sportChips('games', ctxLeagues())}
        <div class="date-nav"><button class="icon-btn sm word" data-act="date-today">Today</button><button class="icon-btn sm" data-act="gcal-toggle" aria-expanded="${ui.gcalOpen}" aria-label="Pick a date from a calendar" title="Calendar">${HP.icon('calendar')}</button></div>`;
    },
    async body(run) {
      const s = S();
      const today = new Date(); today.setHours(12, 0, 0, 0);
      const sel = new Date(ui.date); sel.setHours(12, 0, 0, 0);
      // Always a week, so it never scrolls. The arrows slide it a week at a time and leave the picked day, and so the
      // games, alone. Picking a day outside it (from the calendar, say) centers it on that day.
      if (ui.stripBack !== s.daysBack) { ui.stripBack = s.daysBack; ui.stripStart = null; } // changed here, by an import or by a reset
      if (!ui.stripStart || ui.stripFor !== HP.ymd(sel)) {
        let start = ui.stripStart || HP.addDays(today, -s.daysBack);
        const at = Math.round((sel - start) / 864e5);
        if (at < 0 || at > 6) start = HP.addDays(sel, -3);
        ui.stripStart = start;
      }
      ui.stripFor = HP.ymd(sel);
      const arrow = (act, label, glyph) => `<button class="day-step" data-act="${act}" aria-label="${label}">${glyph}</button>`;
      const cal = ui.gcalOpen ? await calPanel(run) : '';
      // Built when the widget's HTML is handed back, so an arrow pressed while scores load isn't undone.
      const strip = () => `${cal}<div class="day-strip">${arrow('date-prev', 'Previous week', '‹')}<div class="day-win"><div class="day-list" role="group" aria-label="Pick a day">${dayButtons()}</div></div><span class="sr-only week-say" role="status"></span>${arrow('date-next', 'Next week', '›')}</div>`;

      const lgs = sportsShown('games', ctxLeagues());
      const college = lgs.some((id) => LG(id).college);
      const filter = gamesFilter() === 'top25' && !college ? 'all' : gamesFilter();
      const isHome = view() === 'home';
      const lists = await Promise.all(lgs.map((lg) => LG(lg).scoreboard(sel, run).then((gs) => ({ lg, gs }), (e) => ({ lg, gs: [], err: e }))));
      if (lists.length && lists.every((x) => x.err)) {
        if (run.savedOnly) throw lists[0].err;
        return strip() + errBox(lists[0].err.message || 'network error'); // the arrows stay, so there is a way off this day
      }
      const isFav = (lg, g) => !!HP.favs.gameFav(lg, g);
      /** Whether a game is listed under the current filter. */
      const listed = (lg, g) => {
        const open = bySportOnly().includes(lg); // followed by name: Favorites has no team to narrow it to
        if (filter === 'favorites' && !open) return isFav(lg, g) || (s.gamesLive && g.state === 'in');
        if (filter === 'top25') return isFav(lg, g) || !LG(lg).college || !!(g.home.rank || g.away.rank);
        if (isHome && LG(lg).college) return isFav(lg, g) || !!(g.home.rank || g.away.rank); // keep Home readable
        return true;
      };
      let total = 0;
      const sections = lists.map(({ lg, gs, err }) => {
        const L = LG(lg);
        if (!run.savedOnly && gs.some((g) => g.state === 'in')) ui.liveSeen = true;
        const fav = (g) => isFav(lg, g);
        let list = gs.filter((g) => listed(lg, g));
        if (s.favoritesFirst) list = list.slice().sort((a, b) => fav(b) - fav(a));
        total += list.length;
        if (!list.length && !err) return '';
        const closed = lgs.length > 1 && closedLeagues().has(lg);
        const head = lgs.length > 1 ? `<button type="button" class="row lg-head" data-act="league-fold" data-v="${HP.esc(lg)}" aria-expanded="${!closed}"><b>${HP.esc(L.name)}</b>${isHome && L.college && (filter === 'all' || (filter === 'favorites' && bySportOnly().includes(lg))) ? '<span class="muted">Your teams and Top 25</span>' : ''}<span class="muted" style="margin-left:auto">${list.length}</span><span class="fold" aria-hidden="true">${closed ? '▸' : '▾'}</span></button>` : '';
        if (closed) return head;
        return head + (err ? errBox(err.message || 'network error') : `<div class="g-grid">${list.map(gameRow).join('')}</div>`);
      }).join('');
      const label = `<div class="row" style="background:var(--surface2)"><b>${HP.esc(HP.fmtDayLabel(sel))}</b><span class="muted">${HP.esc(sel.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }))}</span><span class="muted" style="margin-left:auto">${total} game${total === 1 ? '' : 's'}</span></div>`;
      if (!total && !sections) {
        // Point to the next day with games (weekly sports like football often have empty days)
        let next = null;
        if (filter === 'favorites') {
          const byDay = await favGamesByDay(run).catch(() => new Map());
          const after = HP.ymd(sel);
          const hit = [...byDay.entries()].filter(([k, gs]) => k > after && gs.some((x) => lgs.includes(x.lg))).map(([k]) => k).sort()[0];
          if (hit) next = HP.parseYmd(hit);
        }
        // Favorites also lists the sports followed by name, so their scoreboards are looked through too, up to the favorite's day.
        const look = filter === 'favorites' ? lgs.filter((lg) => bySportOnly().includes(lg)) : lgs;
        for (let i = 1; i <= 7 && look.length; i++) {
          const d = HP.addDays(sel, i);
          if (next && HP.ymd(d) >= HP.ymd(next)) break;
          const any = await Promise.all(look.map((lg) => LG(lg).scoreboard(d, run).catch(() => [])));
          if (any.some((gs, n) => gs.some((g) => listed(look[n], g)))) { next = d; break; }
        }
        const hint = next ? `<br><br><button class="pill-btn" data-act="date-pick" data-v="${HP.ymd(next)}">Next games: ${HP.esc(HP.fmtDayLabel(next))} ›</button>` : '';
        return strip() + label + `<div class="empty">${filter === 'favorites' && ctxFavs().length ? (s.gamesLive ? 'None of your teams play this day, and nothing else is live.' : 'None of your teams play this day.') : 'No games scheduled.'}${hint}</div>`;
      }
      return strip() + label + sections;
    },
  };

  /** The seven days on screen in the games widget's strip. */
  function dayButtons() {
    const today = new Date(); today.setHours(12, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = HP.addDays(ui.stripStart, i); const isToday = HP.sameDay(d, today);
      const label = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + (isToday ? ', today' : '');
      return `<button class="day" data-act="date-pick" data-v="${HP.ymd(d)}" aria-pressed="${HP.sameDay(d, ui.date)}"><span aria-hidden="true">${d.toLocaleDateString([], { weekday: 'short' })}<b>${d.getDate()}</b></span><span class="sr-only">${HP.esc(label)}</span>${isToday ? '<span class="dot" aria-hidden="true"></span>' : ''}</button>`;
    }).join('');
  }
  /** Draw the strip's new week, sliding the old one out: left for a later week (`dir` 1), right for an earlier one. */
  function slideWeek(list, dir) {
    const win = list.parentElement;
    win.querySelectorAll('.day-ghost').forEach((g) => g.remove());
    const old = list.cloneNode(true);
    list.innerHTML = dayButtons();
    if (!list.animate || reducedMotion()) return;
    // The leaving week is only a picture: nothing can reach, press or read it.
    old.classList.add('day-ghost'); old.setAttribute('aria-hidden', 'true'); old.setAttribute('inert', '');
    old.removeAttribute('role'); old.removeAttribute('aria-label');
    old.querySelectorAll('button').forEach((b) => { b.removeAttribute('data-act'); b.removeAttribute('data-v'); b.tabIndex = -1; });
    win.classList.add('sliding'); win.appendChild(old);
    const timing = { duration: 220, easing: 'ease-out' };
    list.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], timing);
    old.animate([{ transform: 'none' }, { transform: `translateX(${-dir * 100}%)` }], { ...timing, fill: 'forwards' }).onfinish = () => {
      old.remove();
      if (!win.querySelector('.day-ghost')) win.classList.remove('sliding');
    };
  }

  // A phone has room for a team's short name ("Patriots"), not its whole one.
  const narrow = window.matchMedia('(max-width: 480px)');
  narrow.addEventListener('change', () => refreshWidget('games'));
  function gameRow(g) {
    const lg = g.league;
    const favId = HP.favs.gameFav(lg, g);
    const ft = favId ? teamOf(lg, favId) : null;
    const started = g.state === 'in' || g.state === 'post';
    const hide = (started || g.halted) && hidesNow(g); // a halted game has a score too: its details stay back
    const lost = (me, other) => gameLost(me, other, g, hide);
    const roundNote = HP.roundNote(g.note, hidesNow(g));
    const team = (x, o) => `<div class="tm ${lost(x, o) ? 'lost' : ''}">${logo(x)}<span class="nm">${rankTag(x)}${HP.esc(narrow.matches ? x.short || x.name : x.name)}${HP.favs.isTeam(lg, x.id) ? teamStar(lg, x.id) : ''}<span class="rec">${hidesRec(lg, x.id) ? '' : HP.esc(x.record)}</span></span>${started ? `<span class="sc">${hide ? '<span class="hidden-score">–</span>' : HP.esc(x.score ?? '')}</span>` : ''}</div>`;
    let side;
    if (g.state === 'in') side = `${HP.liveChip(g.league)}<span class="big">${HP.esc(g.status)}</span>${g.situation && !hide ? `<span>${HP.esc(g.situation)}</span>` : ''}`;
    else if (g.state === 'post') side = `<span class="chip">${HP.esc(postStatus(g, hide) + shootText(g, hide))}</span><span class="started"><span class="started-w">Started </span>${HP.esc(HP.fmtGameTime(g, h24()))}</span>`;
    else if (g.state === 'postponed') side = `<span class="chip">${HP.esc(g.status || 'Postponed')}</span>`;
    else side = `<span class="big">${HP.esc(HP.fmtGameTime(g, h24()))}</span><span>${HP.esc(g.broadcasts.slice(0, 2).join(', '))}</span>`;
    const k = gkey(g); const open = ui.expanded.has(k);
    return `<div class="game ${favId ? 'fav' : ''}${open ? ' open' : ''}" style="--tc:${ft ? tc(ft) : 'transparent'}">
      <button class="game-main" data-act="game-toggle" data-id="${HP.esc(k)}" aria-expanded="${open}">
        <div>${roundNote ? `<div class="gm-note">${HP.esc(roundNote)}</div>` : ''}${team(g.away, g.home)}${team(g.home, g.away)}</div>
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
    return `<div class="ls-wrap" tabindex="0" role="group" aria-label="Line score"><table class="st ls"><thead><tr><th><span class="sr-only">Team</span></th>${heads}<th>T</th></tr></thead><tbody>${row(g.away)}${row(g.home)}</tbody></table></div>`;
  }

  function detailStatic(g, hide) {
    const bits = [];
    if (g.venue) bits.push(`<span>📍 ${HP.esc(g.venue)}</span>`);
    if (g.broadcasts.length) bits.push(`<span>📺 ${watchLinks(g.broadcasts, 6, g)}</span>`);
    if (g.odds && g.odds.details) bits.push(`<span>Line: ${HP.esc(g.odds.details)}${g.odds.overUnder ? ' · O/U ' + HP.esc(g.odds.overUnder) : ''}</span>`);
    if (g.note) bits.push(`<span>${HP.esc(HP.roundNote(g.note, hidesNow(g)))}</span>`);
    let html = `<div class="meta-line">${bits.join('')}</div><div class="dt-actions">${navBtn('game', g.league, g.id, 'Full game view ›', 'pill-btn')}${navBtn('team', g.league, g.away.id, HP.esc(g.away.short) + ' ›', 'pill-btn')}${navBtn('team', g.league, g.home.id, HP.esc(g.home.short) + ' ›', 'pill-btn')}</div>`;
    if (hide) html += `<div><button class="pill-btn" data-act="reveal" data-id="${HP.esc(gkey(g))}">Reveal score &amp; details</button></div>`;
    else if (g.state === 'in' || g.state === 'post') html += lineScore(g);
    return html;
  }

  /** What a scoring row says (the team goes in front): a goal by name with this game's count, then assists and ESPN's clip; anything else is ESPN's own line. */
  function goalBody(x) {
    if (!x.scorer) return HP.esc(x.text);
    const sub = [x.kind, x.assists.length ? `Assists: ${x.assists.join(', ')}` : '', x.season ? `No. ${x.season} this season` : ''].filter(Boolean).join(' · ');
    const clip = HP.safeUrl(x.clip);
    return `${HP.esc(x.scorer)}${x.tally ? ` (${HP.esc(x.tally)})` : ''}${sub ? `<small class="goal-sub">${HP.esc(sub)}</small>` : ''}${clip ? `<a class="goal-clip" href="${HP.esc(clip)}" target="_blank" rel="noopener noreferrer" aria-label="${HP.esc(`Watch goal on ESPN ↗: ${x.scorer}${x.tally ? ` (${x.tally})` : ''}`)}">Watch goal on ESPN ↗</a>` : ''}`;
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
    if ((started || g.halted) && hidesNow(g)) { box.textContent = ''; return; }
    let html = '';
    if (g.state === 'pre') {
      const pr = [g.away, g.home].filter((t) => t.goalie);
      if (pr.length) html += `<div><h3>Probable starters</h3>${pr.map((t) => `<div>${HP.esc(t.abbr)}: ${HP.esc(t.goalie.name)}</div>`).join('')}</div>`;
    }
    try {
      // A game that ended lately is still getting clips, so its summary is kept as briefly as a live one.
      const d = await L.gameDetail(gid, g.state === 'in' || (g.state === 'post' && Date.now() - new Date(g.date) < 5 * 3600e3));
      // Synced to a stream, the summary can be ahead of the score above it, so goals past that score wait.
      const synced = !!HP.sync.lag(lg, gid);
      const goals = synced ? d.goals.filter((x) => !(Number(x.away) > Number(g.away.score) || Number(x.home) > Number(g.home.score))) : d.goals;
      if (goals.length) {
        html += `<div><h3>Scoring</h3>${goals.map((x) => { const t = x.teamId && teamOf(lg, x.teamId); return `<div class="goal"><span class="when">${HP.esc(x.period || '')} ${HP.esc(x.clock || '')}</span><span>${t ? `<b>${HP.esc(t.abbr)}</b> ` : ''}${goalBody(x)}</span><span class="scr">${HP.esc(x.away)}–${HP.esc(x.home)}</span></div>`; }).join('')}</div>`;
      }
      const early = synced && g.state !== 'post'; // these tell how it ended, so they wait for the score above to
      if (d.stars.length && !early) html += `<div><h3>Three stars</h3>${d.stars.map((x) => `<div>${HP.esc(x.label)}: <b>${HP.esc(x.name)}</b> ${x.teamId && teamOf(lg, x.teamId) ? '(' + HP.esc(teamOf(lg, x.teamId).abbr) + ')' : ''}</div>`).join('')}</div>`;
      if (d.seriesSummary && !early && !hidesNow(g)) html += `<div class="muted">${HP.esc(d.seriesLabel || 'Season series')}: ${HP.esc(d.seriesSummary)}</div>`;
    } catch (e) { html += `<div class="muted">Game details are not available yet.</div>`; }
    const leaders = [g.away, g.home].filter((t) => t.leaders && t.leaders.length);
    if (leaders.length && started) html += `<div class="leaders">${leaders.map((t) => `<div><h3>${HP.esc(t.abbr)} leaders</h3>${t.leaders.map((l) => `<div>${HP.esc(l.label)}: <b>${HP.esc(l.name)}</b> (${HP.esc(l.value)})</div>`).join('')}</div>`).join('')}</div>`;
    const link = HP.safeUrl(g.link);
    const hl = g.state === 'post' && !hidesNow(g) && HP.safeUrl(g.highlight);
    if (hl || link) html += `<div class="ext-links">${hl ? `<a href="${HP.esc(hl)}" target="_blank" rel="noopener noreferrer">Watch highlights on ESPN ↗</a>` : ''}${link ? `<a href="${HP.esc(link)}" target="_blank" rel="noopener noreferrer">Full game page on ESPN ↗</a>` : ''}</div>`;
    if (document.body.contains(box)) box.innerHTML = html;
  }

  /* --- Team schedule --- */
  const SCHED_PAST = 3, SCHED_NEXT = 6, SCHED_MORE = 30;
  /** Show as many games as the widget has room for. On its natural height (or on a narrow screen) that is the usual three and six.
      Spare room that is too small for another game is shared between the rows by the stylesheet. */
  function fitSchedule(list) {
    const rows = [...list.querySelectorAll(':scope > [data-sched]')];
    const past = rows.filter((r) => r.dataset.sched === 'past'); const next = rows.filter((r) => r.dataset.sched === 'next');
    let np = Math.min(past.length, SCHED_PAST), nn = Math.min(next.length, SCHED_NEXT);
    const sized = list.closest('[data-h]') && sideBySide.matches && rows.length;
    if (sized) {
      list.classList.add('measure'); // rows at their own height
      const one = rows.find((r) => !r.hidden) || rows[0]; one.hidden = false;
      const rowH = one.getBoundingClientRect().height;
      const note = list.querySelector(':scope > .empty'); // "No more games scheduled." needs its room too
      const room = list.clientHeight - parseFloat(getComputedStyle(list).paddingTop) - (note ? note.getBoundingClientRect().height : 0);
      list.classList.remove('measure');
      const n = rowH ? Math.max(1, Math.floor((room + 1) / rowH)) : np + nn;
      // About a third results, the rest games ahead; when either runs out, the other takes the space.
      np = Math.min(past.length, SCHED_PAST, Math.max(1, Math.floor(n / 3)));
      nn = Math.min(next.length, n - np);
      np = Math.min(past.length, n - nn);
    }
    past.forEach((r, i) => { r.hidden = i < past.length - np; });
    next.forEach((r, i) => { r.hidden = i >= nn; });
  }
  const sideBySide = window.matchMedia('(min-width: 981px)'); // where sections have columns
  const schedSize = new ResizeObserver((es) => es.forEach((e) => { if (e.target.isConnected) fitSchedule(e.target); }));
  /** After a redraw: fit the new list now, and again whenever its room changes. */
  function watchSchedule(box) {
    const list = box.querySelector('.sched-list'); if (!list) return;
    if (box._sched) schedSize.unobserve(box._sched);
    box._sched = list; schedSize.observe(list); // each card watches its own list
    fitSchedule(list);
  }
  W.schedule = {
    col: 'side', title: 'Team schedule',
    head() { return ''; },
    async body(run) {
      const favs = ctxFavs();
      if (!favs.length) return `<div class="empty slim">Choose a favorite team to see its schedule.</div>`;
      const keys = favs.map((f) => `${f.lg}:${f.id}`);
      const saved = pref(`${this.id}.team`, '');
      const picked = keys.includes(saved) ? saved : keys[0];
      const copy = this.id === 'schedule' ? '' : this.id.slice(this.id.indexOf('~'));
      const multiLg = new Set(favs.map((f) => f.lg)).size > 1;
      const tabs = favs.length > 8 ? `<div class="st-pick"><label class="sr-only" for="sched-pick${copy}">Team</label><select class="input" id="sched-pick${copy}" data-sched-pick>${favs.map((f) => { const k = `${f.lg}:${f.id}`; return `<option value="${HP.esc(k)}" ${k === picked ? 'selected' : ''}>${HP.esc((multiLg ? LG(f.lg).short + ' ' : '') + teamOf(f.lg, f.id).name)}</option>`; }).join('')}</select></div>` : favs.length > 1 ? `<div class="team-tabs">${favs.map((f) => { const k = `${f.lg}:${f.id}`; const t = teamOf(f.lg, f.id); return `<button class="pill-btn" data-act="sched-team" data-id="${HP.esc(k)}" aria-pressed="${k === picked}">${HP.esc(t.abbr)}${multiLg ? ` <small>${HP.esc(LG(f.lg).short)}</small>` : ''}</button>`; }).join('')}</div>` : '';
      const [lg, tid] = picked.split(':');
      const L = LG(lg); const t = L.teamById(tid);
      const sched = await L.teamSchedule(tid, run);
      const now = Date.now();
      // Three results and six games ahead, unless the widget was given a height: the rest wait, hidden, for fitSchedule to show what fits.
      const done = sched.filter((g) => g.state === 'post').slice(-SCHED_MORE);
      const upcoming = sched.filter((g) => (g.state === 'pre' || g.state === 'in') && new Date(g.date).getTime() > now - 6 * 3600e3).slice(0, SCHED_MORE);
      const row = (g, past, extra) => {
        const home = g.home.id === t.id; const opp = home ? g.away : g.home; const me = home ? g.home : g.away;
        const d = new Date(g.date);
        let r;
        if (g.state === 'post') {
          const res = HP.resultLetter(lg, me.score, opp.score);
          const hide = hidesNow(g);
          // The W/L/T chip sits at the far right, so the chips line up down the list.
          r = hide ? '<span class="chip">Final</span>' : `${HP.esc(me.score)}–${HP.esc(opp.score)}${/OT|SO/.test(g.status) ? ' ' + HP.esc(g.status.replace(/^Final\/?/, '')) : ''} <span class="chip wl ${res === 'W' ? 'win' : res === 'L' ? 'loss' : ''}">${res}</span>`;
        } else if (g.state === 'in') r = HP.liveChip(g.league);
        else r = HP.esc(HP.fmtGameTime(g, h24()));
        return `<div class="row navcard" data-sched="${past ? 'past' : 'next'}"${extra ? ' hidden' : ''} data-nav="game|${HP.esc(lg)}|${HP.esc(g.id)}">${logo(opp, 'sm')}<div class="grow"><div class="t1">${navBtn('game', lg, g.id, `${home || g.neutral ? 'vs' : '@'} ${rankTag(opp)}${HP.esc(opp.name)}`)}</div><div class="t2">${HP.esc(HP.fmtShortDate(d))}</div></div><div class="r">${r}</div></div>`;
      };
      return tabs + `<div class="sched-list">${done.map((g, i) => row(g, true, i < done.length - SCHED_PAST)).join('')}${upcoming.map((g, i) => row(g, false, i >= SCHED_NEXT)).join('') || '<div class="empty">No more games scheduled.</div>'}</div>`;
    },
  };

  /* --- Standings --- */
  function standingsLeague() {
    if (view() !== 'home') return view();
    const m = HP.favs.main();
    if (m && ctxLeagues().includes(m.lg)) return m.lg;
    return ctxLeagues()[0];
  }
  /** Leagues the Standings widget can switch between on My Sports: the ones with favorites, then the tabs shown in the header. */
  const standingsChoices = () => view() !== 'home' ? [] : [...new Set([...ctxLeagues(), ...S().leagues])].filter((id) => LG(id) && !LG(id).special && !LG(id).noStandings);
  /** The first Standings widget keeps its group per league in `standingsGroup`; each copy keeps its own. */
  const groupOf = (id, lg) => (id === 'standings' ? S().standingsGroup[lg] : pref(`${id}.group:${lg}`, undefined));
  function setGroup(id, lg, v) {
    if (id === 'standings') HP.settings.set({ standingsGroup: Object.assign({}, S().standingsGroup, { [lg]: v }) });
    else setPref(`${id}.group:${lg}`, v);
  }
  W.standings = {
    full: true,
    col: 'side', title: 'Standings',
    head() { return ''; },
    async body(run, full) {
      const choices = standingsChoices();
      const picked = pref(`${this.id}.league`, '');
      const own = standingsLeague(); // the main team's league may have no table (college lacrosse), and so not be in the list
      const lg = choices.includes(picked) ? picked : !choices.length || choices.includes(own) ? own : choices[0];
      if (!lg) return `<div class="empty">Choose a league to see standings.</div>`;
      const L = LG(lg);
      const lgSelect = choices.length > 1 ? `<select class="input st-league" name="${HP.esc(this.id)}.league" data-wpref="${HP.esc(this.id)}.league" aria-label="League">${choices.map((x) => `<option value="${HP.esc(x)}" ${x === lg ? 'selected' : ''}>${HP.esc(LG(x).short)}</option>`).join('')}</select>` : '';
      if (S().hideScores && !ui.revealed.has('sec:standings')) return `${lgSelect ? `<div class="st-pick">${lgSelect}</div>` : ''}<div class="empty">Standings are hidden in spoiler-free mode.<br><br><button type="button" class="pill-btn" data-act="reveal" data-id="sec:standings">Show standings</button></div>`;
      if (L.noStandings) return `${lgSelect ? `<div class="st-pick">${lgSelect}</div>` : ''}<div class="empty">ESPN has no ${HP.esc(L.short)} standings.</div>`;
      const st = await L.standings(run);
      if (!st.groups.length) return (lgSelect ? `<div class="st-pick">${lgSelect}</div>` : '') + `<div class="empty">Standings aren't available right now.</div>`;
      // options: each group, each parent (conference), and the whole league (pro only)
      const parents = [...new Set(st.groups.map((g) => g.parent).filter(Boolean))];
      const opts = [];
      st.groups.forEach((g) => opts.push([`g:${g.name}`, g.name]));
      parents.forEach((p) => opts.push([`p:${p}`, p]));
      if (!L.college && st.groups.length > 1) opts.push(['all', `Entire ${L.short}`]);
      if (L.bracket) opts.push(['playoffs', { series: 'Playoff series', ncaa: 'Tournament bracket' }[L.bracket] || 'Playoff bracket']);
      let cur = groupOf(this.id, lg);
      if (!opts.some(([v]) => v === cur)) {
        const fav = HP.favs.teams(lg).map((id) => findRow(st, id)).find(Boolean);
        cur = fav ? `g:${fav.group}` : opts[0][0];
      }
      const lgPick = lgSelect || (view() === 'home' ? `<span class="lg-tag">${HP.esc(L.short)}</span>` : '');
      const groupId = (full ? 'st-group-full' : 'st-group') + (this.id === 'standings' ? '' : this.id.slice(this.id.indexOf('~')));
      const groupPick = `<label class="sr-only" for="${groupId}">Standings group</label>${lgPick}<select class="input" id="${groupId}" data-st-group data-lg="${HP.esc(lg)}">${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${v === cur ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select>`;
      if (cur === 'playoffs') return `<div class="st-pick">${groupPick}</div>` + await bracketHtml(L, st, run, full, this.id);
      let rows;
      if (cur === 'all' || cur.startsWith('p:')) {
        const par = cur.slice(2);
        rows = st.groups.filter((g) => cur === 'all' || g.parent === par).flatMap((g) => g.rows)
          .sort((a, b) => { for (let i = 0; i < a.sort.length; i++) { const d = (b.sort[i] || 0) - (a.sort[i] || 0); if (d) return d; } return 0; });
      } else rows = (st.groups.find((g) => g.name === cur.slice(2)) || st.groups[0]).rows;
      const favs = HP.favs.teams(lg);
      const cols = L.standingCols;
      // Headings and the "Sort by" menu share one choice: "W" is best first, "W:rev" the other way round. Otherwise ESPN's order stays,
      // which already applies the league's tiebreakers. "More" columns are only there in full screen.
      const extra = (L.standingMore || []).map(([l], i) => [l, i]).filter(([, i]) => rows.some((r) => (r.more || [])[i]));
      const moreCols = full ? extra : []; // only shown in full screen, but the card keeps an order picked there
      const teamLabel = (r) => (full ? r.name : L.college ? ((L.teamById(r.teamId) || {}).city || r.abbr) : r.abbr);
      // A team whose scores are hidden keeps its row but not its numbers, until "Show standings". It sorts last, so its place gives nothing away.
      const masked = (r) => HP.hidesTeam(lg, r.teamId) && !ui.revealed.has('sec:standings');
      const LOW = ['L', 'OTL', 'GB', 'GA', 'PA', 'RA', 'OPP'];
      const num = (l, text, raw) => (l === 'STRK' || HP.tables.record(l) || raw === undefined || !Number.isFinite(raw) ? HP.tables.value(text || '', l) : raw);
      const columns = [['Team', teamLabel]] // by the name the row shows
        .concat(cols.map(([l], i) => [l, (r) => num(l, r.cells[i], (r.vals || [])[i])]), extra.map(([l, i]) => [l, (r) => num(l, (r.more || [])[i])]));
      const sortable = columns.filter(([l, of]) => l === 'Team' || rows.some((r) => Number.isFinite(of(r))));
      const sortKey = `${this.id}.sort:${lg}`;
      const [want, rev] = String(pref(sortKey, '')).split(':');
      const col = sortable.find(([l]) => l === want);
      let asc = false;
      if (col) {
        const [lbl, of] = col; asc = (lbl === 'Team' || LOW.includes(lbl)) !== (rev === 'rev'); const dir = asc ? 1 : -1;
        const val = (r) => (lbl === 'Team' ? String(of(r)) : masked(r) ? NaN : of(r));
        const has = (v) => lbl === 'Team' || Number.isFinite(v);
        const cmp = (x, y) => (has(x) !== has(y) ? (has(x) ? -1 : 1) : !has(x) ? 0 : (lbl === 'Team' ? x.localeCompare(y) : x - y) * dir); // teams without a number go last
        rows = rows.map((r, i) => [r, i]).sort((a, b) => cmp(val(a[0]), val(b[0])) || a[1] - b[1]).map((x) => x[0]);
      }
      // ESPN lists teams in no reliable order and only marks soccer teams with a playoff note. Its playoff seed already applies every tiebreaker, so
      // order a group or conference by it and, for leagues with a fixed number of spots (NFL, NBA, MLB, NHL), draw the playoff line from it.
      const seeded = !L.college && (cur.startsWith('g:') || (cur.startsWith('p:') && !!L.playoffSpots)) && rows.length > 0 && rows.every((r) => Number.isFinite(r.seed));
      if (seeded && !col) rows = rows.map((r, i) => [r, i]).sort((a, b) => a[0].seed - b[0].seed || a[1] - b[1]).map((x) => x[0]);
      const spots = seeded ? L.playoffSpots : 0;
      const PO = { text: `In a playoff spot (top ${spots} in the conference or league)`, color: '' };
      const noteOf = (r) => (spots ? (r.seed <= spots ? PO : null) : r.note);
      const sorter = sortable.length > 1 ? sortPick(sortKey, col ? col[0] : '', sortable.map(([l]) => [l, l])) : '';
      const th = (l) => (sortable.length > 1 && sortable.some(([x]) => x === l)
        ? `<th aria-sort="${col && col[0] === l ? (asc ? 'ascending' : 'descending') : 'none'}"><button type="button" class="dt-sort st-col" data-act="st-sort" data-k="${HP.esc(sortKey)}" data-v="${HP.esc(l)}">${HP.esc(l)}</button></th>`
        : `<th>${HP.esc(l)}</th>`);
      const select = `<div class="st-pick">${groupPick}${sorter}</div>`;
      const single = (cur.startsWith('g:') || (spots && cur.startsWith('p:'))) && !col; // a merged view re-sorts teams across groups, unless the seeds order them
      // Teams in a playoff spot carry ESPN's note: a colored dot with the note as its tooltip, and a dashed line below the last of them.
      // Full screen has room for the whole team name and the extra columns (home, away, last ten and so on) the feed also carries, minus any it has no numbers for.
      const isAdv = (n) => !!n && !/eliminat|relegat/i.test(n.text);
      const anyMasked = rows.some(masked);
      const shown = (r, v) => (masked(r) ? '–' : v);
      const tr = (r, i) => {
        const t = L.teamById(r.teamId) || { abbr: r.abbr, color: '#667085' };
        const cut = single && i > 0 && isAdv(noteOf(rows[i - 1])) && !isAdv(noteOf(r)); // only in one group's own order: merged views re-sort teams across groups
        const note = noteOf(r);
        const dot = note && !masked(r) ? `<i class="po" ${note.color ? `style="--po:${HP.esc(note.color)}" ` : ''}title="${HP.esc(note.text)}" aria-label="${HP.esc(note.text)}" role="img"></i>` : '';
        const cm = !masked(r) && r.clinch;
        const mark = cm ? `<abbr class="clinch${cm.out ? ' out' : ''}" title="${HP.esc(cm.text)}">${HP.esc(cm.mark)}</abbr>` : '';
        return `<tr class="${favs.includes(r.teamId) ? 'fav' : ''}${cut ? ' cut' : ''}"><td class="team">${st.unplaced ? '' : `<span class="rk">${i + 1}</span>`}<span class="st-logo" data-nav="team|${HP.esc(lg)}|${HP.esc(r.teamId)}">${logo(t, 'sm')}</span><span title="${HP.esc(r.name)}">${navBtn('team', lg, r.teamId, HP.esc(teamLabel(r)))}</span>${dot}${mark}</td>${r.cells.map((c, j) => `<td class="${['PTS', 'PCT', 'P%', 'Overall'].includes(cols[j][0]) ? 'pts' : ''}">${HP.esc(shown(r, c))}</td>`).join('')}${moreCols.map(([, i]) => `<td>${HP.esc(shown(r, (r.more || [])[i] || ''))}</td>`).join('')}</tr>`;
      };
      const notes = [...new Map(rows.filter((r) => noteOf(r) && !masked(r)).map((r) => [noteOf(r).text, noteOf(r)])).values()];
      const clinches = [...new Map(rows.filter((r) => r.clinch && !masked(r)).map((r) => [r.clinch.mark, r.clinch])).values()];
      const keys = notes.map((n) => `<span><i class="po" ${n.color ? `style="--po:${HP.esc(n.color)}"` : ''}></i>${HP.esc(n.text)}</span>`)
        .concat(clinches.map((c) => `<span><b class="clinch${c.out ? ' out' : ''}">${HP.esc(c.mark)}</b>${HP.esc(c.text)}</span>`));
      const legend = keys.length ? `<div class="st-legend">${keys.join('')}</div>` : '';
      const math = cur.startsWith('p:') && !col && !anyMasked ? playoffMathNote(L, rows, favs) : '';
      const unhide = anyMasked ? '<p class="note" style="padding:0 var(--pad)">Numbers are hidden for teams you set to spoiler-free. <button type="button" class="pill-btn" data-act="reveal" data-id="sec:standings">Show standings</button></p>' : '';
      return select + `<div class="st-wrap" tabindex="0" role="group" aria-label="${HP.esc(LG(lg).short)} standings"><table class="st"><thead><tr>${['Team', ...cols.map(([l]) => l), ...moreCols.map(([l]) => l)].map(th).join('')}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>${HP.tables.standingsKey(`${this.id}:${lg}`, L.sport, [...cols.map(([l]) => l), ...moreCols.map(([l]) => l)], legend)}${unhide}${math}`;
    },
  };
  /** One team's row in a bracket or series: seed, logo, name, and its score (or series wins). */
  function bracketSide(L, full, college, t, seed, score, lost) {
    const real = Number(t.id) > 0;
    const team = L.teamById(t.id) || { abbr: t.abbr, color: '#667085', logo: t.logo };
    const name = real ? navBtn('team', L.id, t.id, HP.esc(full ? t.name || team.name : (college && team.city) || team.abbr || t.abbr)) : 'TBD';
    return `<div class="br-team${lost ? ' lost' : ''}${real && HP.favs.isTeam(L.id, t.id) ? ' fav' : ''}"><span class="rk">${Number.isFinite(seed) ? HP.esc(seed) : ''}</span>${real ? logo(team, 'sm') : ''}<span class="nm">${name}</span><b>${score}</b></div>`;
  }
  const bracketRound = (name, body) => `<section class="br-round"><h3>${HP.esc(name)}</h3>${body}</section>`;
  /** Playoff series by round (NBA, NHL, MLB, WNBA, MLS): each side's wins, who leads, and the game on now or next. */
  function seriesHtml(L, st, series, run, full) {
    if (!series.length) return `<div class="empty">The playoff series appear here once the postseason starts.</div>`;
    // Only leagues seeded by conference: ESPN's WNBA playoffs are seeded across the league, unlike its tables.
    const seeds = new Map(['nba', 'nhl', 'mlb'].includes(L.id) ? st.groups.flatMap((g) => g.rows.map((r) => [r.teamId, r.seed])) : []);
    const real = (t) => Number(t.id) > 0;
    if (!run.savedOnly && series.some((s) => s.games.some((g) => g.state === 'in'))) ui.liveSeen = true;
    const masked = new Set(); // teams whose place in a later round would give an earlier result away
    const day = (g) => new Date(g.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', ...(g.tbd ? { timeZone: 'America/New_York' } : {}) });
    const card = (s) => {
      const first = s.games[0];
      const seedOf = (t) => (Number.isFinite(seeds.get(t.id)) ? seeds.get(t.id) : 99);
      // A masked team always goes second: its place by seed would tell which team came through.
      const pair = [first.home, first.away].sort((a, b) => masked.has(a.id) - masked.has(b.id) || seedOf(a) - seedOf(b));
      const played = s.games.filter((g) => g.state === 'post');
      const wins = (t) => played.filter((g) => [g.home, g.away].some((x) => x.id === t.id && x.winner)).length;
      const need = Math.floor(s.total / 2) + 1;
      const covered = pair.some((t) => masked.has(t.id));
      const hide = covered || s.games.some((g) => (g.state === 'in' || g.state === 'post') && hidesNow(g));
      const won = hide ? null : pair.find((t) => wins(t) >= need);
      const live = s.games.find((g) => g.state === 'in');
      const next = !won && s.games.find((g) => g.state === 'pre');
      // A one-game round shows its score; a longer one shows games won.
      const score = (t) => {
        const g = s.total === 1 && (live || played[played.length - 1]);
        if (s.total === 1 && !g) return '';
        if (hide) return played.length || live ? '<span class="hidden-score">–</span>' : '';
        if (!g) return String(wins(t));
        const me = [g.home, g.away].find((x) => x.id === t.id);
        const pens = g.home.shootoutScore != null && g.away.shootoutScore != null ? ` (${me.shootoutScore})` : '';
        return HP.esc(`${me.score ?? ''}${pens}`);
      };
      const rows = pair.map((t) => bracketSide(L, full, false, masked.has(t.id) ? { id: '-1' } : t, masked.has(t.id) ? undefined : seeds.get(t.id), masked.has(t.id) ? '' : score(t), !!won && won !== t)).join('');
      let summary = '';
      if (!hide && s.total > 1 && played.length) {
        const [a, b] = pair, wa = wins(a), wb = wins(b), lead = wa >= wb ? a : b;
        summary = wa === wb ? `Tied ${wa}–${wb}` : `${lead.abbr} ${won ? 'wins' : 'leads'} ${Math.max(wa, wb)}–${Math.min(wa, wb)}`;
      } else if (played.length && !live && !next && (hide || !s.label)) summary = 'Final';
      // HTML already: liveWord is markup, which HP.unlive later rewrites in a saved copy.
      const now = live ? `${HP.liveWord(live.league)}${hide ? '' : ` · ${HP.esc(live.status)}`}`
        : next ? HP.esc(`${summary ? 'Next ' : ''}${day(next)}${next.tbd ? '' : ` · ${HP.fmtGameTime(next, h24())}`}`) : '';
      const label = [...[s.conf, s.label, summary].map((x) => HP.esc(x)), now].filter(Boolean).join(' · ') || HP.esc(day(first));
      const open = live || next || played[played.length - 1] || first;
      const canOpen = !covered && real(open.home) && real(open.away);
      return { hide, html: `<div class="br-game">${rows}<p class="br-when">${canOpen ? navBtn('game', L.id, open.id, `${label} ›`) : label}</p></div>` };
    };
    const names = [...new Set(series.map((s) => s.round))]; // the series come oldest first, and so do their rounds
    // Where a card sits in its round: by its best seed, leaving out masked teams.
    const order = (s) => `${s.conf} ${String(Math.min(99, ...[s.games[0].home, s.games[0].away].filter((t) => !masked.has(t.id)).map((t) => seeds.get(t.id) || 99))).padStart(2, '0')}`;
    const drawn = names.map((name) => {
      const inRound = series.filter((s) => s.round === name);
      // Built oldest first, masking as it goes: a Play-In game can follow from another in the same round.
      const cards = inRound.map((s) => {
        const at = order(s), c = card(s);
        if (c.hide) [s.games[0].home, s.games[0].away].forEach((t) => { if (real(t)) masked.add(t.id); });
        return { at, html: c.html };
      });
      return bracketRound(name, cards.sort((a, b) => a.at.localeCompare(b.at)).map((c) => c.html).join(''));
    }).join('');
    return `<div class="bracket">${drawn}</div>`;
  }
  // The order a region's games sit in a bracket, by seed: 1 v 16, 8 v 9, 5 v 12, 4 v 13, 6 v 11, 3 v 14, 7 v 10, 2 v 15.
  const SEED_ORDER = [1, 16, 8, 9, 5, 12, 4, 13, 6, 11, 3, 14, 7, 10, 2, 15];
  const bracketSlot = (g) => Math.min(99, ...[g.home, g.away].map((t) => SEED_ORDER.indexOf(Number(t.rank))).filter((i) => i >= 0).map((i) => Math.floor(i / 2)));
  /** The part of the NCAA tournament a game is in: its region, or the Final Four weekend. */
  const ncaaPart = (g, round) => g.region || (/Final Four|Championship/.test(round) ? 'Final Four' : round);

  /** The playoff bracket: the real games once the field is set, and before that the first round as ESPN's current seeds would make it. */
  async function bracketHtml(L, st, run, full, widgetId) {
    const now = new Date();
    const season = st.season || now.getFullYear() - (now.getMonth() < 2 ? 1 : 0); // a season runs into February
    let rounds;
    try { rounds = await L.playoffs(season, run); } catch (e) {
      if (run.savedOnly) throw e;
      return `<div class="empty">The playoff bracket isn't available right now.</div>`;
    }
    if (L.bracket === 'series') return seriesHtml(L, st, rounds, run, full);
    const rows = st.groups.flatMap((g) => g.rows.map((r) => ({ ...r, conf: g.parent || g.name })));
    const ncaa = L.bracket === 'ncaa';
    // The college field is seeded by its own committee, not the conference tables: each game carries the number beside the team.
    const cfp = L.bracket === 'cfp';
    const ranked = cfp || ncaa;
    const seeds = new Map(ranked ? [] : rows.map((r) => [r.teamId, r.seed]));
    if (ranked) rounds.forEach((r) => r.games.forEach((g) => [g.home, g.away].forEach((t) => { if (t.rank && !seeds.has(t.id)) seeds.set(t.id, Number(t.rank)); })));
    const real = (t) => Number(t.id) > 0;
    const set = rounds.some((r) => r.games.some((g) => real(g.home) || real(g.away)));
    if (!run.savedOnly && rounds.some((r) => r.games.some((g) => g.state === 'in'))) ui.liveSeen = true;
    const side = (t, seed, score, lost) => bracketSide(L, full, ranked, t, seed, score, lost);
    const round = bracketRound;
    if (!set && ncaa) return `<div class="empty">The bracket appears once the field is announced on Selection Sunday, in mid-March.</div>`;
    if (!set && cfp) return `<div class="empty">The playoff bracket appears once the 12-team field is announced in early December.</div>`;
    if (!set) {
      if (!rows.some((r) => r.rec.w + r.rec.l > 0)) return `<div class="empty">The bracket appears once the season is under way.</div>`;
      // Seeds are the standings in another shape, so a spoiler-free team holds the whole projection back.
      if (rows.some((r) => HP.hidesTeam(L.id, r.teamId)) && !ui.revealed.has('sec:standings')) return `<div class="empty">The projected bracket is hidden while a team in it is spoiler-free.<br><br><button type="button" class="pill-btn" data-act="reveal" data-id="sec:standings">Show standings</button></div>`;
      const confs = [...new Set(rows.map((r) => r.conf))].map((conf) => {
        const at = (n) => rows.find((r) => r.conf === conf && r.seed === n);
        const team = (n) => { const r = at(n); return r ? side({ id: r.teamId, abbr: r.abbr, name: r.name }, n, '', false) : ''; };
        return round(conf, [[2, 7], [3, 6], [4, 5]].map(([high, low]) => `<div class="br-game">${team(low)}${team(high)}</div>`).join('') + `<div class="br-game">${team(1)}<p class="br-when">First-round bye</p></div>`);
      }).join('');
      return `<p class="note br-note">If the season ended today, going by ESPN's current seeds. Matchups can change until the regular season ends.</p><div class="bracket">${confs}</div>`;
    }
    const unseen = (g) => (g.state === 'in' || g.state === 'post') && hidesNow(g);
    const masked = new Set(); // teams whose place in a later round would give an earlier result away
    const game = (g) => {
      const started = g.state === 'in' || g.state === 'post';
      const hide = unseen(g);
      const team = (t, other) => side(masked.has(t.id) ? { id: '-1' } : t, masked.has(t.id) ? NaN : seeds.get(t.id), !started ? '' : hide ? '<span class="hidden-score">–</span>' : HP.esc(t.score ?? ''), gameLost(t, other, g, hide));
      // With no time set, the date is ESPN's Eastern day.
      const when = g.state === 'in' ? ` · ${g.status}` : g.state === 'post' ? postStatus(g, hide) : g.state === 'postponed' ? g.status || 'Postponed'
        : new Date(g.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', ...(g.tbd ? { timeZone: 'America/New_York' } : {}) }) + (g.tbd || !real(g.home) ? '' : ` · ${HP.fmtGameTime(g, h24())}`);
      // The conference of an NFL game, or the bowl a college one is played as.
      const conf = g.note.split(' ')[0];
      const bowl = cfp ? (/ at (?:the )?(.+?)(?: Presented by .*)?$/i.exec(g.note) || [])[1] : conf === 'AFC' || conf === 'NFC' ? conf : '';
      const label = `${bowl ? `${HP.esc(bowl)} · ` : ''}${g.state === 'in' ? HP.liveWord(g.league) : ''}${HP.esc(when)}`;
      const open = real(g.home) && real(g.away) && !masked.has(g.home.id) && !masked.has(g.away.id);
      return `<div class="br-game">${team(g.away, g.home)}${team(g.home, g.away)}<p class="br-when">${open ? navBtn('game', L.id, g.id, `${label} ›`) : label}</p></div>`;
    };
    // 63 games and more don't fit one card: the NCAA tournament is shown a region at a time.
    let part = '', pick = '';
    if (ncaa) {
      const all = rounds.flatMap((r) => r.games.map((g) => ({ g, part: ncaaPart(g, r.name) })));
      const regions = [...new Set(all.map((x) => x.part).filter((p) => p !== 'Final Four'))].sort();
      const parts = regions.concat(all.some((x) => x.part === 'Final Four') ? ['Final Four'] : []);
      const key = `${widgetId}.region:${L.id}`;
      // Saved choice, else where your team started, else the Final Four once it has teams.
      const mine = all.find(({ g }) => [g.home, g.away].some((t) => HP.favs.isTeam(L.id, t.id)));
      const late = all.some((x) => x.part === 'Final Four' && (real(x.g.home) || real(x.g.away)));
      part = parts.includes(pref(key)) ? pref(key) : mine ? mine.part : late ? 'Final Four' : parts[0];
      pick = `<div class="st-pick"><select class="input" name="${HP.esc(key)}" data-wpref="${HP.esc(key)}" aria-label="Region">${parts.map((p) => `<option value="${HP.esc(p)}" ${p === part ? 'selected' : ''}>${HP.esc(p)}</option>`).join('')}</select></div>`;
    }
    const drawn = rounds.filter((r) => r.games.length).map((r) => {
      const shown = ncaa ? r.games.filter((g) => ncaaPart(g, r.name) === part).sort((a, b) => bracketSlot(a) - bracketSlot(b)) : r.games;
      const body = shown.map(game).join('');
      r.games.filter(unseen).forEach((g) => { masked.add(g.home.id); masked.add(g.away.id); }); // every region's, for the Final Four
      return shown.length ? round(r.name, body) : '';
    }).join('');
    return `${pick}<div class="bracket">${drawn}</div>`;
  }
  /** "Magic number" lines under a conference table (see HP.playoffMath): your teams in it, or else the teams on the playoff line. */
  function playoffMathNote(L, rows, favs) {
    if (!L.seasonGames || !L.playoffSpots) return '';
    const m = HP.playoffMath(rows, L.seasonGames, L.sport === 'hockey' ? 'points' : 'wins', L.playoffSpots);
    if (!m) return '';
    const ab = (id) => (rows.find((r) => r.teamId === id) || {}).abbr || '';
    const mine = rows.filter((r) => favs.includes(r.teamId));
    const inn = rows.filter((r) => !m.get(r.teamId).out);
    const pick = mine.length ? mine : [inn[inn.length - 1], rows.find((r) => m.get(r.teamId).out)].filter(Boolean);
    const bits = pick.map((r) => {
      const x = m.get(r.teamId);
      if (x.out) return x.eliminated ? `${HP.esc(r.abbr)}: eliminated` : `${HP.esc(r.abbr)}: still alive`;
      const mg = Math.ceil(x.magic);
      return mg <= 0 ? `${HP.esc(r.abbr)}: clinched a playoff spot` : `${HP.esc(r.abbr)}: magic number ${mg} (any mix of ${HP.esc(r.abbr)} ${L.sport === 'hockey' ? 'points' : 'wins'} and ${HP.esc(ab(x.rival))} ${L.sport === 'hockey' ? 'points dropped' : 'losses'})`;
    });
    return bits.length ? `<p class="note st-math" style="padding:0 var(--pad)"><b>Playoff math</b> for the top ${L.playoffSpots} by record, against the best team that is out. A guide: it ignores tiebreakers, divisions and other rivals.<br>${bits.join('<br>')}</p>` : '';
  }

  /* --- Favorite players --- */
  const LABEL = { WINS: 'W' };
  /** Players are filtered by league or by the team they play for (favorite teams first, then any other team that has a followed player). */
  function playerFilterOptions(list = ctxLeagues().flatMap((lg) => HP.favs.players(lg).map((p) => ({ lg, p })))) {
    if (list.length < 4) return [];
    const lgs = [...new Set(list.map((x) => x.lg))]; const multi = lgs.length > 1;
    const teams = new Map(); list.forEach(({ lg, p }) => { const t = teamOf(lg, p.teamId); teams.set(`t:${lg}:${p.teamId}`, (multi ? LG(lg).short + ' ' : '') + (t ? t.name : 'Other teams')); });
    return [['all', 'All my players'], ...(multi ? lgs.map((l) => [`l:${l}`, `${LG(l).short} players`]) : []), ...teams];
  }
  /* A followed player's game today: what their team is doing and, once it starts, their own numbers from the box score. */
  /** Box score stats to show, by sport and ESPN's group name: [ESPN's label, ours]. '' is any other group. */
  const TODAY_STATS = {
    hockey: { goalies: [['SV'], ['SA'], ['GA'], ['SV%']], '': [['G'], ['A'], ['S', 'SOG'], ['TOI']] },
    basketball: { '': [['PTS'], ['REB'], ['AST'], ['MIN']] },
    baseball: { batting: [['H-AB'], ['HR'], ['RBI'], ['R'], ['BB']], pitching: [['IP'], ['H'], ['ER'], ['BB'], ['K']] },
    football: {
      passing: [['C/ATT'], ['YDS'], ['TD'], ['INT']], rushing: [['CAR'], ['YDS'], ['TD']], receiving: [['REC'], ['YDS'], ['TD']],
      defensive: [['TOT'], ['SACKS']], interceptions: [['INT'], ['YDS']], kicking: [['FG'], ['XP'], ['PTS']], punting: [['NO'], ['AVG']],
      kickReturns: [['NO'], ['YDS']], puntReturns: [['NO'], ['YDS']],
    },
  };
  const GROUP_NAME = { passing: 'Passing', rushing: 'Rushing', receiving: 'Receiving', defensive: 'Defense', interceptions: 'Interceptions', kicking: 'Kicking', punting: 'Punting', kickReturns: 'Kick returns', puntReturns: 'Punt returns' };
  /** The player's numbers in a game's feed, as text ('' when it has none for them yet). */
  function todayStats(sport, d, p) {
    const id = String(p.id); const bits = [];
    if (sport === 'soccer') { // ESPN's soccer numbers come with the lineups, not a box score
      const all = (d.lineups || []).flatMap((t) => [...t.starters, ...t.bench]);
      const x = all.find((a) => a.id === id);
      if (!x || !Object.keys(x.stats).length) return '';
      if (!x.starter && !x.in) return 'On the bench';
      const want = p.pos === 'G' ? [['SV'], ['GA']] : [['G'], ['A'], ['SHOT', 'Shots'], ['SOG', 'On target']];
      return want.filter(([k]) => x.stats[k] !== undefined).map(([k, as]) => `${as || k} ${x.stats[k]}`).join(' · ');
    }
    const groups = TODAY_STATS[sport] || {};
    (d.box || []).forEach((t) => t.groups.forEach((g) => {
      const row = g.rows.find((r) => r.id === id); const want = Object.prototype.hasOwnProperty.call(groups, g.name) ? groups[g.name] : groups[''];
      if (!row || !want) return;
      const got = want.map(([k, as]) => { const v = row.stats[g.labels.indexOf(k)]; return v === undefined ? '' : `${as || k} ${v}`; }).filter(Boolean);
      if (got.length) bits.push((sport === 'football' ? `${GROUP_NAME[g.name] || g.name}: ` : '') + got.join(' · '));
    }));
    return bits.join(' · ');
  }
  /** Today's games in each league, with last night's that are still going. A league that doesn't answer has none. */
  async function gamesToday(lgs, run) {
    const now = new Date();
    const lists = await Promise.all(lgs.map((lg) => Promise.all([
      LG(lg).scoreboard(now, run).catch(() => []), LG(lg).scoreboard(HP.addDays(now, -1), run).catch(() => []),
    ]).then(([today, late]) => [lg, [...today, ...late.filter((g) => g.state === 'in')]])));
    return new Map(lists);
  }
  /** The team's game to show: the one being played, else the next to start, else the one that finished. */
  function teamGame(list, teamId) {
    const mine = (list || []).filter((g) => g.home.id === String(teamId) || g.away.id === String(teamId));
    return mine.find((g) => g.state === 'in') || mine.find((g) => g.state === 'pre') || mine.filter((g) => g.state === 'post').pop() || null;
  }
  /** The line under a player for today's game. `d` is the game's feed, or null before it starts or when it didn't load. */
  function todayLine(lg, p, g, d) {
    const L = LG(lg); const home = g.home.id === String(p.teamId);
    const me = home ? g.home : g.away; const other = home ? g.away : g.home;
    const vs = `${home || HP.vsAt(g) !== 'at' ? 'vs' : '@'} ${HP.esc(other.abbr)}`;
    const when = new Date(g.date).getHours() < 17 ? 'Today' : 'Tonight';
    const open = (inner) => navBtn('game', lg, g.id, inner, 'dt-lnk');
    const line = (head, stats) => `<div class="sub p-today"><div>${head}</div>${stats ? `<div class="p-nums">${stats}</div>` : ''}</div>`;
    if (g.state === 'pre') return line(`${when} ${open(vs)} · ${HP.esc(HP.fmtGameTime(g, h24()))}`, '');
    if (hidesNow(g)) {
      return line(`${g.state === 'in' ? `${HP.liveChip(g.league)} ` : `${when} `}${open(vs)} · ${S().hideScores ? 'Hidden in spoiler-free mode' : 'Hidden for this team'} <button type="button" class="pill-btn" data-act="reveal" data-id="${HP.esc(gkey(g))}">Show</button>`, '');
    }
    const score = `${HP.esc(me.score ?? 0)}–${HP.esc(other.score ?? 0)}`;
    const won = me.winner ? 'W ' : other.winner ? 'L ' : '';
    const head = g.state === 'in' ? `${HP.liveChip(g.league)} ${open(`${score} ${vs}`)} · ${HP.esc(g.status)}` : `${HP.esc(postStatus(g, false))} · ${open(`${won}${score} ${vs}`)}`;
    // No numbers is not proof of anything (the feed may have none, or the player may have moved teams), so a final just shows none.
    const stats = d ? todayStats(L.sport, d, p) : '';
    const feeding = !!d && (L.sport === 'soccer' ? d.lineups : d.box).length > 0;
    return line(head, HP.esc(stats || (g.state === 'in' && feeding ? 'No stats yet' : '')));
  }
  /** How far along a game is: a game's feed saved while it was on must not take a final back. */
  const progressOf = (g) => ({ pre: 0, in: 1 }[g.state] ?? 2);
  /** A game's feed for My players, or null when none is as far along as the scoreboard. */
  async function todayFeed(lg, g, run) {
    const ask = (live) => LG(lg).gameFull(g.id, live, run).catch(() => null);
    let d = await ask(g.state === 'in');
    if (d && g.state === 'post' && progressOf(d.game) < 2) d = await ask(true); // saved during the game: ask again
    return d && progressOf(d.game) >= progressOf(g) ? d : null;
  }

  /** When each followed player's team was last asked about. */
  const tradeAsked = new Map();
  /** Looks for followed players who have changed teams, at most hourly each, and redraws My players if any have.
      Nothing waits for it: the widget draws with the saved teams meanwhile. */
  async function checkTrades(list) {
    const now = Date.now();
    const due = list.filter(({ lg, p }) => !(now - tradeAsked.get(`${lg}:${p.id}`) < 60 * 60 * 1000));
    due.forEach(({ lg, p }) => tradeAsked.set(`${lg}:${p.id}`, now));
    const moved = await HP.pool(due, 2, async ({ lg, p }) => HP.favs.movePlayer(lg, p.id, await LG(lg).playerTeam(p.id).catch(() => null)));
    if (moved.some(Boolean)) refreshType('players');
  }

  W.players = {
    full: true,
    col: 'side', title: 'My players',
    head() { const o = playerFilterOptions(); return favFilterSelect(this.id, o, favFilterValue(this.id, o)) + `<button class="icon-btn sm" data-act="open-picker" data-v="players" aria-label="Edit" title="Edit your players">${HP.icon('edit')}</button>`; },
    async body(run) {
      const lgs = ctxLeagues();
      const allPs = lgs.flatMap((lg) => HP.favs.players(lg).map((p) => ({ lg, p })));
      const fo = playerFilterOptions(allPs); const fv = favFilterValue(this.id, fo);
      const ps = fv === 'all' ? allPs : fv.startsWith('l:') ? allPs.filter((x) => x.lg === fv.slice(2)) : allPs.filter((x) => `t:${x.lg}:${x.p.teamId}` === fv);
      if (!allPs.length && lgs.length && lgs.every((lg) => LG(lg).noPlayers)) return '<div class="empty">ESPN has no player stats for this sport.</div>';
      if (!allPs.length) return `<div class="empty">Follow players to see their season stats here.<br><br><button class="btn primary" data-act="open-picker" data-v="players">Choose players</button></div>`;
      const today = await gamesToday([...new Set(ps.map((x) => x.lg))], run);
      const feeds = new Map(); // one request a game, however many of its players are followed
      const feed = (lg, g) => {
        const k = `${lg}:${g.id}`;
        if (!feeds.has(k)) feeds.set(k, todayFeed(lg, g, run));
        return feeds.get(k);
      };
      if (!run.savedOnly) checkTrades(allPs); // every player, so one traded to the team being filtered on turns up
      const out = await HP.pool(ps, 4, async ({ lg, p }) => {
        let g = teamGame(today.get(lg), p.teamId);
        const [d, full] = await Promise.all([LG(lg).player(p.id, run).catch(() => null), g && g.state !== 'pre' && !hidesNow(g) ? feed(lg, g) : null]);
        if (full && full.game.state !== 'pre') g = full.game; // the score and the numbers from the same answer
        if (!run.savedOnly && g && g.state === 'in') ui.liveSeen = true;
        return { lg, p, d, g, full };
      });
      const multi = new Set(ps.map((x) => x.lg)).size > 1;
      const how = ['name', 'team'].includes(pref(`${this.id}.sort`, '')) ? pref(`${this.id}.sort`, '') : '';
      let list = out.filter(Boolean);
      if (how) {
        const key = ({ lg, p }) => (how === 'name' ? p.name : ((teamOf(lg, p.teamId) || {}).abbr || '') + ' ' + p.name).toLowerCase();
        list = list.map((x, i) => [x, i]).sort((a, b) => key(a[0]).localeCompare(key(b[0])) || a[1] - b[1]).map((x) => x[0]);
      }
      const sorter = allPs.length > 1 ? `<div class="st-pick">${sortPick(`${this.id}.sort`, how, [['name', 'Name'], ['team', 'Team']])}</div>` : '';
      const short = (l) => (l === 'TOI/G' ? 'TOI' : LABEL[l] || l);
      const key = HP.tables.legend(this.id, list.flatMap(({ d }) => [...((d && d.stats) || []), ...((d && d.games && d.games[0] && d.games[0].stats) || [])]).map((x) => [short(x.label), x.title]));
      return sorter + list.map(({ lg, p, d, g, full }) => {
        const L = LG(lg); const t = L.teamById(p.teamId) || { abbr: '', color: '#667085' };
        let stats;
        if (d && d.stats.length) {
          let pick = L.statPrefs(p.pos).map((l) => d.stats.find((x) => x.label === l)).filter(Boolean);
          if (pick.length < 3) pick = d.stats.slice(0, 5);
          stats = `<div class="stats">${pick.map((x) => `<div class="stat"><b>${HP.esc(x.value)}</b><span>${HP.esc(LABEL[x.label] || x.label)}</span></div>`).join('')}</div>`;
        } else stats = `<div class="sub">Stats not available</div>`;
        const lg0 = d && d.games && d.games[0];
        if (g && ['pre', 'in', 'post'].includes(g.state)) stats += todayLine(lg, p, g, full);
        // Today's line stands in for it, except after a final whose numbers it couldn't show.
        const covered = g && lg0 && lg0.id === g.id && (g.state !== 'post' || hidesNow(g) || !!(full && todayStats(L.sport, full, p)));
        if (lg0 && !covered) {
          const hideP = (HP.hidesTeam(lg, p.teamId) || HP.hidesTeam(lg, lg0.oppId)) && !ui.revealed.has('sec:players');
          if (hideP) {
            stats += `<div class="sub" style="margin-top:6px">Last game: ${HP.esc(lg0.atVs || '')} ${HP.esc(lg0.opp || '')} · ${S().hideScores ? 'Hidden in spoiler-free mode' : 'Hidden for this team'} <button type="button" class="pill-btn" data-act="reveal" data-id="sec:players">Show</button></div>`;
          } else {
            let want = L.lastGamePrefs(p.pos).map((l) => lg0.stats.find((x) => x.label === l)).filter(Boolean);
            if (want.length < 2) want = lg0.stats.slice(0, 4);
            const bits = want.filter((x) => x.value !== undefined).map((x) => `${HP.esc(x.label === 'TOI/G' ? 'TOI' : x.label)} ${HP.esc(x.value)}`);
            stats += `<div class="sub" style="margin-top:6px">Last game: ${HP.esc(lg0.atVs || '')} ${HP.esc(lg0.opp || '')}${hideP ? '' : ` · ${HP.esc(lg0.result || '')} ${HP.esc(lg0.score || '')}`} · ${bits.join(' · ')}</div>`;
          }
        }
        const hs = HP.safeUrl(p.headshot);
        return `<div class="player" style="--tc:${tc(t)}">
          ${hs ? `<img class="avatar" src="${HP.esc(hs)}" alt="" loading="lazy">` : '<span class="avatar"></span>'}
          <div><div class="nm">${navBtn('player', lg, p.id, HP.esc(p.name))}${multi ? lgTag(lg) : ''}</div><div class="sub">${[t.abbr, p.pos, p.jersey ? '#' + p.jersey : ''].filter(Boolean).map((x) => HP.esc(x)).join(' · ')} · This season</div>${stats}</div></div>`;
      }).join('') + key;
    },
  };

  /* --- Golf, tennis, UFC and NASCAR --- */
  /** One card per event sport; js/events.js, which draws them, is loaded only when one is on the page (or its tab is open). */
  const EVENT_WIDGETS = [['golf', 'Golf'], ['tennis', 'Tennis'], ['ufc', 'UFC'], ['nascar', 'NASCAR']];
  EVENT_WIDGETS.forEach(([tab, title]) => {
    W[tab] = {
      col: 'side', title, partialOk: true,
      head() { return `<button class="icon-btn sm" data-act="find-athletes" data-v="${tab}" aria-label="Follow ${title} athletes" title="Follow athletes">${HP.icon('edit')}</button>`; },
      async body(run) {
        if (!HP.events) await withRetry('js/events.js');
        const html = await HP.events.widget(tab, { run, h24: h24(), hide: S().hideScores && !ui.revealed.has(`sec:${tab}`) });
        if (!run.savedOnly && html.includes('chip live')) ui.liveSeen = true;
        return html;
      },
    };
  });
  /** After following or unfollowing an athlete: everything that shows who is followed is drawn again. */
  function athletesChanged(tab) {
    renderTabs();
    if (ui.page) { renderBrowse(); return; }
    if (view() === tab) renderSpecial(); else refreshType(tab);
  }
  /** What to say after a first follow in a sport whose card is not on the dashboard. */
  function followToast(tab, athlete) {
    const on = HP.favs.isPlayer(tab, athlete.id);
    const card = on && HP.favs.players(tab).length === 1 && !hasType(tab) ? ` Add widget has a ${LG(tab).name} card for your dashboard.` : '';
    toast(`${on ? 'Following' : 'No longer following'} ${athlete.name}.${card}`);
  }

  /* --- News --- */
  /** Filter choices for the News card on this tab: [value, label]. A sport's tab offers its league-wide news and each
      favorite team in that sport; My Sports offers everything about the favorites, one sport, or one team. No favorites, no filter. */
  function newsFilters() {
    const favs = ctxFavs(); const v = view();
    if (!favs.length) return [];
    const one = v !== 'home';
    const teams = favs.map((f) => { const t = teamOf(f.lg, f.id); return [`t:${f.lg}:${f.id}`, (one ? '' : LG(f.lg).short + ' ') + t.name]; });
    if (one) return [['all', `${LG(v).short} news and my teams`], ['league', `All ${LG(v).short} news`], ['favs', 'My teams only'], ...teams];
    const lgs = [...new Set(favs.map((f) => f.lg))];
    const whole = bySportOnly();
    return [['all', whole.length ? 'All my sports' : 'All my teams'], ['lh', lgs.length + whole.length > 1 ? 'League headlines' : `All ${LG(lgs[0]).short} news`], ...(lgs.length > 1 ? lgs.map((l) => [`l:${l}`, `${LG(l).short} teams`]) : []), ...whole.map((l) => [`l:${l}`, `${LG(l).short} news`]), ...teams];
  }
  const newsFilter = (id) => { const o = newsFilters(); const c = pref(`${id}.filter:${view()}`, 'all'); return o.some(([x]) => x === c) ? c : 'all'; };
  /** The ESPN requests behind the current filter: [league, teamId or null] pairs. */
  function newsSources(id) {
    const favs = ctxFavs(); const v = view(); const f = newsFilter(id);
    const mine = favs.map((x) => [x.lg, x.id]);
    if (f.startsWith('t:')) { const [, lg, id] = f.split(':'); return [[lg, id]]; }
    const whole = bySportOnly().map((lg) => [lg, null]);
    if (f.startsWith('l:')) { const teams = mine.filter((x) => x[0] === f.slice(2)); return teams.length ? teams : [[f.slice(2), null]]; }
    if (f === 'lh') return [...[...new Set(favs.map((x) => x.lg))].map((lg) => [lg, null]), ...whole];
    if (!favs.length) return (S().sports.length ? ctxLeagues() : ctxLeagues().slice(0, 3)).map((lg) => [lg, null]);
    if (v === 'home') return [...withLeague(id, spreadByLeague(mine, 12)), ...whole];
    if (f === 'favs') return spreadByLeague(mine, 12);
    return f === 'league' ? [[v, null]] : [[v, null], ...spreadByLeague(mine, 11)];
  }
  /** "Mix in league headlines" adds each league's own feed to a team-only list, as another source. */
  const withLeague = (id, list) => pref(`${id}.league`, 'off') === 'on' ? [...list, ...[...new Set(list.map((x) => x[0]))].map((lg) => [lg, null])] : list;
  const newsArt = (kind) => `<span class="news-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${kind === 'video' ? '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>' : '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4"/>'}</svg></span>`;
  W.news = {
    full: true,
    col: 'side', title: 'News',
    head() {
      const o = newsFilters();
      return o.length > 1 ? `<select class="input news-filter" name="${HP.esc(this.id)}.filter:${HP.esc(view())}" data-wpref="${HP.esc(this.id)}.filter:${HP.esc(view())}" aria-label="News filter">${o.map(([v, l]) => `<option value="${HP.esc(v)}" ${v === newsFilter(this.id) ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select>` : '';
    },
    async body(run, inFull) {
      if (S().hideScores && !ui.revealed.has('sec:news')) return `<div class="empty">News headlines are hidden in spoiler-free mode.<br><br><button type="button" class="pill-btn" data-act="reveal" data-id="sec:news">Show headlines</button></div>`;
      const reqs = newsSources(this.id);
      const kind = ['story', 'video'].includes(pref(`${this.id}.kind`, 'all')) ? pref(`${this.id}.kind`, 'all') : 'all';
      const espnOn = S().newsEspn !== false;
      // Other publishers' feeds are about a whole league, so they join unless the filter is one team or "my teams only".
      const f = newsFilter(this.id);
      const ext = f.startsWith('t:') || (f.startsWith('l:') && reqs.some((r) => r[1])) || f === 'favs' || kind === 'video' ? [] : [...new Set(reqs.map((r) => r[0]))];
      // Each "Show more" adds another screenful. The card and full screen count separately, and a different view, filter or kind starts over.
      const moreKey = `${view()}|${f}|${kind}`, moreId = inFull ? `${this.id}:full` : this.id;
      const more = moreCount(moreId, moreKey);
      const lists = await Promise.all([
        ...(espnOn ? reqs.map(([lg, id]) => LG(lg).news(id, run).catch(() => [])) : []),
        ...HP.NEWS_SOURCES.filter((x) => x.id !== 'espn').flatMap((x) => ext.map((lg) => HP.externalNews(x.id, lg, run).catch(() => []))),
      ]);
      // After a "Show more", ESPN's longer feeds are added on top of those, so a failed request takes nothing away.
      let failed = false;
      const longer = more && espnOn ? await Promise.all(reqs.map(([lg, id]) => LG(lg).news(id, run, true).catch(() => { failed = true; return []; }))) : [];
      // Stories are taken from each source in turn, so a busy team can't crowd out the others, then shown newest first.
      const byDate = (a, b) => new Date(b.published) - new Date(a.published);
      // Stories about a team whose scores are hidden are left out until "Show headlines". League headlines can still mention it.
      const hiddenTeam = (a) => !!a.teamId && !ui.revealed.has('sec:news') && HP.hidesTeam(a.league, a.teamId);
      const queue = (l) => l.filter((a) => (kind === 'all' || a.kind === kind) && !hiddenTeam(a)).sort(byDate);
      const wide = newsWide(this.id); if (!inFull) newsShownWide.set(this.id, wide); // full width shows more stories, as a grid of cards (see the container query in style.css)
      const n = +pref(`${this.id}.count`, 'auto') || (wide ? 12 : 8);
      const seen = new Set(), passes = [];
      [lists, longer].forEach((set) => {
        const queues = set.map(queue);
        for (let i = 0; queues.some((q) => i < q.length); i++) passes.push(queues.map((q) => q[i]).filter((a) => a && !seen.has(a.id) && seen.add(a.id)));
      });
      // The first screenful is the newest of as many whole turns as it takes to fill it.
      let lead = [], taken = 0;
      while (taken < passes.length && lead.length < n) lead = lead.concat(passes[taken++]);
      lead.sort(byDate);
      const all = lead.concat(...passes.slice(taken));
      // What was already on screen stays where it was: each press adds its own newest-first block underneath.
      const shown = n * (more + 1);
      const items = all.slice(0, n);
      for (let i = n; i < shown; i += n) items.push(...all.slice(i, i + n).sort(byDate));
      // The first look only asks ESPN for 20 stories a source, so a full one of those means there may be more to fetch.
      const canMore = failed || all.length > shown || (!more && espnOn && lists.slice(0, reqs.length).some((l) => l.length >= 15));
      const moreRow = canMore ? moreButton(moreId, moreKey, failed ? 'Try again' : 'Show more news') : '';
      const unhide = lists.concat(longer).some((l) => l.some((a) => (kind === 'all' || a.kind === kind) && hiddenTeam(a)))
        ? '<p class="note" style="padding:0 var(--pad)">Stories about teams you set to spoiler-free are left out. <button type="button" class="pill-btn" data-act="reveal" data-id="sec:news">Show headlines</button></p>' : '';
      if (!items.length) return `<div class="empty">${!espnOn && !HP.NEWS_SOURCES.some((x) => HP.newsSourceOn(x.id)) ? 'All news sources are switched off. Turn some on in Settings.' : kind === 'video' ? 'No videos right now.' : 'No news right now.'}</div>` + unhide + moreRow;
      const multi = new Set(reqs.map((r) => r[0])).size > 1;
      const favs = ctxFavs();
      const byTeam = reqs.filter((r) => r[1]).length > 1; // several teams: say which one a story is about
      const tag = (a) => { const t = byTeam && a.teamId && favs.some((x) => x.lg === a.league && x.id === a.teamId) && teamOf(a.league, a.teamId); return (a.kind === 'video' ? ' · Video' : '') + (t && t.abbr ? ' · ' + HP.esc(t.abbr) : ''); };
      watchNewsWidth(this.id);
      return `<div class="news-list">${items.map((a) => `<a class="news" href="${HP.esc(HP.safeUrl(a.url))}" target="_blank" rel="noopener noreferrer"><div class="news-t"><div class="h">${HP.esc(a.headline)}</div>${a.description ? `<p class="d">${HP.esc(a.description)}</p>` : ''}<div class="m">${HP.esc(HP.timeAgo(a.published))} · ${HP.esc(a.source || 'ESPN')}${multi ? ' · ' + HP.esc(LG(a.league).short) : ''}${tag(a)}</div></div>${HP.safeUrl(a.image) ? `<img src="${HP.esc(HP.safeUrl(a.image))}" alt="" loading="lazy" data-art="${HP.esc(a.kind)}">` : newsArt(a.kind)}</a>`).join('')}</div>` + unhide + moreRow;
    },
    options() {
      return optSel(`${this.id}.count`, pref(`${this.id}.count`, 'auto'), [['auto', 'Automatic (8, or 12 full width)'], ['6', '6'], ['8', '8'], ['12', '12'], ['16', '16'], ['24', '24']], 'Stories')
        + optSel(`${this.id}.kind`, pref(`${this.id}.kind`, 'all'), [['all', 'Articles and videos'], ['story', 'Articles only'], ['video', 'Videos only']], 'Show')
        + optSel(`${this.id}.league`, pref(`${this.id}.league`, 'off'), [['off', 'Just my teams'], ['on', 'Mix in league headlines']], 'My Sports page');
    },
  };

  /** News shows story cards (and 12 stories on Automatic) once its card is 640px wide, matching the container query in style.css.
      Watching its size catches every way it gets wider or narrower: full width, a drag, a section's columns, the window. */
  const newsBody = (id) => document.querySelector(`#layout [data-w="${CSS.escape(id)}"] [data-body]`);
  const newsWide = (id) => { const b = newsBody(id); return !!b && b.clientWidth >= 640; };
  const newsShownWide = new Map(); // per News widget: what the stories on screen were counted for
  let newsFramePending = false; // one redraw check per frame, however many times the observer fires
  const newsSize = new ResizeObserver(() => {
    // Redraw on the next frame, not inside the observer: redrawing changes the card's height, and doing that in the callback
    // makes the browser report "ResizeObserver loop completed with undelivered notifications" (seen in WebKit).
    if (newsFramePending) return;
    newsFramePending = true;
    requestAnimationFrame(() => {
      newsFramePending = false;
      newsShownWide.forEach((wide, id) => { if (newsBody(id) && newsWide(id) !== wide && pref(`${id}.count`, 'auto') === 'auto') refreshWidget(id); });
    });
  });
  const watchNewsWidth = (id) => { const b = newsBody(id); if (b) newsSize.observe(b); }; // observing the same card again changes nothing

  /* --- "Show more" (News, and League leaders in full screen) --- */
  /** How many times "Show more" was pressed for this list; a different list (`key`) starts over. */
  const moreCount = (id, key) => (ui.more[id] && ui.more[id].key === key ? ui.more[id].n : 0);
  const moreButton = (id, key, label) => `<div class="more-row"><button type="button" class="pill-btn" data-act="show-more" data-v="${id}" data-k="${HP.esc(key)}">${HP.esc(label)}</button></div>`;

  /* --- small per-widget preferences (kept in settings.widgetPrefs) --- */
  const pref = (k, d) => { const v = S().widgetPrefs[k]; return v === undefined ? d : v; };
  const clearPref = (k) => { const wp = Object.assign({}, S().widgetPrefs); delete wp[k]; HP.settings.set({ widgetPrefs: wp }); };
  /** "Sort by" menu with a reset button once something other than the default order is picked. Choices live in widgetPrefs, on this device only. */
  const sortPick = (key, cur, opts, label = 'Sort by') => `<select class="input sort-pick" name="${HP.esc(key)}" data-wpref="${HP.esc(key)}" aria-label="${HP.esc(label)}"><option value="">Default order</option>${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${v === cur ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select>${cur ? `<button type="button" class="pill-btn" data-act="reset-pref" data-k="${HP.esc(key)}" aria-label="Reset sorting to default">Reset</button>` : ''}`;
  const setPref = (k, v) => HP.settings.set({ widgetPrefs: Object.assign({}, S().widgetPrefs, { [k]: String(v) }) });
  /** Widgets with placement choices, saved as widget preferences: `<id>.align` (text and digits left, center or right)
      and `<id>.valign` (top or bottom of the row, when a neighbouring column is taller). Widgets always fill the
      width of their column; the old `<id>.float` choices are dropped when settings load. */
  const POS = { greeting: ['align', 'valign'], clock: ['align', 'valign'], countdown: ['align', 'valign'], links: ['valign'], upcoming: ['valign'] };
  const posOptions = (id) => (POS[typeOf(id)] || []).map((k) => (k === 'align'
    ? optSel(`${id}.align`, pref(`${id}.align`, 'auto'), [['auto', 'Automatic'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], 'Align text')
    : optSel(`${id}.valign`, pref(`${id}.valign`, 'top'), [['top', 'Top'], ['bottom', 'Bottom']], 'Vertical align')
  )).join('');
  /** Card or transparent, saved as `<id>.bg`. The greeting and the search box start with no card; the clock has its own choice in its options. */
  const BARE_LOOK = ['greeting', 'search'];
  const surfaceDefault = (id) => (BARE_LOOK.includes(typeOf(id)) ? 'clear' : 'card');
  const surfaceOf = (id) => { const v = pref(`${id}.bg`, ''); return v === 'card' || v === 'clear' ? v : surfaceDefault(id); };
  const surfaceOption = (id) => (typeOf(id) === 'clock' ? '' : optSel(`${id}.bg`, surfaceOf(id), [['card', 'Card'], ['clear', 'Transparent']], 'Background'));
  /** Mark a widget whose background differs from its usual one; the stylesheet does the rest. */
  function applySurface(el) {
    const id = el.dataset.w; if (typeOf(id) === 'clock') return;
    const s = surfaceOf(id);
    if (s === surfaceDefault(id)) delete el.dataset.surface; else el.dataset.surface = s;
  }
  /** The room above and below a widget's content, saved as `<id>.pad`. */
  const PADS = [['normal', 'Normal'], ['small', 'Small'], ['none', 'None']];
  /** Not on Web search: it is one box, with no room of its own to take in. */
  const padOption = (id) => (typeOf(id) === 'search' ? '' : optSel(`${id}.pad`, pref(`${id}.pad`, 'normal'), PADS, 'Padding'));
  /** Mark a widget with less padding than usual; the stylesheet does the rest. */
  function applyPad(el) {
    const p = pref(`${el.dataset.w}.pad`, 'normal');
    if (p === 'normal') delete el.dataset.pad; else el.dataset.pad = p;
  }
  const widgetOptions = (id) => (W[id].options ? W[id].options() : '') + posOptions(id) + surfaceOption(id) + padOption(id)
    + (W[id].bare ? '' : optSel(`${id}.header`, pref(`${id}.header`, 'show'), [['show', 'Show'], ['hide', 'Hide']], 'Title'));
  /** A card with its title hidden. The stylesheet drops the whole header bar unless it has menus or buttons of its own. */
  const applyHeader = (el) => el.toggleAttribute('data-nohead', !W[el.dataset.w].bare && pref(`${el.dataset.w}.header`, '') === 'hide');
  /** Mark a widget's element with its saved alignment, which the stylesheet turns into layout. */
  function applyPos(el) {
    const id = el.dataset.w; const pos = POS[typeOf(id)]; if (!pos) return;
    const a = pref(`${id}.align`, 'auto'), v = pref(`${id}.valign`, 'top');
    if (a !== 'auto' && pos.includes('align')) el.dataset.align = a; else delete el.dataset.align;
    if (v === 'bottom' && pos.includes('valign')) el.dataset.valign = v; else delete el.dataset.valign;
  }
  /** A setting control inside a widget's options panel. */
  const optSel = (k, val, opts, label) => `<label class="opt"><span>${HP.esc(label)}</span><select class="input" name="${HP.esc(k)}" data-wpref="${HP.esc(k)}">${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select></label>`;
  const optSw = (k, on, label) => `<label class="opt"><span>${HP.esc(label)}</span><span class="switch"><input type="checkbox" name="${HP.esc(k)}" data-wpref="${HP.esc(k)}" ${on ? 'checked' : ''} aria-label="${HP.esc(label)}"><span></span></span></label>`;

  /* --- Clock --- */
  const CLOCK_STYLES = [['stadium', 'Stadium'], ['scoreboard', 'Scoreboard'], ['flip', 'Flip'], ['varsity', 'Varsity'], ['jersey', 'Jersey'], ['ballpark', 'Ballpark'], ['speedway', 'Speedway'], ['digital', 'Digital'], ['neon', 'Neon'], ['retro', 'Retro'], ['marquee', 'Marquee'], ['arcade', 'Arcade'], ['terminal', 'Terminal'], ['classic', 'Classic'], ['minimal', 'Minimal'], ['analog', 'Analog']];
  function clockParts(id, now) {
    const hours = pref(`${id}.hours`, 'app');
    const h24on = hours === 'app' ? h24() : hours === '24';
    let h = now.getHours();
    const ampm = h < 12 ? 'AM' : 'PM';
    if (!h24on) h = h % 12 || 12;
    return { h: h24on ? HP.pad(h) : String(h), m: HP.pad(now.getMinutes()), s: HP.pad(now.getSeconds()), ampm: h24on ? '' : ampm };
  }
  /** The style picker: one tile per style showing the time the way that style draws it. Radio buttons, so arrow keys move through them.
      The tiles have their own class names (cs-*) so the card's own `.bigclock` and `.bc-*` rules don't size them. */
  function clockPicker(id) {
    HP.loadFonts(); // every tile shows its own font
    const current = pref(`${id}.style`, 'stadium');
    const p = clockParts(id, new Date());
    const face = (v) => {
      if (v === 'analog') return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><line x1="50" y1="50" x2="28" y2="36"/><line x1="50" y1="50" x2="76" y2="26"/></svg>';
      if (v === 'flip') return `<i>${p.h}</i>:<i>${p.m}</i>`;
      return `${p.h}<span class="cs-colon">:</span>${p.m}`;
    };
    return `<fieldset class="clock-styles"><legend>Style</legend><div class="cs-grid">${CLOCK_STYLES.map(([v, l]) => `<label class="cs-opt"><input type="radio" name="cs-${HP.esc(id)}" value="${v}" data-wpref="${HP.esc(id)}.style"${current === v ? ' checked' : ''}><span class="cs-face" data-style="${v}" aria-hidden="true">${face(v)}</span><span class="cs-name">${l}</span></label>`).join('')}</div></fieldset>`;
  }
  /** The picker scrolls: bring the chosen style into view inside it, without moving the page. */
  function showPicked(root) {
    const grid = root && root.querySelector('.cs-grid'); const on = grid && grid.querySelector(':checked');
    if (on) grid.scrollTop = on.parentElement.offsetTop - (grid.clientHeight - on.parentElement.offsetHeight) / 2;
  }
  function clockFace(id, now) {
    const style = pref(`${id}.style`, 'stadium');
    HP.loadFont(Object.prototype.hasOwnProperty.call(FONT_KEYS, style) ? FONT_KEYS[style] : undefined);
    const secs = pref(`${id}.seconds`, 'false') === 'true';
    const dateMode = pref(`${id}.date`, 'long');
    const date = dateMode === 'off' ? '' : HP.fmtDate(now, dateMode === 'long' ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' });
    if (style === 'analog') {
      const m = now.getMinutes() + now.getSeconds() / 60; const hr = (now.getHours() % 12) + m / 60;
      const hand = (deg, cls) => `<line class="${cls}" x1="50" y1="50" x2="50" y2="${cls === 'hh' ? 27 : cls === 'mh' ? 15 : 12}" transform="rotate(${deg.toFixed(2)} 50 50)"/>`;
      const ticks = Array.from({ length: 12 }, (_, i) => `<line class="tk" x1="50" y1="6" x2="50" y2="${i % 3 ? 10 : 13}" transform="rotate(${i * 30} 50 50)"/>`).join('');
      return `<svg class="analog" viewBox="0 0 100 100" role="img" aria-label="${HP.esc(HP.fmtTime(now, h24()))}"><circle class="face" cx="50" cy="50" r="47"/>${ticks}${hand(hr * 30, 'hh')}${hand(m * 6, 'mh')}${secs ? hand(now.getSeconds() * 6, 'sh') : ''}<circle class="hub" cx="50" cy="50" r="2.6"/></svg>${date ? `<div class="bc-date">${HP.esc(date)}</div>` : ''}`;
    }
    const p = clockParts(id, now);
    // The scoreboard font draws every segment faintly behind the lit ones, like a real LED panel.
    const ghost = style === 'scoreboard' ? `<span class="bc-ghost" aria-hidden="true" data-g="${'8'.repeat(p.h.length)}:88${secs ? ':88' : ''}"></span>` : '';
    if (style === 'flip') { // each part of the time sits on its own split-flap card; the colons are in the text but not drawn
      const tile = (v) => `<span class="bc-tile">${v}</span>`; const colon = '<span class="bc-colon">:</span>';
      return `<div class="bc-time"><span class="bc-lit">${tile(p.h)}${colon}${tile(p.m)}${secs ? `${colon}<span class="bc-secs">${tile(p.s)}</span>` : ''}</span>${p.ampm ? `<span class="bc-ampm">${p.ampm}</span>` : ''}</div>${date ? `<div class="bc-date">${HP.esc(date)}</div>` : ''}`;
    }
    return `<div class="bc-time">${ghost}<span class="bc-lit">${p.h}<span class="bc-colon">:</span>${p.m}${secs ? `<span class="bc-colon">:</span>${p.s}` : ''}</span>${p.ampm ? `<span class="bc-ampm">${p.ampm}</span>` : ''}</div>${date ? `<div class="bc-date">${HP.esc(date)}</div>` : ''}`;
  }
  const clockHex = (id) => { const hex = pref(`${id}.colorHex`, ''); return /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#ffb020'; };
  /** The clock's color override, or '' to use its style's own color. */
  function clockColor(id) {
    const c = pref(`${id}.color`, 'style');
    if (c === 'accent') return 'var(--accent)';
    if (c === 'text') return 'var(--text)';
    if (c === 'custom') return clockHex(id);
    return '';
  }
  W.clock = {
    bare: true, col: 'side',
    body() {
      const color = clockColor(this.id);
      const bg = pref(`${this.id}.bg`, 'card');
      const clear = bg === 'clear' || bg === 'auto'; // 'auto' is what a new dashboard saves (and older ones have): no card on any theme
      return `<div class="card bigclock${clear ? ' clear' : ''}" data-style="${HP.esc(pref(`${this.id}.style`, 'stadium'))}"${color ? ` data-color="${color === 'var(--accent)' ? 'accent' : color === 'var(--text)' ? 'text' : ''}" style="--clock-color:${color}"` : ''}><div data-bigclock>${clockFace(this.id, new Date())}</div></div>`;
    },
    options() {
      const id = this.id; const color = pref(`${id}.color`, 'style');
      return clockPicker(id)
        + optSel(`${id}.hours`, pref(`${id}.hours`, 'app'), [['app', `Same as the app (${h24() ? '24' : '12'}-hour)`], ['12', '12-hour'], ['24', '24-hour']], 'Time format')
        + optSel(`${id}.color`, color, [['style', "The style's own"], ['accent', 'Accent color'], ['text', 'Plain text color'], ['custom', 'Pick a color…']], 'Color')
        + `<label class="opt" data-clock-custom ${color === 'custom' ? '' : 'hidden'}><span>Custom color</span><input class="input" type="color" name="${HP.esc(id)}.colorHex" data-wpref="${HP.esc(id)}.colorHex" value="${HP.esc(clockHex(id))}" aria-label="Clock color"></label>`
        + optSel(`${id}.bg`, pref(`${this.id}.bg`, 'card') === 'card' ? 'card' : 'clear', [['card', 'Card'], ['clear', 'Transparent']], 'Background')
        + optSel(`${id}.date`, pref(`${id}.date`, 'long'), [['long', 'Full date'], ['short', 'Short date'], ['off', 'No date']], 'Date')
        + optSw(`${id}.seconds`, pref(`${id}.seconds`, 'false') === 'true', 'Seconds');
    },
  };

  /* --- Countdown to the main team's next game --- */
  function untilText(ms) {
    if (ms <= 0) return [['0', 'min']];
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    if (d) return [[d, d === 1 ? 'day' : 'days'], [h, 'hr'], [m, 'min']];
    return [[h, 'hr'], [HP.pad(m), 'min'], [HP.pad(s), 'sec']];
  }
  const countdownHtml = (iso) => untilText(new Date(iso).getTime() - Date.now()).map(([n, l]) => `<span class="cd-u"><b>${HP.esc(n)}</b><small>${l}</small></span>`).join('');
  /** A team's live game, or its next one. */
  /** The cached schedule can say a game hasn't started after it has. For a game whose start time
      has passed, read its state from the scoreboard for its own day. */
  async function freshen(lg, g, today, run) {
    const hit = today.find((x) => x.id === g.id);
    if (hit) return hit;
    if (g.state === 'post' || new Date(g.date).getTime() > Date.now()) return g;
    const day = await LG(lg).scoreboard(new Date(g.date), run).catch(() => []);
    return day.find((x) => x.id === g.id) || g;
  }
  async function nextGameFor(lg, id, run) {
    const L = LG(lg);
    const [sched, today] = await Promise.all([L.teamSchedule(id, run).catch(schedFail(run)), L.scoreboard(new Date(), run).catch(() => [])]);
    const recent = sched.filter((g) => Math.abs(new Date(g.date).getTime() - Date.now()) < 36 * 3600e3);
    const fresh = new Map((await Promise.all(recent.map((g) => freshen(lg, g, today, run)))).map((g) => [g.id, g]));
    const all = sched.map((g) => fresh.get(g.id) || today.find((x) => x.id === g.id) || g);
    today.forEach((g) => { if ((g.home.id === id || g.away.id === id) && !all.some((x) => x.id === g.id)) all.push(g); });
    const live = all.find((g) => g.state === 'in');
    if (live) return live;
    return all.filter((g) => g.state === 'pre' && new Date(g.date).getTime() > Date.now() - 3 * 3600e3).sort((a, b) => new Date(a.date) - new Date(b.date))[0] || null;
  }
  W.countdown = {
    col: 'side', title: 'Countdown', partialOk: true,
    options() { const favs = ctxFavs(); return favs.length > 1 ? optSel(`${this.id}.team`, pref(`${this.id}.team`, ''), [['', 'My main team'], ...favs.map((f) => [`${f.lg}:${f.id}`, (new Set(favs.map((x) => x.lg)).size > 1 ? LG(f.lg).short + ' ' : '') + teamOf(f.lg, f.id).name])], 'Count down to') : ''; },
    async body(run) {
      const favs = ctxFavs();
      const f = favs.find((x) => `${x.lg}:${x.id}` === pref(`${this.id}.team`, '')) || favs[0];
      if (!f) return `<div class="empty">Choose a favorite team to count down to its next game.<br><br><button class="btn primary" data-act="open-picker" data-v="teams">Choose teams</button></div>`;
      const t = teamOf(f.lg, f.id);
      const g = await nextGameFor(f.lg, f.id, run);
      if (!g) return `<div class="empty">No upcoming games for the ${HP.esc(t.short)}.</div>`;
      const home = g.home.id === t.id; const opp = home ? g.away : g.home; const d = new Date(g.date);
      const hide = hidesNow(g);
      // The whole card opens the game's page, and the button says so and works from the keyboard.
      const card = (rest) => `<div class="cd navcard" style="--tc:${tc(t)}" data-nav="game|${HP.esc(f.lg)}|${HP.esc(g.id)}">${top}${rest}<div class="cd-go">${navBtn('game', f.lg, g.id, 'Game details ›', 'pill-btn')}</div></div>`;
      const top = `<div class="cd-teams">${logo(t, 'lg')}<span class="cd-vs">${home || g.neutral ? 'vs' : 'at'}</span>${logo(opp, 'lg')}</div><div class="cd-title">${HP.esc(t.short)} ${home || g.neutral ? 'vs' : 'at'} ${rankTag(opp)}${HP.esc(opp.short)}</div>`;
      if (g.state === 'in') {
        return card(`<div class="cd-live">${HP.liveChip(g.league)} <b>${hide ? '• – •' : `${HP.esc(g.away.score ?? 0)} – ${HP.esc(g.home.score ?? 0)}`}</b> <span class="muted">${HP.esc(g.status)}</span></div>`);
      }
      if (g.tbd) return card(`<div class="cd-when">${HP.esc(HP.fmtDayLabel(d))} · Time TBD${g.broadcasts.length ? ' · ' + watchLinks(g.broadcasts, 2) : ''}</div>`);
      if (d.getTime() <= Date.now()) return card(`<div class="cd-live"><span class="chip">Starting soon</span></div><div class="cd-when">${HP.esc(HP.fmtGameTime(g, h24()))}${g.broadcasts.length ? ' · ' + watchLinks(g.broadcasts, 2) : ''}</div>`);
      return card(`<div class="cd-clock" data-countdown="${HP.esc(g.date)}" aria-label="Time until the game">${countdownHtml(g.date)}</div><div class="cd-when">${HP.esc(HP.fmtDayLabel(d))} · ${HP.esc(HP.fmtGameTime(g, h24()))}${g.broadcasts.length ? ' · ' + watchLinks(g.broadcasts, 2) : ''}</div>`);
    },
  };

  /* --- Upcoming games for every favorite team --- */
  W.upcoming = {
    full: true,
    col: 'side', title: 'Upcoming', partialOk: true,
    head() { const o = favFilterOptions(ctxFavs()); return favFilterSelect(this.id, o, favFilterValue(this.id, o)); },
    async body(run) {
      const all = ctxFavs();
      const favs = applyFavFilter(all, favFilterValue(this.id, favFilterOptions(all)));
      if (!favs.length) return `<div class="empty">Choose favorite teams to see all their upcoming games in one list.<br><br><button class="btn primary" data-act="open-picker" data-v="teams">Choose teams</button></div>`;
      const days = +pref(`${this.id}.days`, '7');
      const now = Date.now(); const until = now + days * 864e5;
      const todays = {};
      await Promise.all([...new Set(favs.map((f) => f.lg))].map(async (lg) => { todays[lg] = await LG(lg).scoreboard(new Date(), run).catch(() => []); }));
      const lists = await HP.pool(favs, 4, async ({ lg, id }) => (await LG(lg).teamSchedule(id, run).catch(schedFail(run))).map((g) => ({ lg, g })));
      if (run.savedOnly && lists.some((l) => !l)) throw new Error('not saved');
      const seen = new Set(); const items = [];
      const cands = lists.filter(Boolean).flat().filter(({ lg, g }) => { const k = `${lg}:${g.id}`; return !seen.has(k) && seen.add(k); })
        .filter(({ g }) => g.state === 'in' || (g.state === 'pre' && new Date(g.date).getTime() > now - 3 * 3600e3 && new Date(g.date).getTime() < until));
      const fresh = await Promise.all(cands.map(async ({ lg, g }) => ({ lg, g: await freshen(lg, g, todays[lg] || [], run) })));
      fresh.forEach(({ lg, g: x }) => {
        const ms = new Date(x.date).getTime();
        if (x.state === 'in' || (x.state === 'pre' && ms > now - 3 * 3600e3 && ms < until)) items.push({ lg, g: x });
      });
      if (!items.length) return `<div class="empty">No games for your teams in the next ${days} days.</div>`;
      items.sort((a, b) => ((b.g.state === 'in') - (a.g.state === 'in')) || (new Date(a.g.date) - new Date(b.g.date)));
      const multi = new Set(items.map((x) => x.lg)).size > 1;
      let lastDay = '';
      const cap = +pref(`${this.id}.count`, '12') || 12;
      const more = items.length > cap ? `<div class="empty more">${items.length - cap} more in the next ${days} days. ${favFilterOptions(all).length && favs.length === all.length ? 'Pick one team above, or raise' : 'Raise'} Games shown in this widget's options.</div>` : '';
      return items.slice(0, cap).map(({ lg, g }) => {
        const favId = HP.favs.gameFav(lg, g); const me = teamOf(lg, favId) || g.home;
        const home = g.home.id === favId; const opp = home ? g.away : g.home;
        const d = new Date(g.date); const live = g.state === 'in';
        const day = live ? 'Live now' : HP.fmtDayLabel(d);
        const head = day !== lastDay ? `<div class="row day-head"><b>${HP.esc(day)}</b></div>` : '';
        lastDay = day;
        const hide = hidesNow(g);
        const right = live ? `${HP.liveChip(g.league)}<br><small>${hide ? '' : `${HP.esc(g.away.score ?? 0)}–${HP.esc(g.home.score ?? 0)} · `}${HP.esc(g.status)}</small>` : `<b>${HP.esc(HP.fmtGameTime(g, h24()))}</b><br><small>${watchLinks(g.broadcasts, 2)}</small>`;
        return `${head}<div class="row up-row" style="--tc:${tc(me)}">${logo(me, 'sm')}<div class="grow"><div class="t1">${HP.esc(me.short || me.name)} ${home || g.neutral ? 'vs' : 'at'} ${rankTag(opp)}${HP.esc(opp.short || opp.name)}${multi ? lgTag(lg) : ''}</div></div><div class="r">${right}</div></div>`;
      }).join('') + more;
    },
    options() { return optSel(`${this.id}.count`, pref(`${this.id}.count`, '12'), [['6', '6'], ['12', '12'], ['20', '20'], ['30', '30']], 'Games shown') + optSel(`${this.id}.days`, pref(`${this.id}.days`, '7'), [['3', 'Next 3 days'], ['7', 'Next 7 days'], ['14', 'Next 14 days'], ['30', 'Next 30 days']], 'Show'); },
  };

  /* --- Watch tonight: the games most worth turning on, for your teams and close games --- */
  W.tonight = {
    full: true,
    col: 'side', title: 'Watch tonight', partialOk: true, loadingRows: 1, // often just a line, so it starts small
    options() { return optSel(`${this.id}.count`, pref(`${this.id}.count`, '5'), [['3', '3'], ['5', '5'], ['8', '8']], 'Games shown') + optSw(`${this.id}.stripe`, pref(`${this.id}.stripe`, '') === 'true', 'Color stripe on the left'); },
    async body(run) {
      const lgs = ctxLeagues();
      const now = new Date();
      const yday = HP.addDays(now, -1);
      const days = await Promise.all(lgs.map(async (lg) => {
        try {
          const [today, late] = await Promise.all([LG(lg).scoreboard(now, run), LG(lg).scoreboard(yday, run).catch(() => [])]);
          return { lg, list: [...today, ...late.filter((g) => g.state === 'in')] }; // last night's game that is still going
        } catch (e) { return { lg, err: e }; }
      }));
      if (run.savedOnly && days.some((d) => d.err)) throw new Error('not saved');
      if (days.length && days.every((d) => d.err)) throw days[0].err;
      const main = HP.settings.get().mainTeam;
      const items = [];
      days.forEach(({ lg, list }) => (list || []).forEach((g) => {
        const fav = HP.favs.gameFav(lg, g);
        const [mlg, mid] = String(main || '').split(':');
        const mine = mlg === lg && [g.home.id, g.away.id].includes(mid) ? mid : null; // the main team, whichever side it is on
        const ft = mine || fav;
        items.push({ g, favId: ft, ctx: { fav: !!fav, main: !!mine, sport: LG(lg).sport, periods: LG(lg).periods, hide: hidesNow(g) } });
      }));
      const picks = HP.watchPicks(items, { n: +pref(`${this.id}.count`, '5') || 5 });
      const favOf = new Map(items.map((x) => [x.g, x.favId]));
      if (!run.savedOnly && picks.some((p) => p.g.state === 'in')) ui.liveSeen = true;
      if (!picks.length && days.some((d) => d.err)) throw days.find((d) => d.err).err; // one league down: don't claim there is nothing on
      if (!picks.length) return `<div class="empty">Games for your teams, ranked matchups and close finishes show up here.</div>`;
      const multi = new Set(picks.map((p) => p.g.league)).size > 1;
      const plain = pref(`${this.id}.stripe`, '') === 'true' ? '' : ' plain';
      return `<div class="watch-list">${picks.map(({ g, reasons }) => {
        const lg = g.league; const d = new Date(g.date); const live = g.state === 'in';
        const hid = live && hidesNow(g);
        const favId = favOf.get(g); const me = (favId && teamOf(lg, favId)) || g.home;
        const when = live ? HP.liveChip(g.league) : `<b>${HP.esc(HP.fmtDayLabel(d))}</b><small>${HP.esc(HP.fmtGameTime(g, h24()))}</small>`;
        const right = live ? `<b>${hid ? '• – •' : `${HP.esc(g.away.score ?? 0)} – ${HP.esc(g.home.score ?? 0)}`}</b><br><small>${HP.esc(g.status)}</small>` : watchLinks(g.broadcasts, 2);
        return `<div class="row hl-row navcard ${live ? 'live' : ''}${plain}" style="--tc:${tc(me)}" data-nav="game|${HP.esc(lg)}|${HP.esc(g.id)}"><div class="hl-when">${when}</div><span class="hl-logos">${logo(g.away, 'sm', true)}${logo(g.home, 'sm', true)}</span><div class="grow"><div class="t1">${rankTag(g.away)}${HP.esc(g.away.short)} ${HP.vsAt(g)} ${rankTag(g.home)}${HP.esc(g.home.short)}${multi ? lgTag(lg) : ''}</div><div class="t2">${multi ? `<span class="hl-lg">${HP.esc(LG(lg).short)} · </span>` : ''}${reasons.map((r) => (r === 'Live' ? HP.liveWord(lg) : HP.esc(r))).join(' · ')}</div></div><div class="r">${right}</div>${navBtn('game', lg, g.id, '›', 'dt-lnk dt-chev', ' aria-label="Game details"')}</div>`;
      }).join('')}</div>`;
    },
  };

  /* --- Yesterday's scores: last night's finals for your teams, across sports --- */
  W.yesterday = {
    full: true,
    col: 'side', title: "Yesterday's scores", partialOk: true,
    options() { return optSel(`${this.id}.count`, pref(`${this.id}.count`, '8'), [['4', '4'], ['8', '8'], ['12', '12']], 'Games shown'); },
    async body(run) {
      const lgs = ctxLeagues();
      const yday = HP.addDays(new Date(), -1);
      const days = await Promise.all(lgs.map(async (lg) => {
        try { return { lg, list: await LG(lg).scoreboard(yday, run) }; } catch (e) { return { lg, err: e }; }
      }));
      if (run.savedOnly && days.some((d) => d.err)) throw new Error('not saved');
      if (days.length && days.every((d) => d.err)) throw days[0].err;
      const [mlg, mid] = String(HP.settings.get().mainTeam || '').split(':');
      const items = [];
      days.forEach(({ lg, list }) => (list || []).forEach((g) => {
        if (g.state !== 'post' || g.home.score == null || g.away.score == null) return; // finished games with a score only (not postponed or cancelled)
        const isMain = mlg === lg && [g.home.id, g.away.id].includes(mid); // the main team, whichever side it is on
        const fav = isMain ? mid : HP.favs.gameFav(lg, g);
        if (!fav) return;
        items.push({ lg, g, fav, main: isMain });
      }));
      items.sort((a, b) => (b.main - a.main) || (new Date(b.g.date) - new Date(a.g.date)));
      if (!items.length && days.some((d) => d.err)) throw days.find((d) => d.err).err; // one league down: don't claim there were no games
      if (!items.length) return `<div class="empty">${HP.favs.all().length ? 'None of your teams played yesterday.' : 'Follow teams to see their scores from yesterday here.'}</div>`;
      const cap = +pref(`${this.id}.count`, '8') || 8;
      const multi = new Set(items.map((x) => x.lg)).size > 1;
      const more = items.length > cap ? `<div class="empty more">${items.length - cap} more. Raise Games shown in this widget's options.</div>` : '';
      return `<div class="watch-list">${items.slice(0, cap).map(({ lg, g, fav }) => {
        const me = teamOf(lg, fav) || g.home;
        const hid = hidesNow(g);
        const mine = g.home.id === fav ? g.home : g.away; const other = mine === g.home ? g.away : g.home;
        const result = hid || +mine.score === +other.score ? '' : +mine.score > +other.score ? 'Win · ' : 'Loss · ';
        return `<div class="row hl-row navcard" style="--tc:${tc(me)}" data-nav="game|${HP.esc(lg)}|${HP.esc(g.id)}"><div class="grow"><div class="t1">${rankTag(g.away)}${HP.esc(g.away.short)} ${HP.vsAt(g)} ${rankTag(g.home)}${HP.esc(g.home.short)}${multi ? lgTag(lg) : ''}</div><div class="t2">${HP.esc(result + postStatus(g, hid) + shootText(g, hid))}</div></div>${finalScore(g, hid)}${navBtn('game', lg, g.id, '›', 'dt-lnk dt-chev', ' aria-label="Game details"')}</div>`;
      }).join('')}</div>${more}`;
    },
  };

  /* --- College rankings --- */
  function rankingLeagues() {
    const v = view();
    if (v !== 'home') return LG(v) && LG(v).college ? [v] : [];
    const withFavs = ctxLeagues().filter((id) => LG(id).college);
    return withFavs.length ? withFavs : S().leagues.filter((id) => LG(id).college);
  }
  W.rankings = {
    full: true,
    col: 'side', title: 'Rankings',
    async body(run) {
      const lgs = rankingLeagues();
      if (!lgs.length) return `<div class="empty">Polls are for college sports. ${view() === 'home' ? 'Add a college league in Customize or follow a college team.' : 'Open a college tab to see them.'}</div>`;
      const lg = lgs.includes(pref(`${this.id}.league`, '')) ? pref(`${this.id}.league`, '') : lgs[0];
      const L = LG(lg);
      const polls = await L.rankings(run);
      if (!polls.length) return `<div class="empty">No ${HP.esc(L.short)} rankings right now.</div>`;
      const want = pref(`${this.id}.poll:${lg}`, '');
      const poll = polls.find((p) => p.name === want) || polls.find((p) => /AP/.test(p.name)) || polls[0];
      const favs = HP.favs.teams(lg);
      const pick = `<div class="st-pick">${lgs.length > 1 ? `<select class="input" name="${HP.esc(this.id)}.league" data-wpref="${HP.esc(this.id)}.league" aria-label="League">${lgs.map((x) => `<option value="${x}" ${x === lg ? 'selected' : ''}>${HP.esc(LG(x).short)}</option>`).join('')}</select>` : `<span class="lg-tag">${HP.esc(L.short)}</span>`}
        <select class="input" name="${HP.esc(this.id)}.poll:${HP.esc(lg)}" data-wpref="${HP.esc(this.id)}.poll:${lg}" aria-label="Poll">${polls.map((p) => `<option value="${HP.esc(p.name)}" ${p === poll ? 'selected' : ''}>${HP.esc(p.short)}</option>`).join('')}</select></div>`;
      // A team you set to spoiler-free keeps its rank, but its record and movement would give its result away.
      const masked = (r) => HP.hidesTeam(lg, r.teamId) && !ui.revealed.has('sec:standings');
      const unhide = poll.rows.some(masked) ? '<p class="note" style="padding:0 var(--pad)">Records are hidden for teams you set to spoiler-free. <button type="button" class="pill-btn" data-act="reveal" data-id="sec:standings">Show records</button></p>' : '';
      const rows = poll.rows.map((r) => {
        const t = L.teamById(r.teamId) || { abbr: r.abbr, color: '#667085' };
        const mv = r.prev ? r.prev - r.rank : 0;
        const trend = !r.prev ? '<span class="trend new">new</span>' : mv > 0 ? `<span class="trend up">▲${mv}</span>` : mv < 0 ? `<span class="trend down">▼${-mv}</span>` : '<span class="trend">–</span>';
        return `<tr class="${favs.includes(r.teamId) ? 'fav' : ''}"><td class="team"><span class="rk">${r.rank}</span>${logo(t, 'sm')}<span>${HP.esc(r.name || t.city || r.abbr)}</span></td><td>${masked(r) ? '–' : HP.esc(r.record)}</td><td${!masked(r) && r.prev && !mv ? ' data-v="0"' : ''}>${masked(r) ? '–' : trend}</td></tr>`;
      }).join('');
      return pick + `<div class="st-wrap" tabindex="0" role="group" aria-label="${HP.esc(poll.short)} rankings"><table class="st" data-sort="${HP.esc(`${this.id}:${lg}:${poll.name}`)}"><thead><tr><th>Team</th><th>Record</th><th>Move</th></tr></thead><tbody>${rows}</tbody></table></div>${unhide}`;
    },
  };

  /* --- League leaders --- */
  /** A leader's picture. ESPN has none for many soccer players, who get the silhouette (see span.avatar in style.css). */
  const face = (r) => (r.headshot ? `<img class="avatar sm" src="${HP.esc(r.headshot)}" alt="" loading="lazy">` : '<span class="avatar sm" aria-hidden="true"></span>');
  W.leaders = {
    full: true,
    col: 'side', title: 'League leaders',
    async body(run, inFull) {
      const lg = standingsLeague();
      if (!lg) return `<div class="empty">Choose a league to see its leaders.</div>`;
      const L = LG(lg);
      const favT = HP.favs.teams(lg);
      // Whose leaders: the whole league, or one of your teams in it.
      const team = favT.includes(pref(`${this.id}.team:${lg}`, '')) ? pref(`${this.id}.team:${lg}`, '') : '';
      const who = favT.length ? `<select class="input" name="${HP.esc(this.id)}.team:${HP.esc(lg)}" data-wpref="${HP.esc(this.id)}.team:${lg}" aria-label="Leaders for"><option value="">${HP.esc(L.short)}</option>${favT.map((id) => `<option value="${HP.esc(id)}" ${id === team ? 'selected' : ''}>${HP.esc((L.teamById(id) || { name: id }).name)}</option>`).join('')}</select>` : '';
      if (L.noPlayers) return `<div class="empty">ESPN has no ${HP.esc(L.short)} leaders.</div>`;
      const cats = await L.leaders(team, run, true);
      if (!cats.length) return `<div class="st-pick">${who}</div><div class="empty">No ${HP.esc(team ? (L.teamById(team) || {}).name || L.short : L.short)} leaders right now.</div>`;
      const want = pref(`${this.id}.cat:${lg}`, '');
      const cat = cats.find((c) => c.name === want) || cats[0];
      const mine = new Set(HP.favs.players(lg).map((p) => p.id));
      const pick = `<div class="st-pick">${view() === 'home' && !favT.length ? `<span class="lg-tag">${HP.esc(L.short)}</span>` : ''}${who}<select class="input" name="${HP.esc(this.id)}.cat:${HP.esc(lg)}" data-wpref="${HP.esc(this.id)}.cat:${lg}" aria-label="Stat">${cats.map((c) => `<option value="${HP.esc(c.name)}" ${c === cat ? 'selected' : ''}>${HP.esc(c.name)}</option>`).join('')}</select></div>`;
      // Past the top 10 comes a page of 25 at a time, for the whole league only (ESPN's longer list has no team filter).
      const deepOk = !team && L.hasDeepLeaders(cat.key);
      const moreKey = `${lg}|${cat.key}`, moreId = this.id;
      const more = deepOk ? moreCount(moreId, moreKey) : 0;
      let list = cat.rows, deepMore = deepOk && cat.rows.length >= 10, failed = false;
      if (more) {
        const pages = [];
        for (let p = 1; p <= more; p++) {
          try { pages.push(await L.deepLeaders(cat.key, p, run)); } catch (e) { failed = true; break; } // keep the pages already here
          if (p >= pages[p - 1].pages) break;
        }
        const ids = new Set();
        const rows = pages.flatMap((x) => x.rows).filter((r) => !ids.has(r.id) && ids.add(r.id));
        if (rows.length) { list = rows; deepMore = failed || pages.length < pages[pages.length - 1].pages; }
        else deepMore = failed; // ESPN answered with nobody: nothing more to show
      }
      const note = failed ? 'ESPN’s longer list did not load.' : inFull && !deepOk && !cat.complete && cat.rows.length >= 10 ? `ESPN only lists the top ${cat.rows.length} ${team ? 'for one team' : 'for this stat'}.` : '';
      const foot = (deepMore ? moreButton(moreId, moreKey, failed ? 'Try again' : 'Show more players') : '') + (note ? `<p class="muted ld-note" role="status">${HP.esc(note)}</p>` : '');
      // 10 rows a page on the card. Full screen shows the whole list.
      const size = inFull ? list.length : 10, pages = Math.max(1, Math.ceil(list.length / size));
      const v = `${this.id}:${inFull ? 'f' : 'c'}`, pk = `${lg}|${team}|${cat.name}`;
      const page = ui.ldKey[v] === pk ? Math.max(0, Math.min(ui.ldPage[v] || 0, pages - 1)) : 0;
      ui.ldKey[v] = pk; ui.ldPage[v] = page;
      const rows = list.slice(page * size, page * size + size).map((r, j) => {
        const i = page * size + j;
        const t = L.teamById(r.teamId) || { abbr: '', color: '#667085' };
        return `<div class="row ld-row ${favT.includes(r.teamId) || mine.has(r.id) ? 'fav' : ''}" style="--tc:${tc(t)}"><span class="rk">${i + 1}</span>${face(r)}<div class="grow"><div class="t1">${r.id ? navBtn('player', lg, r.id, HP.esc(r.name)) : HP.esc(r.name)}${mine.has(r.id) ? ' <span class="star" title="Following">★</span>' : ''}</div><div class="t2">${HP.esc(t.abbr || '')}</div></div><div class="r"><b class="ld-val">${HP.esc(r.value)}</b></div></div>`;
      }).join('');
      const pager = pages > 1 ? `<div class="ld-pager"><button type="button" class="pill-btn" data-act="ld-page" data-v="${page - 1}" aria-label="Prev leaders" ${page === 0 ? 'disabled' : ''}>‹ Prev</button><span class="muted" role="status">${page * size + 1}–${Math.min(list.length, page * size + size)} of ${list.length}</span><button type="button" class="pill-btn" data-act="ld-page" data-v="${page + 1}" aria-label="Next leaders" ${page >= pages - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
      const full = L.statGroups ? `<div class="ld-full">${navBtn('stats', lg, L.statGroupOf(cat.key), 'Full stats table ›', 'pill-btn')}</div>` : '';
      return pick + rows + pager + foot + full;
    },
  };

  /* --- Season progress --- */
  /** The sports the widget can show: this tab's, the followed ones, then the rest of the tabs. */
  function seasonChoices() {
    const on = new Set([view(), ...HP.sports.all(), ...ctxLeagues(), ...S().leagues].filter((id) => LG(id)));
    // golf, tennis, UFC and NASCAR have no season bar; Formula 1's comes from its race calendar
    return Object.keys(HP.leagues).filter((id) => on.has(id) && !HP.leagues[id].events);
  }
  const monthName = (m) => new Date(2001, m, 1).toLocaleDateString(undefined, { month: 'short' });
  const dayName = (ms) => new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const daysWord = (n) => `${n} day${n === 1 ? '' : 's'}`;
  function seasonPhase(p, label, now) {
    const done = Math.max(0, Math.min(1, (now - p.start) / (p.end - p.start)));
    const pct = Math.floor(done * 100);
    const days = (ms) => Math.max(1, Math.ceil(ms / 86400e3));
    const state = now < p.start ? `Starts in ${daysWord(days(p.start - now))}` : done >= 1 ? 'Finished' : `${pct}% done · ${daysWord(days(p.end - now))} left`;
    const marks = HP.monthMarks(p.start, p.end);
    return `<section class="sp-phase"><div class="sp-head"><h3>${label}</h3><span>${state}</span></div>
      <div class="sp-bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-valuetext="${state}"><i style="width:${(done * 100).toFixed(1)}%"></i>${marks.slice(1).map((m) => `<b style="left:${(m.at * 100).toFixed(1)}%"></b>`).join('')}</div>
      <div class="sp-months" aria-hidden="true">${marks.filter((m) => m.label).map((m) => `<span style="left:${(m.at * 100).toFixed(1)}%">${HP.esc(monthName(m.month))}</span>`).join('')}</div>
      <p class="sp-dates">${HP.esc(dayName(p.start))} – ${HP.esc(dayName(p.end))}</p></section>`;
  }
  W.season = {
    col: 'side', title: 'Season progress',
    async body(run) {
      const choices = seasonChoices();
      // Each tab keeps its own pick, so the widget opens on the sport of the tab you are on.
      const key = `${this.id}.league:${view()}`;
      const first = view() !== 'home' ? view() : standingsLeague() || choices[0];
      const lg = choices.includes(pref(key, '')) ? pref(key, '') : first;
      if (!lg || !LG(lg)) return '<div class="empty">Choose a league to see how far along its season is.</div>';
      const L = LG(lg);
      const pick = choices.length > 1 ? `<select class="input" name="${HP.esc(key)}" data-wpref="${HP.esc(key)}" aria-label="Sport">${choices.map((x) => `<option value="${HP.esc(x)}" ${x === lg ? 'selected' : ''}>${HP.esc(LG(x).short)}</option>`).join('')}</select>` : `<span class="lg-tag">${HP.esc(L.short)}</span>`;
      const auto = HP.sports.fromFavs(lg), following = HP.sports.isFollowed(lg);
      const star = `<button type="button" class="icon-btn sm" data-act="follow-sport" data-v="${HP.esc(lg)}" aria-pressed="${following}" aria-label="${following ? 'Following' : 'Follow'}"${auto ? ' aria-disabled="true" title="Followed because you follow a team in it"' : ` title="${following ? 'Following: press to stop' : 'Follow'}"`}>${HP.icon(following ? 'check' : 'add')}</button>`;
      const head = `<div class="st-pick">${pick}${L.special ? '' : star}</div>`;
      const s = lg === 'f1' ? HP.raceSeason(await HP.f1.season(run)) : await L.season(run);
      if (!s) return `${head}<div class="empty">${HP.esc(L.short)} season dates aren't available${L.noSeasonDates ? '' : ' right now'}.</div>`;
      const now = Date.now();
      const soccer = L.sport === 'soccer';
      const split = s.phases.length > 1;
      const label = (p) => (p.kind === 'playoffs' ? (soccer ? 'Knockout rounds' : 'Playoffs') : soccer ? (split ? 'League stage' : 'Season') : 'Regular season');
      const over = s.phases.every((p) => now >= p.end);
      const next = over && s.next > now ? `<p class="note sp-next">Off-season. The next season opens ${HP.esc(dayName(s.next))}.</p>` : '';
      const title = [s.label, s.name].filter(Boolean).join(' · ');
      return `${head}${title ? `<p class="sp-title">${HP.esc(title)}</p>` : ''}${next}${s.phases.map((p) => seasonPhase(p, label(p), now)).join('')}`;
    },
  };

  /* --- Weather (optional: not on the page until someone adds it) --- */
  const wxUnit = () => { const u = pref('weather.unit', ''); return u === 'f' || u === 'c' ? u : HP.weather.defaultUnit(); };
  const wxPlace = (p) => [p.name, p.region].filter(Boolean).join(', ');
  const wxDay = (date, today) => (date === today ? 'Today' : new Date(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), 12).toLocaleDateString(undefined, { weekday: 'short' }));
  const wxCredit = '<p class="wx-credit"><a href="https://open-meteo.com/" rel="noopener noreferrer">Weather data by Open-Meteo.com</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a></p>';
  function wxSearchForm() {
    const q = HP.esc(ui.wxQ || '');
    const found = ui.wxResults
      ? (ui.wxResults.length
        ? `<ul class="wx-results" aria-label="Matching places">${ui.wxResults.map((r, i) => `<li><button class="wx-pick" data-act="weather-pick" data-i="${i}">${HP.esc(r.name)} <small class="muted">${HP.esc(r.region)}</small></button></li>`).join('')}</ul>`
        : '<p class="muted wx-msg" role="status">No places found. Try another spelling.</p>')
      : '';
    const msg = ui.wxMsg ? `<p class="muted wx-msg" role="status">${HP.esc(ui.wxMsg)}</p>` : '';
    const lead = S().weather ? '' : '<p class="wx-lead">Type your city to see its weather. Only the city name is sent, to Open-Meteo. Nothing is sent until you search, and your location is never requested.</p>';
    const cancel = S().weather ? `<button class="btn" data-act="weather-cancel">Cancel</button><button class="btn" data-act="weather-remove">Remove location</button>` : '';
    return `<div class="wx">${lead}<div class="link-form"><input class="input" id="weather-q" type="search" maxlength="80" value="${q}" placeholder="City, like Columbus" aria-label="City name" autocomplete="off"><button class="btn primary" data-act="weather-search">Search</button>${cancel}</div>${found}${msg}${wxCredit}</div>`;
  }
  W.weather = {
    col: 'side', title: 'Weather', partialOk: true,
    head() {
      if (!S().weather) return '';
      const u = wxUnit();
      return `<span class="wx-units" role="group" aria-label="Temperature unit"><button class="icon-btn sm" data-act="weather-unit" data-v="f" aria-pressed="${u === 'f'}" aria-label="°F Fahrenheit">°F</button><button class="icon-btn sm" data-act="weather-unit" data-v="c" aria-pressed="${u === 'c'}" aria-label="°C Celsius">°C</button></span><button class="icon-btn sm" data-act="weather-change" aria-label="Change" title="Change city">${HP.icon('place')}</button>`;
    },
    async body(run) {
      const place = S().weather;
      if (!place || ui.wxEdit) return wxSearchForm();
      const f = await HP.weather.forecast(place, run);
      const u = wxUnit(), c = f.current, now = HP.weather.describe(c.code, !c.day);
      const t = (v) => (v === null ? '–' : `${HP.weather.toUnit(v, u)}°`);
      const wind = c.wind === null ? '' : ` · Wind ${HP.weather.windUnit(c.wind, u)} ${u === 'f' ? 'mph' : 'km/h'}`;
      const today = HP.weather.todayIn(f.tz);
      const days = f.days.filter((d) => !today || d.date >= today).map((d) => { // saved days that are already past are not shown
        const w = HP.weather.describe(d.code);
        return `<li class="wx-day"><span class="wx-dn">${HP.esc(wxDay(d.date, today))}</span><span class="wx-di" aria-hidden="true">${w.icon}</span><span class="wx-dt">${HP.esc(w.text)}${d.pop ? ` <small class="muted">${HP.esc(d.pop)}%</small>` : ''}</span><span class="wx-dr"><b>${t(d.hi)}</b> <span class="muted">${t(d.lo)}</span></span></li>`;
      }).join('');
      return `<div class="wx"><div class="wx-now"><span class="wx-ico" aria-hidden="true">${now.icon}</span><div><div class="wx-temp">${t(c.temp)}</div><div class="wx-place">${HP.esc(wxPlace(place))}</div></div></div>
        <div class="wx-sub">${HP.esc(now.text)}${c.feels === null ? '' : ` · Feels like ${t(c.feels)}`}${HP.esc(wind)}</div>
        <ul class="wx-days" aria-label="Five day forecast">${days}</ul>${wxCredit}</div>`;
    },
  };
  async function weatherSearch() {
    const input = $('#weather-q'); ui.wxQ = input ? input.value : ui.wxQ;
    const mine = ui.wxSeq = (ui.wxSeq || 0) + 1; // a slower, older search must not replace newer results
    let results = null, msg = '';
    if (String(ui.wxQ || '').trim().length < 2) msg = 'Type at least two letters of a city name.'; else {
      try { results = await HP.weather.search(ui.wxQ); } catch (e) { msg = "Couldn't search for places right now. Check your connection and try again."; }
    }
    if (mine !== ui.wxSeq) return; // before anything is kept: the list on screen must stay the one a press reads
    ui.wxResults = results; ui.wxMsg = msg;
    await refreshWidget('weather');
    const q = $('#weather-q'); if (q) q.focus();
  }

  /* --- MLB WAR leaders (optional): MLB's own Stats API, asked only once the widget has been added --- */
  W.war = {
    full: true, col: 'side', title: 'MLB WAR leaders',
    async body(run, inFull) {
      const group = pref(`${this.id}.group`, 'hitting') === 'pitching' ? 'pitching' : 'hitting';
      const id = this.id;
      const pick = (season) => `<div class="st-pick"><select class="input" name="${HP.esc(id)}.group" data-wpref="${HP.esc(id)}.group" aria-label="WAR leaders for">${[['hitting', 'Hitters'], ['pitching', 'Pitchers']].map(([k, n]) => `<option value="${k}" ${k === group ? 'selected' : ''}>${n}</option>`).join('')}</select>${season ? `<span class="sub" style="margin-left:auto">${HP.esc(season)} season</span>` : ''}</div>`;
      const credit = '<p class="note war-credit">Wins above replacement from <a href="https://statsapi.mlb.com/" target="_blank" rel="noopener noreferrer">MLB\'s Stats API</a>.</p>';
      try {
        const d = await HP.mlb.war(group, run);
        if (!d.rows.length) return `${pick(d.season)}<div class="empty">No WAR numbers yet this season.</div>${credit}`;
        const list = d.rows.slice(0, inFull ? 20 : 10);
        const top = Math.max(0.1, ...list.map((r) => r.war));
        const rows = list.map((r, i) => `<li><span class="rk">${i + 1}</span><span class="war-nm"><b>${HP.esc(r.name)}</b><small class="muted">${HP.esc([r.team, r.line].filter(Boolean).join(' · '))}</small></span><span class="war-track" aria-hidden="true"><i style="width:${Math.max(1, Math.round(Math.max(0, r.war) / top * 100))}%"></i></span><span class="war-pts"><b>${r.war.toFixed(1)}</b><small class="muted">WAR</small></span></li>`).join('');
        return `${pick(d.season)}<ol class="war-bars" aria-label="${group === 'pitching' ? 'Pitchers' : 'Hitters'} by WAR, ${d.season}">${rows}</ol>${credit}`;
      } catch (e) { return `${pick('')}${errBox((e && e.message) || 'network error')}`; }
    },
  };

  /* --- The Formula 1 tab: ESPN's F1 data laid out as a page with championship bars and a qualifying-to-finish column --- */
  const f1When = (iso, withDay = true) => { const d = new Date(iso); return `${withDay ? HP.fmtDayLabel(d) + ', ' : ''}${HP.fmtGameTime({ date: iso }, h24())}`; };
  const f1Name = (x) => HP.esc(x.name);
  /** Championship bars: one row per entry, the bar scaled to the leader's points (a drawing only; the numbers are written beside it). */
  function f1Bars(rows, what, colorOf = () => '') {
    const top = Math.max(1, ...rows.map((r) => r.points));
    return `<ol class="f1-bars" aria-label="${HP.esc(what)}">${rows.map((r) => {
      const c = colorOf(r);
      const gap = r.points < top ? `<small class="muted">−${+(top - r.points).toFixed(1)}</small>` : '<small class="muted">leader</small>';
      return `<li><span class="rk">${r.pos}</span><span class="f1-nm"><b>${f1Name(r)}</b></span><span class="f1-track" aria-hidden="true"><i style="width:${Math.max(1, Math.round(r.points / top * 100))}%;${c ? `background:${c}` : ''}"></i></span><span class="f1-pts"><b>${r.points}</b>${gap}</span></li>`;
    }).join('')}</ol>`;
  }
  /** Places gained (▲) or lost (▼) between qualifying and the flag. */
  function f1Move(x) {
    if (!x.grid) return '<span class="trend" aria-label="no qualifying position">–</span>';
    const d = x.grid - x.pos;
    return d > 0 ? `<span class="trend up" aria-label="gained ${d} place${d > 1 ? 's' : ''}">▲${d}</span>` : d < 0 ? `<span class="trend down" aria-label="lost ${-d} place${d < -1 ? 's' : ''}">▼${-d}</span>` : '<span class="trend" aria-label="held position">–</span>';
  }
  /** Points race: the top drivers' running points, round by round. Every other line is dashed and the driver's code labels the end of
      each line, so nothing depends on color alone. */
  const f1Lines = () => (HP.isDark() ? ['#27c7a8', '#5894f5', '#ff922b', '#ff5263'] : ['#0d7c66', '#1d4ed8', '#c25900', '#c81e1e']);
  function f1Race(pr) {
    const F1_LINES = f1Lines();
    const R = pr.rounds.length, top = pr.drivers.slice(0, 8);
    if (R < 2 || !top.length) return '<div class="empty">The points race appears after the second race of the season.</div>';
    const W = 600, H = 230, L = 36, Rt = 44, T = 8, B = 22, pw = W - L - Rt, ph = H - T - B;
    const max = Math.max(...top.map((d) => d.total)), step = max > 300 ? 100 : max > 120 ? 50 : 25, ymax = Math.max(step, Math.ceil(max / step) * step);
    const X = (i) => +(L + i / (R - 1) * pw).toFixed(1), Y = (v) => +(T + (1 - v / ymax) * ph).toFixed(1);
    const grid = []; for (let v = 0; v <= ymax; v += step) grid.push(`<line class="wp-tick" x1="${L}" x2="${W - Rt}" y1="${Y(v)}" y2="${Y(v)}"/><text class="wp-lbl" x="${L - 4}" y="${Y(v) + 3}" text-anchor="end">${v}</text>`);
    const every = Math.ceil(R / 8), xl = pr.rounds.map((r, i) => (i % every === 0 || i === R - 1 ? `<text class="wp-lbl" x="${X(i)}" y="${H - 6}" text-anchor="middle">${r.round}</text>` : '')).join('');
    const lines = top.map((d, i) => ({ d, c: F1_LINES[i % F1_LINES.length], dash: i < F1_LINES.length ? '' : ' stroke-dasharray="5 3"', y: Y(d.cum[R - 1]) }));
    const sorted = lines.slice().sort((a, b) => a.y - b.y); let prev = -99; sorted.forEach((l) => { l.ly = Math.max(l.y, prev + 10); prev = l.ly; });
    let cap = H - B; for (let i = sorted.length - 1; i >= 0; i--) { sorted[i].ly = Math.min(sorted[i].ly, cap); cap = sorted[i].ly - 10; }
    const paths = lines.map((l) => `<path d="${l.d.cum.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join('')}" fill="none" stroke="${l.c}" stroke-width="2"${l.dash} stroke-linejoin="round"/><text class="wp-lbl f1-endlbl" x="${W - Rt + 4}" y="${l.ly + 3}">${HP.esc(l.d.code || l.d.name.split(' ').pop().slice(0, 3).toUpperCase())}</text>`).join('');
    const lead = top[0], second = top[1], lastGain = top.map((d) => [d, d.cum[R - 1] - d.cum[R - 2]]).sort((a, b) => b[1] - a[1])[0];
    const text = `After round ${pr.rounds[R - 1].round}, ${lead.name} leads with ${lead.total}${second ? `, ${+(lead.total - second.total).toFixed(1)} ahead of ${second.name}` : ''}.${lastGain && lastGain[1] > 0 ? ` Most points in the last round: ${lastGain[0].name}, ${lastGain[1]}.` : ''}`;
    const tips = pr.rounds.map((r, i) => ({ x: X(i), t: [[`Round ${r.round}`, r.name].filter(Boolean).join(' · '), ...top.map((d) => [d.code || d.name.split(' ').pop(), d.cum[i]]).sort((a, b) => b[1] - a[1]).map((x) => x.join(' '))].join('\n') }));
    return `<div class="card-b"><svg class="wp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${HP.esc('Points race, top ' + top.length + ' drivers. ' + text)}" ${HP.tipChart('f1', W, tips)}>${grid.join('')}${xl}${paths}</svg><p class="wp-key"><span>Round number along the bottom. Fifth to eighth place are dashed.</span></p><p class="wp-sum">${HP.esc(text)}</p></div>`;
  }
  /** The page of a special tab (Formula 1, and the event sports in js/events.js), drawn in the dashboard's place. */
  function renderSpecial() { return view() === 'f1' ? renderF1Tab() : renderEventTab(); }
  /** One of those pages: placeholders while its cards load (`wide` says which of them span the page), then the cards. */
  function specialPage(tab, wide) {
    const root = $('#layout'), token = ui.token, seq = (ui.specialSeq = (ui.specialSeq || 0) + 1); // a newer paint wins over a slower older one
    if (root.dataset.page !== tab) { root.replaceChildren(); root.dataset.page = tab; root.dataset.sig = ''; root.innerHTML = '<div class="f1-page">' + wide.map((w) => `<section class="card f1-card${w ? ' f1-wide' : ''}">${skeleton(1)}</section>`).join('') + '</div>'; }
    return { root, stale: () => token !== ui.token || seq !== ui.specialSeq || view() !== tab || !!ui.page };
  }
  const specialCard = (title, body, wide) => `<section class="card f1-card${wide ? ' f1-wide' : ''}" aria-label="${HP.esc(title)}"><div class="card-h"><h2>${HP.esc(title)}</h2></div>${body}</section>`;
  const specialSafe = async (title, wide, fn) => { try { return await fn(); } catch (e) { return specialCard(title, errBox((e && e.message) || 'network error'), wide); } };
  const specialCredit = '<p class="note f1-credit f1-wide">Data from ESPN’s public feeds. Nothing about you is sent.</p>';
  /** Before a special page is redrawn: returns a function that puts each scrolling list back where it was, with its focus. */
  function holdScroll(root) {
    const boxes = () => [...root.querySelectorAll('.ev-scroll')];
    const nameOf = (el) => `${el.closest('.card').getAttribute('aria-label')}|${el.getAttribute('aria-label')}`;
    const was = new Map(boxes().map((el) => [nameOf(el), { top: el.scrollTop, left: el.scrollLeft, focus: el === document.activeElement }]));
    const refocus = holdFocus(root);
    return () => {
      boxes().forEach((el) => { const w = was.get(nameOf(el)); if (!w) return; el.scrollTop = w.top; el.scrollLeft = w.left; if (w.focus) el.focus({ preventScroll: true }); });
      refocus();
    };
  }
  /** Something on the page is being played: the next refresh comes in 30s, not 5 minutes. */
  const seeLive = (root) => { if (root.querySelector('.chip.live')) ui.liveSeen = true; };
  /** Puts the cards (promises of their HTML) on the page: each as it arrives the first time, then all at once. */
  async function paintSpecial({ root, stale }, loads, hidden) {
    // Until the page has been drawn once, each card takes its skeleton's place as soon as it is ready.
    if (!root.dataset.sig && !hidden) loads.forEach((load, i) => load.then((html) => { const el = root.firstElementChild && root.firstElementChild.children[i]; if (!stale() && !root.dataset.sig && el) { el.outerHTML = html; updateClock(); } }));
    const parts = await Promise.all(loads);
    if (stale()) return;
    const restore = holdScroll(root);
    const html = `<div class="f1-page">${parts.join('')}${specialCredit}</div>`;
    if (hidden) { if (root.dataset.sig !== html) root.innerHTML = html; root.dataset.sig = html; HP.tables.enhance(root); stampUpdated(); return; }
    if (!root.dataset.sig) root.firstElementChild.insertAdjacentHTML('beforeend', specialCredit);
    else if (parts.some((x) => x.includes('class="err"'))) { // a card that failed to refresh keeps what it shows; the others update
      if (root.firstElementChild && root.firstElementChild.children.length === parts.length + 1) parts.forEach((part, i) => { if (!part.includes('class="err"')) root.firstElementChild.children[i].outerHTML = part; });
      else root.innerHTML = html;
      root.dataset.sig = 'partly'; // so the next complete answer redraws the page
      HP.tables.enhance(root);
      restore();
      seeLive(root);
      return;
    }
    else if (root.dataset.sig !== html) root.innerHTML = html; // unchanged answers leave the page (and focus) alone
    root.dataset.sig = html;
    HP.tables.enhance(root);
    restore();
    seeLive(root);
    stampUpdated();
    updateClock(); // fills any countdown now, not at the next tick
  }
  /** The event tabs' code (js/events.js) is loaded the first time one of them is opened. */
  function renderEventTab() {
    const tab = view();
    if (HP.events) return paintEventTab(tab);
    const root = $('#layout'), token = ui.token;
    const stale = () => token !== ui.token || view() !== tab || !!ui.page;
    const holding = (body) => { root.dataset.page = `${tab}:loading`; root.dataset.sig = ''; root.innerHTML = `<div class="f1-page"><section class="card f1-card f1-wide">${body}</section></div>`; };
    holding(skeleton(1));
    return withRetry('js/events.js').then(() => { if (!stale()) return paintEventTab(tab); }, (e) => { if (!stale()) holding(errBox(e.message)); });
  }
  function paintEventTab(tab) {
    const hide = S().hideScores && !ui.revealed.has(`sec:${tab}`);
    const cards = HP.events.cards(tab, { run: HP.cache.run(), h24: h24(), hide, news: S().newsEspn !== false, art: newsArt });
    const page = specialPage(tab, cards.map((c) => !!c.wide));
    return paintSpecial(page, cards.map((c) => specialSafe(c.title, c.wide, async () => specialCard(c.title, await c.load(), c.wide))), false);
  }
  async function renderF1Tab() {
    const page = specialPage('f1', [true, false, false, true, true]);
    const run = HP.cache.run();
    const card = specialCard, safe = specialSafe;
    const hideF1 = S().hideScores && !ui.revealed.has('sec:f1');
    const loads = [
      safe('Next race', true, async () => {
        const season = await HP.f1.season(run), next = HP.f1.nextRace(season);
        if (!next) return card('Next race', `<div class="empty">${season.races.length ? 'The season is over.' : "The next season's calendar has not been published yet."}</div>`, true);
        const sess = next.sessions.concat(next.start ? [{ name: 'Race', start: next.start }] : []).map((x) => `<li><span>${HP.esc(x.name)}</span><span class="muted">${HP.esc(f1When(x.start))}</span></li>`).join('');
        const dayN = (t) => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000; }; // whole calendar days, in your time zone
        const days = next.start ? dayN(next.start) - dayN(Date.now()) : null;
        const away = days === null ? '' : Date.parse(next.start) <= Date.now() ? '<div class="f1-count"><b>Live now</b></div>' : days > 1 ? `<div class="f1-count"><b>${days}</b><span>days to go</span></div>` : days === 1 ? '<div class="f1-count"><b>Tomorrow</b></div>' : '<div class="f1-count"><b>Today</b></div>';
        return card('Next race', `<div class="card-b f1-next"><div><div class="hero-sub">Round ${next.round} of ${season.races.length}</div><div class="t1"><b>${HP.esc(next.name)}</b></div><div class="sub">${HP.esc(next.circuit)}${next.place ? ' · ' + HP.esc(next.place) : ''}</div>${away}</div><ul class="f1-sess">${sess}</ul></div>`, true);
      }),
      ...(hideF1 ? [Promise.resolve(card('Results & standings', '<div class="empty">Race results and championship standings are hidden in spoiler-free mode.<br><br><button type="button" class="pill-btn" data-act="reveal" data-id="sec:f1">Reveal F1 results</button></div>', true))] : [
        safe("Drivers' championship", false, async () => { const d = await HP.f1.drivers(run); return card("Drivers' championship", d.length ? f1Bars(d, 'Driver points') : '<div class="empty">No driver standings yet this season.</div>'); }),
        safe("Constructors' championship", false, async () => { const t = await HP.f1.teams(run); return card("Constructors' championship", t.length ? f1Bars(t, 'Constructor points', (r) => HP.f1.teamColor(r.name)) : '<div class="empty">No team standings yet this season.</div>'); }),
        safe('Points race', true, async () => card('Points race', f1Race(await HP.f1.pointsRace(run)), true)),
        safe('Last race', true, async () => {
          const r = await HP.f1.last(run);
          if (!r || !r.results.length) return card('Last race', '<div class="empty">No race results yet.</div>', true);
          const sub = `<div class="st-pick"><span class="sub">${HP.esc(r.name)} · Round ${r.round}${r.date ? ' · ' + HP.esc(HP.fmtShortDate(new Date(r.date))) : ''}</span></div>`;
          const rows = r.results.map((x) => `<tr><td class="team"><span class="rk">${x.pos}</span><span>${f1Name(x)}</span></td><td>${x.grid || '–'}</td><td${x.grid ? ` data-v="${x.grid - x.pos}"` : ''}>${f1Move(x)}</td><td>${x.points === null ? '–' : HP.esc(x.points)}</td></tr>`).join('');
          return card('Last race', `${sub}<div class="st-wrap" tabindex="0" role="group" aria-label="${HP.esc(r.name)} result"><table class="st" data-sort="f1:last:${r.round}"><caption class="sr-only">${HP.esc(r.name)} result</caption><thead><tr><th>Driver</th><th><abbr title="Qualifying position">Qual</abbr></th><th><span class="sr-only">Places gained or lost since qualifying</span><span aria-hidden="true">+/−</span></th><th><abbr title="Points scored that weekend, sprint included">Pts</abbr></th></tr></thead><tbody>${rows}</tbody></table></div>${HP.tables.legend('f1:last', [['Qual', 'Qualifying position'], ['+/−', 'Places gained or lost since qualifying'], ['Pts', 'Points scored that weekend, sprint included']])}<p class="note">The order includes cars that retired.</p>`, true);
        }),
      ]),
    ];
    await paintSpecial(page, loads, hideF1);
  }

  /* --- Web search (optional): sends the visitor to an engine's results page; nothing is requested until they press Search --- */
  const srchEngine = () => HP.searchEngine(ui.searchEngine) || HP.searchEngine(pref('search.engine', '')) || HP.searchEngine(HP.DEFAULT_ENGINE);
  const srchDefault = () => HP.searchEngine(pref('search.engine', '')) || HP.searchEngine(HP.DEFAULT_ENGINE);
  const srchNote = () => { const e = srchEngine(); return `Opens ${e.name}'s results in ${pref('search.target', 'same') === 'new' ? 'a new tab' : 'this tab'}. Nothing is sent until you search.`; };
  /** An engine's logo, bundled in js/icons.js (nothing is fetched from the engine); a monogram if there is none. */
  const srchBadge = (e) => `<span class="srch-badge" style="--ec:${e.color || '#6b7280'}" aria-hidden="true">${HP.searchIcon(e.id) || HP.esc(e.name.charAt(0))}</span>`;
  const srchMenu = (open) => {
    const b = $('#search-eng'), m = $('#search-menu'); if (!b || !m) return;
    m.hidden = !open; b.setAttribute('aria-expanded', String(open));
  };
  W.search = {
    bare: true, col: 'side', title: 'Web search',
    options() {
      return optSel('search.engine', srchDefault().id, HP.SEARCH_ENGINES.map((e) => [e.id, e.name]), 'Default search engine')
        + optSel('search.target', pref('search.target', 'same'), [['same', 'This tab'], ['new', 'A new tab']], 'Open results in')
        + `<div class="opt"><button class="btn" data-act="search-reset">Reset to ${HP.esc(HP.searchEngine(HP.DEFAULT_ENGINE).name)}</button></div>`;
    },
    body() {
      const cur = srchEngine();
      return `<form class="srch" role="search" aria-label="Web search" data-srch>
        <div class="srch-bar">
          <button class="srch-eng" id="search-eng" type="button" data-act="search-menu" aria-label="Search with ${HP.esc(cur.name)}" aria-expanded="false" aria-controls="search-menu">${srchBadge(cur)}</button>
          <input class="srch-q" id="search-q" type="search" maxlength="300" placeholder="Search the web" aria-label="Search words" autocomplete="off" enterkeyhint="search">
          <button class="srch-go" type="submit" aria-label="Search"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m15.5 15.5 5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
        </div>
        <div class="srch-menu" id="search-menu" role="group" aria-label="Search with" hidden>${HP.SEARCH_ENGINES.map((e) => `<button class="srch-opt" type="button" data-act="search-pick" data-v="${e.id}" aria-pressed="${e.id === cur.id}">${srchBadge(e)}<span>${HP.esc(e.name)}</span></button>`).join('')}</div>
        <p class="srch-note muted" id="search-note">${HP.esc(srchNote())}</p>
        <button class="pill-btn srch-def" type="button" data-act="search-default" id="search-def" ${cur.id === srchDefault().id ? 'hidden' : ''}>Make ${HP.esc(cur.name)} my default</button>
      </form>`;
    },
  };
  /** Redraws the search box without losing the words being typed. */
  async function searchRefresh() {
    const q = $('#search-q'), words = q ? q.value : '';
    await refreshWidget('search');
    const n = $('#search-q'); if (n && words) n.value = words;
  }
  function searchGo(form) {
    const input = form.querySelector('#search-q'), eng = srchEngine();
    const url = HP.searchUrl(eng.id, input.value);
    if (!url) { input.focus(); return; } // nothing typed: nothing is sent
    if (pref('search.target', 'same') === 'new') { window.open(url, '_blank', 'noopener,noreferrer'); input.select(); } else window.location.assign(url);
  }

  /* --- Quick links --- */
  const linkColor = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `hsl(${h % 360} 55% 42%)`; };
  W.links = {
    col: 'side', title: 'Quick links',
    head() { return S().links.length ? `<button class="icon-btn sm" data-act="links-edit" aria-pressed="${!!ui.linksEdit}" aria-label="${ui.linksEdit ? 'Done' : 'Edit'}" title="${ui.linksEdit ? 'Done' : 'Edit links'}">${HP.icon(ui.linksEdit ? 'check' : 'edit')}</button>` : ''; },
    body() {
      const links = S().links;
      const form = `<div class="link-form"><input class="input" id="link-name" type="text" maxlength="40" placeholder="Name (optional)" aria-label="Link name"><input class="input" id="link-url" type="url" placeholder="example.com" aria-label="Link address"><button class="btn primary" data-act="link-add">Add</button></div>`;
      if (!links.length) return `<div class="empty" style="padding-bottom:10px">Add the sites you visit most, like your team's page or a streaming service.</div>${form}`;
      if (ui.linksEdit) {
        return `<div class="wlist" style="padding:10px var(--pad) 0">${links.map((l, i) => `<div class="witem"><span class="grow"><b><bdi>${HP.esc(l.name)}</bdi></b> <small class="muted">${HP.esc(l.url.replace(/^https?:\/\//, ''))}</small></span><button class="mini" data-act="link-move" data-i="${i}" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move ${HP.esc(l.name)} up">↑</button><button class="mini" data-act="link-remove" data-i="${i}" aria-label="Remove ${HP.esc(l.name)}">✕</button></div>`).join('')}</div>${form}`;
      }
      return `<div class="qlinks">${links.map((l) => `<a class="qlink" href="${HP.esc(l.url)}" rel="noopener noreferrer" title="${HP.esc(l.url)}"><span class="ql-ico" style="background:${linkColor(l.url)}">${HP.esc(([...l.name.trim()][0] || '?').toUpperCase())}</span><span class="ql-n">${HP.esc(l.name)}</span></a>`).join('')}</div>`;
    },
  };
  /** Just followed a school in one college sport: offer, in a toast, to follow it in the other college sports you have tabs for. */
  const offeredSchools = new Set(); // asked once per school and sport in a visit, so following again doesn't nag
  function suggestOtherSports(lg, id) {
    if (!LG(lg).college || offeredSchools.has(`${lg}:${id}`)) return;
    const others = S().leagues.filter((x) => x !== lg && LG(x).college && LG(x).teamById(id) && !HP.favs.isTeam(x, id));
    if (!others.length) return;
    offeredSchools.add(`${lg}:${id}`);
    const name = LG(lg).teamById(id).short || LG(lg).teamById(id).name;
    const list = others.map((x) => LG(x).name).join(' and ');
    toast(`Also follow ${name} in ${list}?`, () => {
      others.forEach((x) => { if (!HP.favs.isTeam(x, id)) HP.favs.toggleTeam(x, id); });
      renderTabs();
      if ($('#picker').classList.contains('on')) renderPicker();
      else { renderAll(); redrawDetail(); } // a team page shows the new follow too
      toast(`Following ${name} in ${list}`);
    }, 'Follow');
  }

  function addLink() {
    const url = HP.linkUrl($('#link-url') && $('#link-url').value);
    if (!url) { toast('Enter a web address, like espn.com'); return; }
    if (url.length > 2000) { toast('That address is too long to keep'); return; } // sanitize() drops it
    if (S().links.length >= 24) { toast('You can keep up to 24 links'); return; }
    const name = HP.linkName($('#link-name').value) || url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    HP.settings.set({ links: [...S().links, { name, url }] });
    refreshWidget('links');
    setTimeout(() => { const el = $('#link-url'); if (el) el.focus(); }, 0);
  }

  /* ---------------- copies of a widget ----------------
     A copy's id is its type, "~" and a number (countdown~2). It draws like the first one, but every choice it reads or saves is
     under its own id, so changing one never changes another. */
  Object.keys(W).forEach((type) => { W[type].id = type; });
  const typeOf = (id) => String(id).split('~')[0];
  const ensureWidget = (id) => { if (!W[id] && HP.isCopyId(id) && W[typeOf(id)]) W[id] = Object.assign(Object.create(W[typeOf(id)]), { id }); };
  const shownIds = (...types) => [...document.querySelectorAll('#layout [data-w]')].map((el) => el.dataset.w).filter((id) => types.includes(typeOf(id)));
  const refreshType = (...types) => Promise.all(shownIds(...types).map((id) => refreshWidget(id)));

  /* ---------------- layout & refresh ---------------- */
  const WINFO = {
    myteams: ['My teams', 'Next game, score and record.'],
    games: ['Games', 'Scores and start times by day.'],
    schedule: ['Team schedule', "One team's results and schedule."],
    standings: ['Standings', 'Division and league tables.'],
    players: ['My players', 'Stats for players you follow.'],
    news: ['News', 'Headlines about your teams.'],
    greeting: ['Greeting', 'A hello and your next game.'],
    clock: ['Clock', 'Clock and date.'],
    upcoming: ['Upcoming', 'Your next games in one list.'],
    countdown: ['Countdown', 'Time until your main team plays.'],
    rankings: ['Rankings', 'College polls.'],
    leaders: ['League leaders', 'Top players by stat.'],
    links: ['Quick links', 'Shortcuts to your sites.'],
    tonight: ['Watch tonight', 'The best games today.'],
    yesterday: ["Yesterday's scores", "Last night's finals."],
    search: ['Web search', 'Search the web.'],
    season: ['Season progress', 'How far along each season is.'],
    war: ['MLB WAR leaders', "MLB leaders. Uses MLB's Stats API."],
    weather: ['Weather', 'Sends only your city to Open-Meteo.'],
    calendar: ['Calendar', "Your teams' game days."],
    golf: ['Golf', 'Leaderboards and your golfers.'],
    tennis: ['Tennis', 'Matches and your players.'],
    ufc: ['UFC', 'Fight cards and your fighters.'],
    nascar: ['NASCAR', 'Races and your drivers.'],
  };
  const wname = (id) => { const [type, n] = String(id).split('~'); return WINFO[type] ? `${WINFO[type][0]}${n ? ` ${n}` : ''}` : id; };
  const LAYOUTS = [['1', 'One column'], ['2-1', 'Wide and narrow'], ['1-2', 'Narrow and wide'], ['1-1', 'Two equal columns'], ['1-1-1', 'Three equal columns']];
  const ncols = (cols) => cols.split('-').length;
  /** Grid track for column i of a section, so a sidebar keeps a usable width. */
  const TRACKS = { '1': ['minmax(0, 1fr)'], '2-1': ['minmax(0, 1.65fr)', 'minmax(300px, 1fr)'], '1-2': ['minmax(300px, 1fr)', 'minmax(0, 1.65fr)'], '1-1': ['minmax(0, 1fr)', 'minmax(0, 1fr)'], '1-1-1': ['minmax(0, 1fr)', 'minmax(0, 1fr)', 'minmax(0, 1fr)'] };
  const DEFAULT_COL = { myteams: 0, games: 0 }; // others go to the right-hand column
  /** The layout on screen: this tab's own, if it has one, else the layout every tab shares. */
  const curLayout = () => S().tabLayouts[view()] || S().layout;
  const ownLayout = () => !!S().tabLayouts[view()];
  /** Whether "own or shared layout" is a real choice here. A new dashboard gives every sport tab its own, which leaves
      nothing to share; older dashboards share one layout between tabs, and can split a tab off or put it back. */
  const layoutChoice = () => (ownLayout() ? !S().seededTabs
    : ['home', ...S().leagues.filter((id) => LG(id) && !LG(id).special)].some((v) => v !== view() && !S().tabLayouts[v]));
  const writeLayout = (L) => {
    if (ownLayout()) HP.settings.set({ tabLayouts: Object.assign({}, S().tabLayouts, { [view()]: L }) });
    else HP.settings.set({ layout: L });
  };
  const copyLayout = () => JSON.parse(JSON.stringify(curLayout()));
  /** A section is its first row (`items`) plus any extra rows (`more`). A row has the section's columns, or, in a section
      with more than one, a single list: a full width row. */
  const rowsOf = (sec) => [sec.items, ...(sec.more || [])];
  const rowAt = (sec, r) => (r > 0 && sec.more && sec.more[r - 1]) || sec.items;
  const secIds = (sec) => rowsOf(sec).flat(2);
  const isFullRow = (sec, row) => sec.cols !== '1' && row.length === 1;
  const columnRows = (sec) => rowsOf(sec).filter((row) => !isFullRow(sec, row));
  const setRows = (sec, rows) => { sec.items = rows[0]; if (rows.length > 1) sec.more = rows.slice(1); else delete sec.more; };
  const emptyRow = (sec) => Array.from({ length: ncols(sec.cols) }, () => []);
  /** The section's first or last row that has columns, made at that end if every row is full width. */
  function columnRow(sec, last) {
    const have = columnRows(sec);
    if (have.length) return have[last ? have.length - 1 : 0];
    const row = emptyRow(sec); const rows = rowsOf(sec);
    if (last) rows.push(row); else rows.unshift(row);
    setRows(sec, rows);
    return row;
  }
  /** Extra rows left empty are dropped; a section keeps its first row. */
  const trimRows = (L) => L.map((x) => { const rows = rowsOf(x).filter((r) => r.some((c) => c.length)); if (!rows.length) return { cols: x.cols, items: x.items }; const o = { cols: x.cols, items: rows[0] }; if (rows.length > 1) o.more = rows.slice(1); return o; });
  const onPage = () => new Set(curLayout().flatMap(secIds));
  const hasType = (type) => [...onPage()].some((id) => typeOf(id) === type); // the widget or a copy of it
  /** Name for the tab in the layout controls. */
  const tabName = () => (view() === 'home' ? 'My Sports' : LG(view()).short);
  const hiddenWidgets = () => Object.keys(WINFO).filter((id) => W[id] && !onPage().has(id));
  function locate(L, id) {
    let found = null;
    for (let s = 0; s < L.length; s++) rowsOf(L[s]).forEach((row, r) => row.forEach((col, c) => { const i = col.indexOf(id); if (i >= 0 && !found) found = { s, r, c, i }; }));
    return found;
  }
  /** Drop one-column sections left empty by a move (multi-column ones stay while editing, as drop targets). */
  const pruneSingles = (L) => L.filter((x) => x.cols !== '1' || secIds(x).length);
  const scrollBehavior = () => (reducedMotion() ? 'auto' : 'smooth');
  function saveLayout(L, opts = {}) {
    const was = JSON.stringify(curLayout());
    L.forEach((sec) => { // a full width row whose card left goes with it
      const rows = rowsOf(sec).filter((row) => !isFullRow(sec, row) || row[0].length);
      setRows(sec, rows.length ? rows : [emptyRow(sec)]);
    });
    writeLayout(L);
    if (opts.whole) rebaseEdits(!ownLayout()); else if (opts.auto) rebaseEdits(); else if (JSON.stringify(L) !== was) noteHandEdit();
    renderLayout();
    if (opts.focus) { const h = document.querySelector(`[data-w="${CSS.escape(opts.focus)}"] .edit-handle`); if (h) h.focus(); }
    if (opts.reveal) {
      const el = document.querySelector(opts.reveal);
      if (el) { el.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }
    }
  }
  /** An Undo toast for a change about to be made to the layout; `heights` if the change sets those too. */
  function undoable(msg, heights = false, edits = null) {
    const before = copyLayout(); const tab = view(); const own = ownTab(); const kept = heightsOf(own);
    return () => toast(msg, () => {
      if (view() !== tab) return;
      // Places come back with the layout. So do heights cleared since; one set since stays, unless the change set heights itself.
      const set = heights ? [] : heightsOf(own).filter(([k, v]) => LAYOUT_PREF.exec(k)[1] === 'height' && v);
      HP.settings.set({ widgetPrefs: withHeights(own, [...kept, ...set]) });
      writeLayout(before);
      if (edits) restoreEdits(edits); else noteHandEdit(); // a single change taken back is measured again
      renderLayout(); renderEditTray();
    }, 'Undo', true);
  }

  /* --- the shared layout is every tab's: warn when it is rearranged from a second tab --- */
  const BIG_EDIT = 3; // this many net changes count as arranging it
  const ARRANGED = 'hp:shared-edits'; // the tabs it was arranged from, kept across visits
  const arranged = () => { try { const a = JSON.parse(localStorage.getItem(ARRANGED)); return Array.isArray(a) ? a.filter((t) => typeof t === 'string') : []; } catch (e) { return []; } };
  const setArranged = (list) => { try { if (list.length) localStorage.setItem(ARRANGED, JSON.stringify(list)); else localStorage.removeItem(ARRANGED); } catch (e) { /* no storage */ } };
  let baseline = null; // the shared layout as it was before this tab's edits
  const dismissWarning = () => document.querySelectorAll('.layout-toast').forEach((x) => x.remove());
  /** The shared layout was replaced or restored as a whole, not edited by hand: compare from here on. */
  function rebaseEdits(forget = false) { baseline = null; dismissWarning(); if (forget) setArranged([]); }
  /** What a whole-layout switch forgets, for its Undo to give back. */
  const editState = () => ({ list: arranged(), baseline });
  const restoreEdits = (was) => { setArranged(was.list); baseline = was.baseline; dismissWarning(); };
  const sharedNow = () => ({ tab: view(), layout: JSON.stringify(S().layout), heights: heightsOf(''), had: arranged().includes(view()), warned: false });
  /** How far the shared layout is from the baseline: widgets added, removed or moved, sections given other columns and heights
      set. Sections themselves don't count (an empty one, or one that left with its card, changes nothing anyone sees), a change
      that was taken back counts for nothing, and neither does one widget moved in several steps. */
  function editSize(before) {
    const read = (L) => {
      const order = []; const column = new Map(); const split = [];
      L.forEach((sec) => {
        if (sec.cols !== '1' && secIds(sec).length) split.push(sec.cols);
        rowsOf(sec).forEach((row) => row.forEach((col, c) => col.forEach((id) => { order.push(id); column.set(id, c); })));
      });
      return { order, column, split };
    };
    const a = read(JSON.parse(before.layout)); const b = read(S().layout);
    let prev = b.order.map(() => []).concat([[]]); // longest common subsequence: the widgets that kept their order
    a.order.forEach((x) => { const next = [[]]; b.order.forEach((y, k) => next.push(x === y ? [...prev[k], x] : prev[k + 1].length >= next[k].length ? prev[k + 1] : next[k])); prev = next; });
    const stayed = new Set(prev[b.order.length].filter((id) => a.column.get(id) === b.column.get(id)));
    const widgets = new Set([...a.order, ...b.order].filter((id) => !stayed.has(id))).size;
    const left = a.split.slice(); b.split.forEach((c) => { const k = left.indexOf(c); if (k >= 0) left.splice(k, 1); });
    const columns = Math.max(left.length, b.split.length - (a.split.length - left.length));
    const was = new Map(before.heights); const is = new Map(heightsOf(''));
    const sized = [...new Set([...was.keys(), ...is.keys()])].filter((k) => LAYOUT_PREF.exec(k)[1] === 'height' && was.get(k) !== is.get(k));
    return widgets + columns + sized.length;
  }
  /** Call after a change made by hand while editing. */
  function noteHandEdit() {
    if (!ui.editing || ownLayout() || !baseline) return;
    const tab = view(); const list = arranged();
    if (editSize(baseline) < BIG_EDIT) { if (!baseline.had) setArranged(list.filter((t) => t !== tab)); return; }
    if (!list.includes(tab)) setArranged([...list, tab]);
    // Only tabs that still show the shared layout have anything to lose.
    const others = list.filter((t) => t !== tab && !S().tabLayouts[t] && S().leagues.concat('home').includes(t));
    if (!others.length || baseline.warned) return;
    baseline.warned = true;
    const before = baseline;
    setTimeout(() => { if (baseline === before && view() === tab) layoutWarning(before, others.map((t) => (t === 'home' ? 'My Sports' : LG(t).short)).join(' and ')); }); // after the change's own message, which it replaces
  }
  /** Says the edits reach other tabs, and offers to take them back or to keep them to this tab. It stays apart from the
      Undo messages of single changes, which would otherwise replace it. */
  function layoutWarning(before, others) {
    dismissWarning();
    const clearUndos = () => document.querySelectorAll('.toast:not(.alert-toast):not(.main-toast):not(.layout-toast)').forEach((x) => x.remove());
    clearUndos();
    const tab = before.tab;
    const el = document.createElement('div');
    el.className = 'toast layout-toast'; el.setAttribute('role', 'alert'); el.dataset.tab = tab;
    const txt = document.createElement('span'); txt.textContent = `This layout is shared, so these changes also replace what you arranged on ${others}.`;
    const button = (label, act) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-btn'; b.textContent = label;
      b.addEventListener('click', () => { el.remove(); act(); });
      return b;
    };
    const restore = () => { // the shared layout and its heights, as before this tab's edits
      HP.settings.set({ widgetPrefs: withHeights('', before.heights) });
      HP.settings.set({ layout: JSON.parse(before.layout) });
    };
    const done = (own) => { clearUndos(); if (own || !before.had) setArranged(arranged().filter((t) => t !== tab)); rebaseEdits(); renderLayout(); renderEditTray(); renderDrawer(); };
    el.append(txt, button('Undo', () => { restore(); done(false); }), button(`Own layout for ${tabName()}`, () => {
      // This tab keeps what is on screen; the others get back what they had.
      const sizes = heightsOf('').map(([k, v]) => [`${k}:${tab}`, v]);
      HP.settings.set({ tabLayouts: Object.assign({}, S().tabLayouts, { [tab]: copyLayout() }), widgetPrefs: withHeights(tab, sizes) });
      restore(); done(true);
    }), button('✕', () => {}));
    el.lastChild.setAttribute('aria-label', 'Dismiss');
    document.body.appendChild(el);
    document.body.style.setProperty('--layout-toast-h', `${el.offsetHeight}px`);
    setTimeout(() => el.remove(), 20000);
  }

  /** Put a widget across the very top or bottom of the page. A one-column section already there takes it; otherwise
      it gets its own. A layout that has all the sections it can keep puts it in that end section instead. */
  function addAtEnd(L, id, at) {
    const top = at === 'top';
    let sec = L[top ? 0 : L.length - 1];
    if (!sec || (sec.cols !== '1' && L.length < HP.MAX_SECTIONS)) { sec = { cols: '1', items: [[]] }; if (top) L.unshift(sec); else L.push(sec); }
    if (top) sec.items[0].unshift(id);
    else rowAt(sec, rowsOf(sec).length - 1)[0].push(id);
  }

  /** Controls on each widget while editing. */
  function editBar(id, full) {
    const n = HP.esc(wname(id)); const k = HP.esc(id);
    return `<div class="edit-bar"><button class="edit-handle" data-move="${k}" aria-label="Move ${n} (arrow keys)" title="Drag to move, or use the arrow keys">${HP.icon('drag')}</button><b>${n}</b>
      <span class="right"><button class="icon-btn sm" data-act="widget-opts" data-id="${k}" aria-expanded="${ui.optsOpen === id}" aria-label="${n} options" title="Options">${HP.icon('tune')}</button><button class="icon-btn sm" data-act="widget-width" data-id="${k}" aria-pressed="${full}" aria-label="${full ? `Fit ${n} to a column` : `Show ${n} full width`}" title="${full ? 'Fit to a column' : 'Full width'}">${HP.icon(full ? 'shrink' : 'expand')}</button>
      ${HP.MULTI_WIDGETS.includes(typeOf(id)) ? `<button class="icon-btn sm" data-act="widget-copy" data-id="${k}" aria-label="Duplicate ${n}" title="Duplicate: add a copy with its own settings">${HP.icon('copy')}</button>` : ''}<button class="icon-btn sm" data-act="widget-hide" data-id="${k}" aria-label="Remove ${n}" title="${id === typeOf(id) ? 'Remove from the page (add it back from Add widget)' : 'Remove this copy from the page'}">${HP.icon('close')}</button></span></div>${ui.optsOpen === id ? `<div class="w-opts">${widgetOptions(id)}</div>` : ''}`;
  }
  /* --- widget height: drag a card's bottom edge while editing --- */
  const SNAP = 18, STEP = 40;
  /** What a layout remembers about a card: its height, and where Full width / Fit to a column last had it (`wideAt`, `fitAt`).
      A tab with its own layout keeps its own (`<id>.height:<tab>`); the others share `<id>.height`. */
  const layoutKey = (id, name) => (ownLayout() ? `${id}.${name}:${view()}` : `${id}.${name}`);
  const heightKey = (id) => layoutKey(id, 'height');
  const heightPref = (id) => pref(heightKey(id), '');
  /** Mark a card with its saved height. 'row' is settled by fillRows once its neighbours are known. */
  function applySize(el) {
    const id = el.dataset.w; const h = W[id].bare ? '' : heightPref(id);
    delete el.dataset.h; el.style.removeProperty('--wh');
    if (h === 'row') el.dataset.h = 'row';
    else if (h) { el.dataset.h = 'px'; el.style.setProperty('--wh', `${h}px`); }
  }
  /** "Match the row" only means something beside a column that sets the row's height; without one the card keeps its own. */
  function fillRows(row) {
    const cols = [...row.children];
    const sets = (col) => !!col.querySelector(':scope > [data-w]:not([data-h="row"])');
    cols.forEach((col, i) => {
      const beside = cols.some((c, j) => j !== i && sets(c));
      col.querySelectorAll(':scope > [data-h="row"]').forEach((el) => { if (!beside) delete el.dataset.h; });
      col.classList.toggle('col-fill', !!col.querySelector(':scope > [data-h="row"]'));
    });
  }
  const sizeLabel = (id) => { const h = heightPref(id); return h === 'row' ? 'matches its row' : h ? `${h} pixels` : 'automatic'; };
  const resizeHandle = (id) => `<button type="button" class="rs-handle" data-resize="${HP.esc(id)}" aria-label="Height of ${HP.esc(wname(id))}: ${HP.esc(sizeLabel(id))}. Up and down arrow keys change it, Home makes it automatic." title="Drag to change height. Double-click for automatic."><span class="rs-tag" hidden></span></button>`;
  /** Heights the card can snap to: its own, the foot of each card in the other columns, and the foot of the row. `h` is where the
      target is on screen now; a card's header and the edit bar differ, so `save` is the height that lines up once editing is over. */
  function snapTargets(el) {
    const col = el.parentElement;
    const others = [...col.parentElement.children].filter((c) => c !== col).flatMap((c) => [...c.querySelectorAll(':scope > [data-w]:not([data-h="row"])')]);
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      const feet = others.map((o) => o.getBoundingClientRect().bottom - top);
      const was = { h: el.dataset.h, wh: el.style.getPropertyValue('--wh') };
      const list = el.querySelector('.sched-list'); // its own height is with the usual games, not the ones a set height shows
      delete el.dataset.h; if (list) fitSchedule(list);
      const own = el.getBoundingClientRect().height;
      if (was.h) el.dataset.h = was.h;
      if (was.wh) el.style.setProperty('--wh', was.wh);
      if (list) fitSchedule(list);
      return { own, feet };
    };
    const edit = measure();
    document.body.classList.remove('editing'); document.body.classList.add('measuring');
    const viewed = measure();
    document.body.classList.remove('measuring'); document.body.classList.add('editing');
    const targets = others.map((o, i) => ({ h: edit.feet[i], save: String(Math.round(viewed.feet[i])), name: wname(o.dataset.w) }));
    const own = { h: edit.own, save: '', name: '' };
    const tallest = targets.reduce((a, b) => (!a || b.h > a.h ? b : a), null);
    // "Match the row" fills what is left of the column, so it only means the foot of the row for the column's last card.
    const last = !el.nextElementSibling;
    return (tallest && last ? [{ h: tallest.h, save: 'row', name: tallest.name }, own] : [own]).concat(targets)
      .filter((t) => (t.h >= HP.MIN_HEIGHT || t === own) && t.h <= HP.MAX_HEIGHT);
  }
  /** The card's automatic height, when that is under the least height that can be set. Below that least height such a card is
      automatic again, so a press or a small drag never makes it taller, and there is always a way back. */
  const shortOwn = (targets) => targets.find((t) => t.save === '' && t.h < HP.MIN_HEIGHT);
  /** `h` pixels, pulled to the nearest target within reach. Targets listed first win a tie. */
  function snapHeight(targets, h) {
    const short = shortOwn(targets);
    if (short && h < HP.MIN_HEIGHT) return { h: short.h, value: '', name: '' };
    const near = targets.filter((t) => Math.abs(t.h - h) <= SNAP).sort((a, b) => Math.round(Math.abs(a.h - h)) - Math.round(Math.abs(b.h - h)))[0];
    if (near) return { h: near.h, value: near.save, name: near.name };
    const px = Math.round(Math.min(HP.MAX_HEIGHT, Math.max(HP.MIN_HEIGHT, h)));
    return { h: px, value: String(px), name: null };
  }
  function previewHeight(el, h) {
    el.dataset.h = 'px'; el.style.setProperty('--wh', `${h}px`);
    el.parentElement.classList.remove('col-fill');
  }
  function saveHeight(id, value) {
    const changed = String(heightPref(id)) !== String(value);
    if (value) setPref(heightKey(id), value); else clearPref(heightKey(id));
    if (changed) noteHandEdit();
    renderLayout();
    const b = document.querySelector(`[data-resize="${CSS.escape(id)}"]`); if (b) b.focus({ preventScroll: true });
  }
  let resizing = null;
  function startResize(e) {
    const handle = e.target.closest('[data-resize]'); if (!handle || e.button > 0 || resizing) return;
    e.preventDefault();
    handle.focus({ preventScroll: true });
    const el = handle.closest('[data-w]'); const id = el.dataset.w;
    const targets = snapTargets(el);
    const grab = e.clientY - el.getBoundingClientRect().bottom;
    const startY = e.clientY;
    const tag = handle.querySelector('.rs-tag');
    let pick = null;
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!pick && Math.abs(ev.clientY - startY) < 3) return; // a click is not a drag
      pick = snapHeight(targets, ev.clientY - grab - el.getBoundingClientRect().top);
      previewHeight(el, pick.h);
      el.classList.toggle('snapped', pick.name !== null);
      tag.hidden = false;
      tag.textContent = pick.value === '' ? 'Automatic height' : pick.name !== null ? `Level with ${pick.name}` : `${pick.value} px`;
      if (ev.clientY > window.innerHeight - 30) window.scrollBy(0, 12);
    };
    const end = (ev) => {
      if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return; // another finger
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); window.removeEventListener('keydown', esc, true);
      resizing = null; document.body.classList.remove('resizing'); el.classList.remove('snapped'); tag.hidden = true;
      if (!pick) return;
      if (ev.type === 'pointerup') saveHeight(id, pick.value); else renderLayout();
    };
    const esc = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); end(ev); } };
    resizing = end; document.body.classList.add('resizing');
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); window.addEventListener('keydown', esc, true);
  }
  function keyResize(e) {
    const handle = e.target.closest && e.target.closest('[data-resize]'); if (!handle) return;
    const dir = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!dir && e.key !== 'Home') return;
    e.preventDefault();
    const el = handle.closest('[data-w]'); const id = el.dataset.w;
    if (!dir) { saveHeight(id, ''); return; }
    const now = el.getBoundingClientRect().height;
    // A step that would pass a target stops on it.
    const targets = snapTargets(el);
    const passed = targets.filter((t) => (t.h - now) * dir > 1 && (t.h - now) * dir <= STEP).sort((a, b) => (a.h - b.h) * dir)[0];
    // Up from the least height, or from automatic, leaves a short card automatic rather than growing it.
    if (!passed && dir < 0 && shortOwn(targets) && now + dir * STEP < HP.MIN_HEIGHT) { saveHeight(id, ''); return; }
    saveHeight(id, passed ? passed.save : String(Math.round(Math.min(HP.MAX_HEIGHT, Math.max(HP.MIN_HEIGHT, now + dir * STEP)))));
  }
  const LAYOUT_PREF = /\.(height|wideAt|fitAt)(:|$)/;
  /** The saved heights and places of one layout: the tab's own (`tab` is its id), or the shared one (''). */
  const heightsOf = (tab) => Object.entries(S().widgetPrefs).filter(([k]) => { const m = LAYOUT_PREF.exec(k); return !!m && k.slice(m.index + m[1].length + 1) === (tab ? `:${tab}` : ''); });
  /** widgetPrefs with those of that layout replaced by `list`, the others left alone. */
  const withHeights = (tab, list) => {
    const old = new Set(heightsOf(tab).map(([k]) => k));
    return Object.assign(Object.fromEntries(Object.entries(S().widgetPrefs).filter(([k]) => !old.has(k))), Object.fromEntries(list));
  };
  const ownTab = () => (ownLayout() ? view() : '');

  /** Controls on each section while editing: its column layout, order and removal. */
  function sectionBar(si, sec, count) {
    const n = si + 1;
    const opts = LAYOUTS.map(([v, l]) => `<button class="lay-opt" data-act="section-cols" data-s="${si}" data-v="${v}" aria-pressed="${sec.cols === v}" aria-label="${l}" title="${l}"><span class="lay-ico">${v.split('-').map((x) => `<i style="flex:${x === '2' ? 1.65 : 1}"></i>`).join('')}</span></button>`).join('');
    return `<div class="sec-bar"><b>Section ${n}</b><div class="lay-pick" role="group" aria-label="Section ${n} columns">${opts}</div>
      <span class="right"><button class="icon-btn sm" data-act="section-move" data-s="${si}" data-v="-1" ${si === 0 ? 'disabled' : ''} aria-label="Move section ${n} up" title="Move up">${HP.icon('up')}</button>
      <button class="icon-btn sm" data-act="section-move" data-s="${si}" data-v="1" ${si === count - 1 ? 'disabled' : ''} aria-label="Move section ${n} down" title="Move down">${HP.icon('down')}</button>
      <button class="icon-btn sm" data-act="section-remove" data-s="${si}" aria-label="Remove section ${n}" title="Remove section (its widgets are hidden)">${HP.icon('delete')}</button></span></div>`;
  }

  /** Header over each row of a section that has more than one, while editing. */
  function rowBar(si, ri) {
    return `<div class="row-bar"><b>Row ${ri + 1}</b><button class="icon-btn sm" data-act="row-remove" data-s="${si}" data-r="${ri}" aria-label="Remove row ${ri + 1} of section ${si + 1}" title="Remove row (its widgets are removed from the page)">${HP.icon('delete')}</button></div>`;
  }

  const shell = (id) => (W[id].bare
    ? `<section data-w="${HP.esc(id)}"><div data-body>${skeleton(1)}</div></section>`
    : `<section class="card" data-w="${HP.esc(id)}"><div class="card-h"><h2>${HP.esc(W[id].title)}${id.includes('~') ? `<span class="sr-only"> ${HP.esc(id.split('~')[1])}</span>` : ''}</h2><div class="right" data-head></div>${W[id].full ? `<button type="button" class="icon-btn sm" data-act="open-full" data-v="${HP.esc(id)}" aria-label="Open ${HP.esc(fullName(id))} full screen" title="Full screen"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>` : ''}</div><div data-body>${skeleton(W[id].loadingRows || 3)}</div></section>`);

  /** Build the page from the saved sections, reusing widgets that are already rendered. Returns the ids that still need loading. */
  function arrange() {
    const root = $('#layout');
    const existing = {};
    root.querySelectorAll('[data-w]:not(.drag-float)').forEach((el) => { existing[el.dataset.w] = el; });
    const fresh = [];
    const take = (id, full) => {
      let el = existing[id];
      if (el) delete existing[id];
      else { const t = document.createElement('template'); t.innerHTML = shell(id); el = t.content.firstElementChild; fresh.push(id); }
      el.querySelectorAll(':scope > .edit-bar, :scope > .w-opts').forEach((x) => x.remove());
      applyPos(el);
      applyHeader(el);
      applySurface(el);
      applyPad(el);
      applySize(el);
      el.querySelectorAll(':scope > .rs-handle').forEach((x) => x.remove());
      if (ui.editing) {
        el.insertAdjacentHTML('afterbegin', editBar(id, full));
        if (!W[id].bare) el.insertAdjacentHTML('beforeend', resizeHandle(id));
      }
      return el;
    };
    const L = curLayout();
    L.flatMap(secIds).forEach(ensureWidget);
    const frag = document.createDocumentFragment();
    L.forEach((sec, si) => {
      const rows = rowsOf(sec);
      const hasRow = rows.map((row) => row.map((c) => c.some((id) => W[id])));
      if (!ui.editing && !hasRow.some((h) => h.some(Boolean))) return;
      // A column that is empty in every row folds away from all of them, so the rows line up with each other.
      const wide = rows.map((row) => isFullRow(sec, row));
      const used = emptyRow(sec).map((_, ci) => hasRow.some((h, ri) => !wide[ri] && h[ci]));
      const box = document.createElement('div');
      box.className = 'section'; box.dataset.s = si; box.dataset.cols = sec.cols;
      if (ui.editing) box.insertAdjacentHTML('beforeend', sectionBar(si, sec, L.length));
      rows.forEach((items, ri) => {
        if (!ui.editing && !hasRow[ri].some(Boolean)) return;
        // An empty column folds away and the others take its space. Edit mode keeps the same
        // columns, so cards don't change size, and offers empty columns as drop strips below
        // the row, in the same horizontal places the section's layout gives them.
        const all = items.map((_, i) => i);
        const shown = !wide[ri] && used.some(Boolean) ? all.filter((i) => used[i]) : all;
        const drops = ui.editing && !wide[ri] ? all.filter((i) => !shown.includes(i)) : [];
        if (ui.editing && rows.length > 1) box.insertAdjacentHTML('beforeend', rowBar(si, ri));
        const row = document.createElement('div');
        row.className = wide[ri] ? 'sec-cols full-row' : 'sec-cols'; row.dataset.r = ri;
        row.style.gridTemplateColumns = shown.length === 1 ? 'minmax(0, 1fr)' : shown.map((i) => TRACKS[sec.cols][i]).join(' ');
        shown.forEach((ci) => {
          const col = document.createElement('div');
          col.className = 'col'; col.dataset.c = ci; col.dataset.r = ri;
          items[ci].filter((id) => W[id]).forEach((id) => col.appendChild(take(id, sec.cols === '1' || wide[ri])));
          row.appendChild(col);
        });
        fillRows(row);
        box.appendChild(row);
        if (drops.length) {
          const strip = document.createElement('div');
          strip.className = 'sec-drops'; strip.dataset.r = ri;
          strip.style.gridTemplateColumns = TRACKS[sec.cols].join(' ');
          drops.forEach((ci) => {
            const col = document.createElement('div');
            col.className = 'col drop-col'; col.dataset.c = ci; col.dataset.r = ri;
            col.style.gridColumn = String(ci + 1);
            col.dataset.label = `Drop here to start column ${ci + 1}`;
            strip.appendChild(col);
          });
          box.appendChild(strip);
        }
      });
      if (ui.editing && sec.cols !== '1') box.insertAdjacentHTML('beforeend', `<button class="add-row" data-act="row-add" data-s="${si}" ${columnRows(sec).length >= HP.MAX_ROWS ? 'disabled' : ''}>${HP.icon('addrow')} Add a row</button>`);
      frag.appendChild(box);
    });
    if (ui.editing) frag.appendChild(document.createRange().createContextualFragment(`<button class="add-sec" data-act="section-add">${HP.icon('add')} Add a section</button>`));
    root.replaceChildren(frag);
    if (ui.editing && ui.optsOpen) showPicked(root.querySelector(`[data-w="${CSS.escape(ui.optsOpen)}"]`));
    return fresh;
  }

  let sortables = [];
  let sortableRetryAt = 0; let sortableTimer = null; // after a failed load, wait, then ask again
  function bindSortables() {
    if (drag) { endDrag(); document.querySelectorAll('.drag-float').forEach((el) => el.remove()); } // rebuilt mid-drag (Escape)
    sortables.forEach((x) => x.destroy()); sortables = [];
    if (!ui.editing) return;
    if (!window.Sortable) {
      if (Date.now() >= sortableRetryAt) HP.loadScript('vendor/sortable.min.js').then(bindSortables).catch(() => {
        sortableRetryAt = Date.now() + 15000; // arranging with the keyboard still works meanwhile
        clearTimeout(sortableTimer); // nothing else may redraw, so dragging would stay dead until a reload
        sortableTimer = setTimeout(() => { sortableRetryAt = 0; bindSortables(); }, 15000);
      });
      return;
    }
    sortables = [...document.querySelectorAll('#layout .col[data-c]')].map((col) => window.Sortable.create(col, {
      group: 'hp-layout', draggable: '[data-w]', animation: 150,
      ghostClass: 'drag-ghost', chosenClass: 'drag-chosen', forceFallback: true, fallbackClass: 'drag-float',
      delay: 220, delayOnTouchOnly: true, // on a phone, a quick swipe scrolls; press and hold to drag
      filter: 'button:not(.edit-handle), input, select, a', preventOnFilter: false,
      onChoose: (e) => { press = pointOf(e.originalEvent); },
      onStart: (e) => startDrag(e.item.dataset.w),
      // In a section with columns the cards stay where they are during a drag, and a line shows where the drop will go.
      onMove: (e) => !(drag && drag.zone) && !e.to.closest('#layout .section:not([data-cols="1"])'),
      onEnd: (e) => {
        const id = e.item && e.item.dataset.w; const zone = endDrag(e.originalEvent);
        const away = !zone && calledOff(e.item, e.originalEvent);
        setTimeout(() => (zone ? dropInto(id, zone) : away ? saveLayout(copyLayout()) : saveLayoutFromDom(id)), 0);
      },
    }));
  }

  /* In a section with columns, where the pointer is decides what a drop does: above or below a widget makes a new row,
     the side of a row adds a column, and anywhere else joins a column. Sortable only carries the card there; one-column
     sections keep its own reordering. */
  const EDGE = 14, SIDE_EDGE = 36, BAND = 70;
  let drag = null; let press = null; // where the pointer or finger that may start a drag went down
  const pointOf = (e) => { const p = e && e.changedTouches ? e.changedTouches[0] : e; return p && p.clientX !== undefined ? [p.clientX, p.clientY] : null; };
  /** A drag that was cancelled, or let go with no drop line over a section with columns or well outside the section
      Sortable last carried the card into, is off: the card goes back. */
  function calledOff(item, e) {
    if (e && /cancel/.test(e.type)) return true;
    const p = e && e.changedTouches ? e.changedTouches[0] : e; const box = item && item.closest('.section');
    if (!p || p.clientX === undefined || !box) return false;
    const inside = (el, slack) => { const b = el.getBoundingClientRect(); return p.clientX >= b.left - slack && p.clientX <= b.right + slack && p.clientY >= b.top - slack && p.clientY <= b.bottom + slack; };
    if ([...document.querySelectorAll('#layout .section:not([data-cols="1"])')].some((el) => inside(el, 0))) return true;
    return !inside(box, 40);
  }
  /** What a drop of `id` at x, y would do, and the line to draw for it; null where it would change nothing. */
  function dropZone(x, y, id) {
    const L = curLayout();
    const within = (el, slack = 0) => { const b = el.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top - slack && y <= b.bottom + slack; };
    const lineAt = (b, after) => ({ left: b.left, top: after ? b.bottom + 3 : b.top - 9, width: b.width, height: 6 });
    for (const box of document.querySelectorAll('#layout .section:not([data-cols="1"])')) {
      if (!within(box, EDGE)) continue;
      const s = +box.dataset.s; const sec = L[s]; const from = locate(L, id); if (!sec || !from) continue;
      const cardsIn = (col) => [...col.querySelectorAll(':scope > [data-w]:not(.drag-float)')].filter((el) => el.dataset.w !== id);
      const strip = [...box.querySelectorAll(':scope > .sec-drops > .col')].find((col) => within(col));
      if (strip) return { kind: 'stack', s, r: +strip.dataset.r, c: +strip.dataset.c, line: lineAt(strip.getBoundingClientRect(), false) };
      for (const rowEl of box.querySelectorAll(':scope > .sec-cols')) {
        if (!within(rowEl, EDGE)) continue;
        const r = +rowEl.dataset.r; const rr = rowEl.getBoundingClientRect();
        const full = rowEl.classList.contains('full-row');
        const cols = [...rowEl.querySelectorAll(':scope > .col')];
        const wideScreen = window.matchMedia('(min-width: 981px)').matches;
        // Side by side, the column is the one under the pointer. On a narrow screen they stack, so it is the nearest one down.
        const away = (el) => { const b = el.getBoundingClientRect(); return Math.max(b.top - y, y - b.bottom, 0); };
        const col = wideScreen ? cols.find((el) => { const b = el.getBoundingClientRect(); return x >= b.left && x <= b.right; })
          : cols.slice().sort((a, b) => away(a) - away(b))[0];
        const src = from.s === s ? rowAt(sec, from.r) : null;
        const alone = !!src && src.flat().length === 1; // it has a row to itself already
        const wide = isFullRow(L[from.s], rowAt(L[from.s], from.r)); // a full width card stays full width in its new row
        const newRow = (after) => {
          // A column row it leaves empty makes room for the new one.
          if (!wide && columnRows(sec).length - (alone ? 1 : 0) >= HP.MAX_ROWS) return null;
          let c = col && !full ? +col.dataset.c : null;
          if (c === null && !wideScreen) c = src && !wide ? from.c : 0;
          if (c === null) { // beside a full width card, or between columns: the column nearest the pointer
            const mid = (el) => { const b = el.getBoundingClientRect(); return Math.abs(x - (b.left + b.right) / 2); };
            const near = [...box.querySelectorAll(':scope > .sec-cols:not(.full-row) > .col')].sort((a, b) => mid(a) - mid(b))[0];
            const n = ncols(sec.cols);
            c = near ? +near.dataset.c : Math.max(0, Math.min(n - 1, Math.floor(((x - rr.left) / rr.width) * n)));
          }
          // Dropped just beside its own row, in the same column: nothing would change.
          if (alone && (from.r === r || from.r === r + (after ? 1 : -1)) && (wide || from.c === c)) return null;
          return { kind: 'row', s, r, after, c, wide, line: lineAt(rr, after) };
        };
        if (y <= rr.top + 4) return newRow(false);
        if (y >= rr.bottom - 4) return newRow(true);
        // A column beside the widgets in this row, unless they are full width. A folded column is filled first.
        const side = x <= rr.left + SIDE_EDGE ? 'left' : x >= rr.right - SIDE_EDGE ? 'right' : '';
        const shown = cols.map((el) => +el.dataset.c);
        // Alone in its column, and either already outermost on that side or the only card that column has in any row:
        // another column would leave it empty and only change the widths.
        const pointless = !!src && from.r === r && src[from.c].length === 1
          && (from.c === (side === 'left' ? Math.min(...shown) : Math.max(...shown)) || columnRows(sec).every((row) => row === src || !row[from.c].length));
        if (side && !full && !pointless && wideScreen && cols.some((el) => cardsIn(el).length)) {
          const n = ncols(sec.cols); const fill = side === 'left' ? Math.min(...shown) - 1 : Math.max(...shown) + 1;
          const line = { left: side === 'left' ? rr.left - 3 : rr.right - 3, top: rr.top, width: 6, height: rr.height };
          if (fill >= 0 && fill < n) return { kind: 'col', s, r, fill, line };
          if (n < 3) return { kind: 'col', s, r, side, line };
        }
        if (!col) return null;
        const cards = cardsIn(col);
        const card = cards.find((el) => within(el));
        const c = +col.dataset.c;
        // Back where the card already is, which changes nothing.
        const unmoved = (i) => from.s === s && from.r === r && from.c === c && from.i === i;
        if (!card) { // a gap between the column's cards, the space around them, or an empty column
          const next = cards.find((el) => y < el.getBoundingClientRect().top);
          if (unmoved(next ? cards.indexOf(next) : cards.length)) return null;
          if (next) return { kind: 'stack', s, r, c, ref: next.dataset.w, after: false, line: lineAt(next.getBoundingClientRect(), false) };
          const last = cards[cards.length - 1];
          return { kind: 'stack', s, r, c, line: lineAt((last || col).getBoundingClientRect(), !!last) };
        }
        const b = card.getBoundingClientRect();
        const below = y > b.top + b.height / 2;
        if (full) return newRow(below);
        const band = Math.min(b.height * 0.3, BAND);
        const own = from.s === s && from.r === r && from.c === c; // with one other card there, it is already a stack
        if (cards.length === 1 && !own) { // a column that already stacks several keeps taking more
          // Stacked on a narrow screen, only the row's first and last columns have a new row beside them.
          // Where no new row can go, the drop stacks instead.
          const row = y < b.top + band && (wideScreen || col === cols[0]) ? newRow(false)
            : y > b.bottom - band && (wideScreen || col === cols[cols.length - 1]) ? newRow(true) : null;
          if (row) return row;
        }
        if (unmoved(cards.indexOf(card) + (below ? 1 : 0))) return null;
        return { kind: 'stack', s, r, c, ref: card.dataset.w, after: below, line: lineAt(b, below) };
      }
      return null;
    }
    return null;
  }
  function trackDrag(e) {
    if (!drag) return;
    // A scroll moves the page under a still pointer, so the last place is used again. A finger is followed through its
    // touch events: of those on the screen, the one nearest the drag's last place, not a thumb resting elsewhere.
    if (e.type !== 'scroll') {
      if (e.type === 'pointermove' && e.pointerType === 'touch') return;
      const far = (t) => (drag.at ? Math.hypot(t.clientX - drag.at[0], t.clientY - drag.at[1]) : 0);
      const p = e.touches ? [...e.touches].sort((a, b) => far(a) - far(b))[0] : e; if (!p) return;
      drag.at = [p.clientX, p.clientY];
    }
    if (!drag.at) return;
    drag.zone = dropZone(drag.at[0], drag.at[1], drag.id);
    const z = drag.zone; drag.mark.hidden = !z; if (!z) return;
    Object.keys(z.line).forEach((k) => { drag.mark.style[k] = `${z.line[k]}px`; });
    drag.mark.className = `drop-mark drop-${z.kind}`;
    drag.mark.firstChild.textContent = { row: 'New row', col: 'New column', stack: '' }[z.kind];
    drag.mark.firstChild.hidden = z.kind === 'stack';
  }
  function startDrag(id) {
    const mark = document.createElement('div'); mark.className = 'drop-mark'; mark.hidden = true; mark.appendChild(document.createElement('span'));
    document.body.appendChild(mark);
    drag = { id, zone: null, mark, at: press };
    ['pointermove', 'touchmove', 'scroll'].forEach((t) => window.addEventListener(t, trackDrag, true));
  }
  function endDrag(e) {
    ['pointermove', 'touchmove', 'scroll'].forEach((t) => window.removeEventListener(t, trackDrag, true));
    if (!drag) return null;
    const zone = e && /cancel/.test(e.type) ? null : drag.zone;
    drag.mark.remove(); drag = null;
    return zone;
  }
  /** Carry out a drop in a section with columns. */
  function dropInto(id, zone) {
    const L = copyLayout(); const from = locate(L, id); const sec = L[zone.s]; if (!from || !sec) return;
    const rows = rowsOf(sec); const target = rows[zone.r]; if (!target) return;
    const fromRows = from.s === zone.s ? rows : rowsOf(L[from.s]);
    const left = fromRows[from.r];
    left[from.c].splice(from.i, 1);
    if (zone.kind === 'stack') {
      const col = target[zone.c]; const i = zone.ref ? col.indexOf(zone.ref) : -1;
      col.splice(i < 0 ? col.length : i + (zone.after ? 1 : 0), 0, id);
    } else if (zone.kind === 'row') {
      const row = zone.wide ? [[id]] : emptyRow(sec);
      if (!zone.wide) row[zone.c].push(id);
      rows.splice(zone.r + (zone.after ? 1 : 0), 0, row);
    } else if (zone.fill !== undefined) target[zone.fill].push(id);
    else { // the section gets a third column, empty in its other rows
      const end = zone.side === 'left' ? 'unshift' : 'push';
      rows.filter((row) => !isFullRow(sec, row)).forEach((row) => row[end]([]));
      sec.cols = '1-1-1';
      if (zone.side === 'left') shiftPlaces(L, zone.s, id);
      target[zone.side === 'left' ? 0 : 2].push(id);
    }
    // The row it left goes, if that emptied it.
    if (!left.flat().length && !(zone.kind === 'stack' && left === target)) fromRows.splice(fromRows.indexOf(left), 1);
    setRows(sec, rows.length ? rows : [emptyRow(sec)]);
    if (from.s !== zone.s) setRows(L[from.s], fromRows.length ? fromRows : [emptyRow(L[from.s])]);
    if (JSON.stringify(L) !== JSON.stringify(curLayout())) movedByHand(L, id, from);
    saveLayout(pruneSingles(L), { reveal: `[data-w="${id}"]` });
  }

  /** A column added on the left moves the others along, so saved Fit to a column places that point into the section do too. */
  function shiftPlaces(L, s, moved) {
    const here = new Set(secIds(L[s]));
    L.forEach((sec, i) => rowsOf(sec).filter((row) => isFullRow(sec, row)).flat(2).forEach((x) => {
      const key = layoutKey(x, 'fitAt'); const m = x !== moved && readPlace(pref(key, ''));
      if (m && (i === s || [...m.above, ...m.below, ...m.row].some((ref) => here.has(ref)))) setPref(key, JSON.stringify({ ...m, c: Math.min(m.c + 1, 2) }));
    }));
  }
  /** A card moved by hand forgets where Full width and Fit to a column last had it, so they work from where it is now. */
  const forgetWide = (id) => { if (id) ['wideAt', 'fitAt'].forEach((n) => { if (pref(layoutKey(id, n), '')) clearPref(layoutKey(id, n)); }); };

  const readPlace = (saved) => (HP.isPlace(saved) ? JSON.parse(saved) : null);
  /** Where a card sits in its columns, saved when it goes full width so Fit to a column can put it back: the cards `above`
      and `below` it in its column and beside it in its `row`, and its height. Cards of the section that went full width
      before it count too, from what they saved. */
  function columnPlace(L, id, at) {
    const sec = L[at.s]; const col = rowAt(sec, at.r)[at.c];
    const left = rowsOf(sec).filter((row) => isFullRow(sec, row)).flat(2).map((x) => [x, readPlace(pref(layoutKey(x, 'fitAt'), ''))]).filter(([, m]) => m);
    const pick = (now, then) => [...new Set([...now, ...left.filter(([, m]) => then(m)).map(([x]) => x)])].filter((x) => x !== id).slice(0, 3);
    return JSON.stringify({
      c: at.c,
      above: pick(col.slice(0, at.i).reverse(), (m) => m.c === at.c && m.below.includes(id)), // nearest first
      below: pick(col.slice(at.i + 1), (m) => m.c === at.c && m.above.includes(id)),
      row: pick(rowAt(sec, at.r).flat(), (m) => m.row.includes(id)),
      h: heightPref(id), // '' is automatic
    });
  }
  /** Back in a column, a card takes the height it had there. A place saved without one leaves the height alone. */
  const giveHeight = (key, m) => { if (!m || m.h === undefined) return; clearPref(key); if (m.h) setPref(key, m.h); };
  /** Full width inside a section with columns: the card takes a row of its own, above the row it was in if it headed its
      column and below it otherwise. A row it leaves empty is replaced by the new one. */
  function toFullRow(sec, id, at) {
    const rows = rowsOf(sec); const row = rows[at.r];
    row[at.c].splice(at.i, 1);
    if (!row.flat().length) rows.splice(at.r, 1, [[id]]);
    else rows.splice(at.i === 0 ? at.r : at.r + 1, 0, [[id]]);
    setRows(sec, rows);
  }
  /** Fit to a column for a card in a full width row: beside its neighbour in that column, else in the row it shared, else
      in a new row where it is now. With nothing saved it joins the nearest row, in its usual column. */
  function toColumn(sec, id, at, m) {
    const rows = rowsOf(sec); const full = rows[at.r];
    full[0].splice(at.i, 1);
    const here = full[0].length ? at.r + 1 : at.r;
    if (!full[0].length) rows.splice(at.r, 1);
    const n = ncols(sec.cols);
    const c = Math.min(m ? m.c : DEFAULT_COL[typeOf(id)] ?? 1, n - 1);
    const have = rows.filter((row) => !isFullRow(sec, row));
    const beside = (refs, after) => refs.some((ref) => have.some((row) => {
      const i = (row[c] || []).indexOf(ref); if (i < 0) return false;
      row[c].splice(i + after, 0, id); return true;
    }));
    if (m && (beside(m.above, 1) || beside(m.below, 0))) { setRows(sec, rows); return; }
    const shared = m && have.find((row) => row.flat().some((x) => m.row.includes(x)));
    const before = rows.slice(0, here).filter((row) => !isFullRow(sec, row)).pop();
    if (shared) shared[c].push(id);
    else if (!m && before) before[c].push(id);
    else if (!m && have.length) have[0][c].unshift(id);
    else if (have.length >= HP.MAX_ROWS) (before || have[0])[c].push(id);
    else { const row = emptyRow(sec); row[c].push(id); rows.splice(here, 0, row); }
    setRows(sec, rows);
  }

  /** A card moved with the pointer or the arrow keys (`from` is where it was) forgets its old places, and one that lands
      in a full width row takes the automatic height, as with the Full width button. */
  function movedByHand(L, id, from) {
    forgetWide(id);
    const to = locate(L, id);
    const wide = (at, layout) => isFullRow(layout[at.s], rowAt(layout[at.s], at.r));
    if (to && from && wide(to, L) && !wide(from, curLayout())) clearPref(heightKey(id));
  }

  /** After a drag: read the new order from the page. */
  function saveLayoutFromDom(moved) {
    const L = curLayout().map((x) => { const o = { cols: x.cols, items: x.items.map(() => []) }; if (x.more) o.more = x.more.map((r) => r.map(() => [])); return o; });
    document.querySelectorAll('#layout .section').forEach((box) => {
      const sec = L[+box.dataset.s]; if (!sec) return;
      box.querySelectorAll('.col[data-c]').forEach((col) => {
        const row = rowsOf(sec)[+col.dataset.r || 0]; if (!row) return; // that row is gone
        col.querySelectorAll(':scope > [data-w]').forEach((el) => row[+col.dataset.c].push(el.dataset.w));
      });
    });
    if (moved && JSON.stringify(L) !== JSON.stringify(curLayout())) movedByHand(L, moved, locate(curLayout(), moved)); // not for a card put back where it was
    saveLayout(pruneSingles(L));
  }

  /** A selector for the edit control that has focus, so it can be given back after the page is rebuilt. */
  function focusedControl() {
    const el = document.activeElement;
    if (!ui.editing || !el || !el.closest || !el.closest('#layout, #edit-tray') || el !== ui.used) return ''; // only the control just pressed
    // Not onto another Remove button, where a second Enter would delete something else.
    if (el.dataset.act === 'section-remove' || el.dataset.act === 'row-remove') return '#edit-tray [data-act="add-menu"]';
    const keys = ['act', 'id', 's', 'r', 'v', 'at', 'move', 'resize'].filter((k) => el.dataset[k] !== undefined);
    return keys.length ? `${el.closest('#edit-tray') ? '#edit-tray' : '#layout'} ${keys.map((k) => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('')}` : '';
  }
  /** Put focus back on that control if the rebuild dropped it. A control that is gone (a removed card) or now disabled
      (a section at the top) hands over to Add widget, so a keyboard user stays in the edit controls. */
  function restoreFocus(sel) {
    if (!sel || (document.activeElement && document.activeElement !== document.body)) return;
    const el = document.querySelector(`${sel}:not([disabled])`) || document.querySelector('#edit-tray [data-act="add-menu"]');
    if (el) { el.focus({ preventScroll: true }); ui.used = el; }
  }

  /** Rebuild the page from the saved layout. Keeps the reader's place: the page holds its
      height until reloaded widgets have content, so the browser never scrolls back to the top.
      reload: 'none' (only new widgets load), 'all' (refresh in place) or 'skeleton' (clear first). */
  let heightLock = 0;
  function renderLayout(reload = 'none') {
    const root = $('#layout');
    const special = !!ui.page || !!(LG(view()) && LG(view()).special);
    syncScreen();
    document.querySelectorAll('.layout-toast').forEach((x) => {
      if (!special && x.dataset.tab === view()) return;
      x.remove(); if (baseline && baseline.tab === x.dataset.tab) baseline.warned = false;
    });
    if (special) { // drop edit mode quietly: this page has no layout to rearrange
      if (ui.editing) { ui.editing = false; baseline = null; document.body.classList.remove('editing'); syncScreen(); renderEditTray(); }
      if (ui.page) renderBrowse(); else renderSpecial();
      return;
    }
    if (root.dataset.page) { delete root.dataset.page; root.replaceChildren(); }
    const y = window.scrollY;
    root.style.minHeight = `${root.offsetHeight}px`;
    const lock = ++heightLock;
    const focused = focusedControl();
    if (reload === 'skeleton') root.replaceChildren();
    const fresh = arrange();
    $('#foot-weather').hidden = !root.querySelector('[data-w="weather"]'); // Open-Meteo's credit shows only while its data is on the page
    bindSortables();
    renderEditTray();
    restoreFocus(focused);
    if (window.scrollY !== y) window.scrollTo(0, y);
    const ids = reload === 'none' ? fresh : [...root.querySelectorAll('[data-w]')].map((el) => el.dataset.w);
    const release = () => { if (lock === heightLock) root.style.minHeight = ''; };
    // New widgets first show what this browser saved last time, then update from the network.
    showSaved(fresh).then((current) => Promise.all(ids.filter((id) => !current.has(id)).map((id) => refreshWidget(id))))
      .then(release, release);
    setTimeout(release, 8000); // a slow feed shouldn't hold the page open forever
  }

  function renderEditTray() {
    const tray = $('#edit-tray');
    const focused = tray.contains(document.activeElement) ? focusedControl() : '';
    tray.classList.toggle('hidden', !ui.editing);
    if (!ui.editing) { tray.replaceChildren(); ui.addOpen = false; ui.saveOpen = false; return; }
    if (!ownLayout() && (!baseline || baseline.tab !== view())) baseline = sharedNow();
    const typed = $('#tray-preset-name') ? $('#tray-preset-name').value : '';
    const saveMenu = ui.saveOpen ? `<div class="add-menu save-menu" role="dialog" aria-label="Save this layout"><div class="link-form"><input class="input" id="tray-preset-name" type="text" maxlength="40" placeholder="Name this layout" aria-label="Layout name"><button class="btn primary" data-act="preset-save" data-from="tray">Save</button></div></div>` : '';
    const hidden = hiddenWidgets();
    const menu = ui.addOpen ? `<div class="add-menu" role="dialog" aria-label="Add a widget">${hidden.length
      ? hidden.map((id) => `<div class="add-item"><div class="grow"><b>${HP.esc(wname(id))}</b><small>${HP.esc(WINFO[id][1])}</small></div><div class="add-ends">${[['top', 'up', 'Top'], ['bottom', 'down', 'Bottom']].map(([at, icon, l]) => `<button class="btn" data-act="widget-show" data-id="${id}" data-at="${at}" aria-label="Add ${HP.esc(wname(id))} to the ${at}" title="Add to the ${at} of the page">${HP.icon(icon)} <span class="add-l">${l}</span></button>`).join('')}</div></div>`).join('')
      : '<div class="muted" style="padding:6px 4px">Every widget is already on your dashboard.</div>'}</div>` : '';
    tray.innerHTML = `<div class="edit-tray-in"><span class="edit-tip">${HP.icon('drag')} Drag widgets to move them. Drag a bottom edge to resize.</span>
      <span class="edit-acts"><button class="btn" data-act="add-menu" aria-expanded="${!!ui.addOpen}">${HP.icon('add')} Add widget${hidden.length ? ` <small class="count">${hidden.length}</small>` : ''}</button>
      ${layoutChoice() ? `<button class="btn" data-act="tab-layout" aria-pressed="${ownLayout()}" title="${ownLayout() ? `${HP.esc(tabName())} has its own layout. Press to use the shared one again.` : `Every tab shares this layout. Press to give ${HP.esc(tabName())} its own.`}">${ownLayout() ? `Own layout for ${HP.esc(tabName())}` : 'Shared layout'}</button>` : ''}
      <button class="btn" data-act="layout-reset">Reset layout</button>
      <button class="btn" data-act="save-menu" aria-expanded="${!!ui.saveOpen}">Save layout</button>
      <button class="btn primary" data-act="edit-done">${HP.icon('check')} Done</button></span></div>${menu}${saveMenu}`;
    if (typed && $('#tray-preset-name')) $('#tray-preset-name').value = typed;
    restoreFocus(focused);
  }

  function setEditing(on) {
    ui.editing = !!on;
    ui.addOpen = false; ui.optsOpen = null;
    document.body.classList.toggle('editing', ui.editing);
    syncScreen();
    if (ui.editing) dismissWarning(); else baseline = null; // the next edit session compares from its own start
    if (!ui.editing) {
      // Leaving edit mode: empty sections have no use, so drop them.
      const L = trimRows(curLayout().filter((x) => secIds(x).length));
      if (JSON.stringify(L) !== JSON.stringify(curLayout())) writeLayout(L);
    }
    renderLayout();
  }

  /** Arrow keys on a widget's handle: up/down within its column (and on into the next section), left/right across columns. */
  function keyMove(id, key) {
    const L = copyLayout(); const at = locate(L, id); if (!at) return false;
    let { s, r, c, i } = at;
    const nRows = (x) => rowsOf(L[x]).length;
    const col = rowAt(L[s], r)[c];
    if (key === 'ArrowUp') {
      if (i > 0) i--;
      else if (r > 0) { r--; c = Math.min(c, rowAt(L[s], r).length - 1); i = rowAt(L[s], r)[c].length; }
      else if (s > 0) { s--; r = nRows(s) - 1; c = Math.min(c, rowAt(L[s], r).length - 1); i = rowAt(L[s], r)[c].length; } else return false;
    } else if (key === 'ArrowDown') {
      if (i < col.length - 1) i++;
      else if (r < nRows(s) - 1) { r++; c = Math.min(c, rowAt(L[s], r).length - 1); i = 0; }
      else if (s < L.length - 1) { s++; r = 0; c = Math.min(c, rowAt(L[s], r).length - 1); i = 0; } else return false;
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const d = key === 'ArrowLeft' ? -1 : 1;
      if (!rowAt(L[s], r)[c + d]) return false;
      c += d; i = Math.min(i, rowAt(L[s], r)[c].length);
    } else return false;
    // A full width row has one column: remember which one the card came from, and give it back on the way out.
    const wasOne = rowAt(L[at.s], at.r).length === 1; const isOne = rowAt(L[s], r).length === 1;
    if (!wasOne && isOne) ui.keyColumn = { id, c: at.c };
    if (wasOne && !isOne && /Up|Down/.test(key) && ui.keyColumn && ui.keyColumn.id === id) {
      c = Math.min(ui.keyColumn.c, rowAt(L[s], r).length - 1); i = key === 'ArrowUp' ? rowAt(L[s], r)[c].length : 0;
    }
    col.splice(at.i, 1);
    rowAt(L[s], r)[c].splice(i, 0, id);
    movedByHand(L, id, at);
    saveLayout(pruneSingles(L), { focus: id });
    return true;
  }

  /** This layout's card heights, by widget, as saved layouts and share codes hold them. */
  const layoutHeights = () => Object.fromEntries(heightsOf(ownTab()).filter(([k, v]) => LAYOUT_PREF.exec(k)[1] === 'height' && v).map(([k, v]) => [k.slice(0, LAYOUT_PREF.exec(k).index), v]));
  /** "Layout 2" and so on: the first number no saved layout has, so a blank name never replaces one. */
  function freeName(word) {
    const used = new Set(S().layoutPresets.map((p) => p.name.toLowerCase()));
    let n = S().layoutPresets.length + 1;
    while (used.has(`${word} ${n}`.toLowerCase())) n++;
    return `${word} ${n}`;
  }
  /** Put a whole layout on this tab, with an Undo. */
  function useLayout(layout, name, heights) {
    const done = undoable(`Switched to "${name}"`, !!heights, editState());
    const tab = ownTab(); // another arrangement: where cards were in this one means nothing in it
    // A layout saved before heights were kept leaves them as they are.
    const sizes = heights
      ? Object.entries(heights).map(([id, v]) => [heightKey(id), v])
      : heightsOf(tab).filter(([k]) => LAYOUT_PREF.exec(k)[1] === 'height');
    HP.settings.set({ widgetPrefs: withHeights(tab, sizes) });
    writeLayout(HP.cleanLayout(layout));
    rebaseEdits(!ownLayout());
    renderLayout(); renderEditTray(); done();
  }

  /** True, and says so, on a page with no widget layout (Teams, Players, and tabs such as golf): a layout button pressed
      there would change the layout other tabs share, out of sight. */
  function noLayoutPage() {
    if (!ui.page && !(LG(view()) && LG(view()).special)) return false;
    toast(`The ${ui.page ? PAGE_NAME[ui.page] : LG(view()).name} page has no layout of its own`);
    return true;
  }

  const layoutActions = {
    'edit-layout': () => { if (HP.detail && HP.detail.current()) HP.detail.arrange(!HP.detail.arranging()); else setEditing(!ui.editing); },
    'edit-done': () => setEditing(false),
    'reset-pref': (el) => {
      const k = el.dataset.k; const w = el.closest('[data-w]'); clearPref(k);
      if (el.closest('#wfull')) { Promise.resolve(refreshWidget(full.id)).then(() => { const n = document.querySelector('#wfull [data-wpref="' + CSS.escape(k) + '"]'); if (n) n.focus(); }); return; }
      if (w) refreshWidget(w.dataset.w).then(() => { const n = document.querySelector('[data-w="' + CSS.escape(w.dataset.w) + '"] [data-wpref="' + CSS.escape(k) + '"]'); if (n) n.focus(); });
    },
    'widget-opts': (el) => {
      // Swap only the edit bars involved; nothing else on the page moves.
      const prev = ui.optsOpen; const id = el.dataset.id;
      ui.optsOpen = prev === id ? null : id;
      [prev, id].forEach((x) => {
        const sec = x && document.querySelector(`#layout [data-w="${CSS.escape(x)}"]`); if (!sec) return;
        sec.querySelectorAll(':scope > .edit-bar, :scope > .w-opts').forEach((n) => n.remove());
        sec.insertAdjacentHTML('afterbegin', editBar(x, sec.closest('.section').dataset.cols === '1' || !!sec.closest('.full-row')));
      });
      const btn = document.querySelector(`#layout [data-act="widget-opts"][data-id="${CSS.escape(id)}"]`); if (btn) btn.focus({ preventScroll: true });
      showPicked(btn && btn.closest('[data-w]'));
    },
    'links-edit': () => { ui.linksEdit = !ui.linksEdit; refreshWidget('links'); },
    'link-add': addLink,
    'search-menu': (el) => { srchMenu(el.getAttribute('aria-expanded') !== 'true'); },
    'search-pick': (el) => { // this search only: the saved default changes with "Make default" or in the widget's options
      ui.searchEngine = el.dataset.v;
      searchRefresh().then(() => { const b = $('#search-eng'); if (b) b.focus(); });
    },
    'search-default': () => { const e = srchEngine(); setPref('search.engine', e.id); ui.searchEngine = ''; const od = document.querySelector('[data-w="search"] .w-opts [data-wpref="search.engine"]'); if (od) od.value = e.id; searchRefresh().then(() => { const q = $('#search-q'); if (q) q.focus(); }); toast(`${e.name} is now your default search`); },
    'search-reset': () => { const w = Object.assign({}, S().widgetPrefs); delete w['search.engine']; delete w['search.target']; HP.settings.set({ widgetPrefs: w }); ui.searchEngine = ''; searchRefresh(); const o = document.querySelector('[data-w="search"] .w-opts [data-wpref="search.engine"]'); if (o) { o.value = HP.DEFAULT_ENGINE; const t = document.querySelector('[data-w="search"] .w-opts [data-wpref="search.target"]'); if (t) t.value = 'same'; } toast('Search reset'); },
    'weather-search': weatherSearch,
    'weather-pick': (el) => { ui.wxSeq = (ui.wxSeq || 0) + 1; const p = (ui.wxResults || [])[+el.dataset.i]; if (!p) return; HP.settings.set({ weather: p }); HP.weather.forget(); ui.wxEdit = false; ui.wxResults = null; ui.wxMsg = ''; ui.wxQ = ''; refreshWidget('weather').then(() => { const b = document.querySelector('[data-w="weather"] [data-act="weather-change"]'); if (b) b.focus(); }); },
    'weather-change': () => { ui.wxSeq = (ui.wxSeq || 0) + 1; ui.wxEdit = true; ui.wxResults = null; ui.wxMsg = ''; ui.wxQ = ''; refreshWidget('weather').then(() => { const q = $('#weather-q'); if (q) q.focus(); }); },
    'weather-cancel': () => { ui.wxSeq = (ui.wxSeq || 0) + 1; ui.wxEdit = false; ui.wxResults = null; ui.wxMsg = ''; refreshWidget('weather'); },
    'weather-remove': () => { ui.wxSeq = (ui.wxSeq || 0) + 1; HP.settings.set({ weather: null }); HP.weather.forget(); ui.wxEdit = false; ui.wxResults = null; ui.wxMsg = ''; refreshWidget('weather').then(() => { const q = $('#weather-q'); if (q) q.focus(); }); },
    'show-more': (el) => {
      const id = el.dataset.v, key = el.dataset.k, inFull = !!el.closest('#wfull');
      const card = el.closest('[data-w]');
      const widget = inFull ? full.id : card.dataset.w;
      const where = inFull ? '#wfull' : `[data-w="${widget}"]`;
      const rowSel = typeOf(widget) === 'leaders' ? '.ld-row' : 'a.news';
      const had = document.querySelectorAll(`${where} ${rowSel}`).length;
      // After a failure the same press asks again rather than skipping ahead.
      const retry = el.textContent === 'Try again';
      ui.more[id] = { key, n: Math.max(1, moreCount(id, key) + (retry ? 0 : 1)) };
      el.disabled = true;
      refreshWidget(widget).then(() => {
        const rows = document.querySelectorAll(`${where} ${rowSel}`);
        const next = document.querySelector(`${where} [data-act="show-more"]`);
        const first = rows[had] && (rows[had].matches('a') ? rows[had] : rows[had].querySelector('button, a'));
        // Keyboard users carry on from the first thing that was added.
        const target = first || next;
        if (target) target.focus();
        if (el.isConnected) el.disabled = false; // nothing was redrawn (an error elsewhere): let it be pressed again
      });
    },
    'ld-page': (el) => { const inFull = !!el.closest('#wfull'); const id = inFull ? full.id : el.closest('[data-w]').dataset.w; ui.ldPage[`${id}:${inFull ? 'f' : 'c'}`] = Math.max(0, +el.dataset.v || 0); const f = inFull ? '#wfull' : `[data-w="${id}"]`; refreshWidget(id).then(() => { const n = document.querySelector(`${f} [data-act="ld-page"]:not([disabled])`); if (n) n.focus(); }); },
    'weather-unit': (el) => { setPref('weather.unit', el.dataset.v); refreshWidget('weather').then(() => { const b = document.querySelector(`[data-w="weather"] [data-act="weather-unit"][data-v="${el.dataset.v}"]`); if (b) b.focus(); }); },
    'link-remove': (el) => { const l = S().links.slice(); l.splice(+el.dataset.i, 1); if (!l.length) ui.linksEdit = false; HP.settings.set({ links: l }); refreshWidget('links'); },
    'link-move': (el) => { const l = S().links.slice(); const i = +el.dataset.i; const j = i + +el.dataset.v; if (!l[j]) return; [l[i], l[j]] = [l[j], l[i]]; HP.settings.set({ links: l }); refreshWidget('links'); },
    'add-menu': () => { ui.addOpen = !ui.addOpen; ui.saveOpen = false; renderEditTray(); },
    'save-menu': () => { ui.saveOpen = !ui.saveOpen; ui.addOpen = false; renderEditTray(); const i = $('#tray-preset-name'); if (i) i.focus(); },
    'widget-width': (el) => {
      const id = el.dataset.id; const L = copyLayout(); const at = locate(L, id); if (!at) return;
      const sec = L[at.s];
      const flat = L.flatMap(secIds);
      const wideKey = layoutKey(id, 'wideAt'); const fitKey = layoutKey(id, 'fitAt'); const sizeKey = heightKey(id);
      const done = () => saveLayout(pruneSingles(L), { reveal: `[data-w="${id}"]` });
      const take = () => rowAt(sec, at.r)[at.c].splice(at.i, 1);
      if (isFullRow(sec, rowAt(sec, at.r))) { // Fit to a column, within its own section
        const m = readPlace(pref(fitKey, ''));
        toColumn(sec, id, at, m);
        clearPref(fitKey);
        giveHeight(sizeKey, m);
        done(); return;
      }
      if (sec.cols !== '1') { // Full width
        const place = columnPlace(L, id, at);
        const [side, ref] = pref(wideKey, '').split(':');
        clearPref(sizeKey); // a height that suited a column doesn't suit the whole width
        setPref(fitKey, place);
        // Only while that card is still full width on its own, with no other section of columns in between.
        const was = ref && ref !== id ? locate(L, ref) : null;
        const near = !!was && (was.s === at.s || L[was.s].cols === '1') && L.slice(Math.min(was.s, at.s) + 1, Math.max(was.s, at.s)).every((x) => x.cols === '1');
        if (!near) { toFullRow(sec, id, at); done(); return; }
        // It was full width on its own before: back next to the card it sat beside then.
        take();
        // A section left with no cards goes away, rather than sitting empty above the card.
        if (!secIds(sec).length) L.splice(at.s, 1);
        const r = locate(L, ref);
        const pos = side === 'after' ? r.i + 1 : r.i;
        if (L[r.s].cols === '1' && pos > 0 && pos < L[r.s].items[0].length) L[r.s].items[0].splice(pos, 0, id); // inside a stack of full-width cards
        else L.splice(side === 'after' ? r.s + 1 : r.s, 0, { cols: '1', items: [[id]] });
        clearPref(wideKey);
        done(); return;
      }
      // Fit to a column, from a section of its own. Remember the card it sat beside, so full width puts it back there.
      take();
      const m = readPlace(pref(fitKey, ''));
      clearPref(fitKey);
      giveHeight(sizeKey, m);
      const n = flat.indexOf(id);
      setPref(wideKey, flat[n + 1] ? `before:${flat[n + 1]}` : flat[n - 1] ? `after:${flat[n - 1]}` : '');
      // Beside a card it sat next to in a column, if it was saved and is still there.
      if (m && [[m.above, 1], [m.below, 0]].some(([refs, after]) => refs.some((ref) => {
        const p = locate(L, ref); if (!p || p.c !== m.c || L[p.s].cols === '1' || isFullRow(L[p.s], rowAt(L[p.s], p.r))) return false;
        rowAt(L[p.s], p.r)[p.c].splice(p.i + after, 0, id); return true;
      }))) { done(); return; }
      // Else in the row it shared, in its column.
      const shared = m && m.row.map((ref) => locate(L, ref)).find((p) => p && L[p.s].cols !== '1' && !isFullRow(L[p.s], rowAt(L[p.s], p.r)));
      if (shared) { const row = rowAt(L[shared.s], shared.r); row[Math.min(m.c, row.length - 1)].push(id); done(); return; }
      // Else the nearest multi-column section above (at its end), else below (at its top).
      let t = -1, top = false;
      for (let k = at.s - 1; k >= 0 && t < 0; k--) if (L[k].cols !== '1') t = k;
      for (let k = at.s + 1; k < L.length && t < 0; k++) if (L[k].cols !== '1') { t = k; top = true; }
      if (t < 0) { L.splice(at.s + 1, 0, { cols: '2-1', items: [[], []] }); t = at.s + 1; top = true; }
      const row = columnRow(L[t], !top);
      const c = Math.min(DEFAULT_COL[typeOf(id)] ?? 1, row.length - 1);
      top ? row[c].unshift(id) : row[c].push(id);
      done();
    },
    'widget-hide': (el) => {
      if (el.dataset.id === 'weather') { ui.wxSeq = (ui.wxSeq || 0) + 1; ui.wxEdit = false; ui.wxResults = null; ui.wxMsg = ''; } // added back later, it shows the weather again
      const id = el.dataset.id; const L = copyLayout(); const at = locate(L, id); if (!at) return;
      const done = undoable(`${wname(id)} removed`);
      forgetWide(id);
      rowAt(L[at.s], at.r)[at.c].splice(at.i, 1);
      saveLayout(pruneSingles(L)); done();
    },
    'widget-copy': (el) => {
      const from = el.dataset.id; const L = copyLayout(); const at = locate(L, from); if (!at) return;
      // The lowest number no layout uses, so a copy never picks up the choices of one on another tab or in a saved layout.
      // A removed copy keeps its choices until the next visit, so its number is left for Undo.
      const used = new Set([S().layout, ...Object.values(S().tabLayouts), ...S().layoutPresets.map((p) => p.layout)].flatMap((l) => l.flatMap(secIds))
        .concat(Object.keys(S().widgetPrefs).map((k) => k.split('.')[0])));
      let n = 2; while (used.has(`${typeOf(from)}~${n}`) && n < 99) n++;
      const id = `${typeOf(from)}~${n}`; if (used.has(id)) return;
      const wp = Object.assign({}, S().widgetPrefs);
      Object.entries(S().widgetPrefs).forEach(([k, v]) => { if (k.startsWith(`${from}.`) && !/\.(wideAt|fitAt)(:|$)/.test(k)) wp[id + k.slice(from.length)] = v; });
      if (from === 'standings') Object.entries(S().standingsGroup).forEach(([lg, v]) => { wp[`${id}.group:${lg}`] = v; });
      if (Object.keys(wp).length > HP.MAX_WIDGET_PREFS) { toast('No room for another copy'); return; }
      HP.settings.set({ widgetPrefs: wp });
      rowAt(L[at.s], at.r)[at.c].splice(at.i + 1, 0, id);
      saveLayout(L, { reveal: `[data-w="${id}"]`, focus: id });
    },
    'widget-show': (el) => {
      const id = el.dataset.id; const L = copyLayout(); if (locate(L, id)) return;
      ui.addOpen = false;
      if (id === 'clock') {
        // A new clock is a Scoreboard clock with no card behind it.
        // Saved as choices, so a clock someone already has keeps its look; earlier choices win.
        const wp = S().widgetPrefs;
        HP.settings.set({ widgetPrefs: Object.assign({}, HP.NEW_CLOCK, wp) });
      }
      const at = el.dataset.at;
      if (at) addAtEnd(L, id, at);
      else {
        // Added by the app itself (My players): fill the shortest column on the page, so it closes a gap instead of making one.
        let best = null;
        document.querySelectorAll('#layout .section:not([data-cols="1"]) .sec-cols:not(.full-row) > .col[data-c]').forEach((col) => { // a folded-away column stays folded
          const h = col.querySelector('[data-w]') ? col.getBoundingClientRect().height : 0; // an empty column wins
          if (!best || h < best.h - 1) best = { h, s: +col.closest('.section').dataset.s, r: +col.dataset.r || 0, c: +col.dataset.c };
        });
        if (best && L[best.s]) rowAt(L[best.s], best.r)[best.c].push(id);
        else L.push({ cols: '1', items: [[id]] });
      }
      saveLayout(L, el.dataset.quiet ? { auto: true } : { reveal: `[data-w="${id}"]` });
    },
    'section-cols': (el) => {
      const L = copyLayout(); const sec = L[+el.dataset.s]; if (!sec) return;
      const n = ncols(el.dataset.v);
      const refit = (items) => {
        const next = Array.from({ length: n }, (_, i) => (items[i] || []).slice());
        items.slice(n).forEach((c) => next[n - 1].push(...c)); // fewer columns: the extras join the last one
        return next;
      };
      // Every row takes the new layout, and full width rows stay full width. One column has no rows: they stack into it.
      // Cards in a column that is going, or full width rows that One column folds in.
      const merges = columnRows(sec).some((row) => row.slice(n).some((c) => c.length)) || (n === 1 && sec.cols !== '1' && rowsOf(sec).some((row) => isFullRow(sec, row)));
      const done = merges ? undoable('Columns merged') : null;
      const rows = rowsOf(sec).map((row) => (n > 1 && isFullRow(sec, row) ? row : refit(row)));
      if (sec.cols === '1' || n === 1) secIds(sec).forEach(forgetWide); // their old places no longer exist
      sec.cols = el.dataset.v;
      if (n === 1) { sec.items = [rows.flatMap((r) => r[0])]; delete sec.more; } else setRows(sec, rows);
      saveLayout(L); if (done) done();
    },
    'section-move': (el) => {
      const L = copyLayout(); const a = +el.dataset.s; const b = a + +el.dataset.v;
      if (!L[a] || !L[b]) return;
      [L[a], L[b]] = [L[b], L[a]];
      const had = document.activeElement === el;
      saveLayout(L, { reveal: `#layout .section[data-s="${b}"]` });
      if (had) { // focus goes with the section; at either end that arrow is disabled, so take the other one
        const bar = `#layout [data-act="section-move"][data-s="${b}"]`;
        const next = document.querySelector(`${bar}[data-v="${el.dataset.v}"]:not([disabled])`) || document.querySelector(`${bar}:not([disabled])`);
        if (next) next.focus({ preventScroll: true });
      }
    },
    'section-remove': (el) => {
      const L = copyLayout(); const a = +el.dataset.s; if (!L[a]) return;
      const n = secIds(L[a]).length;
      const done = undoable(n ? `Section removed. ${n} widget${n === 1 ? '' : 's'} hidden` : 'Section removed');
      secIds(L[a]).forEach(forgetWide);
      L.splice(a, 1);
      saveLayout(L); done();
    },
    'section-add': () => {
      const L = copyLayout(); L.push({ cols: '2-1', items: [[], []] });
      saveLayout(L, { reveal: `#layout .section[data-s="${L.length - 1}"]` });
    },
    'row-add': (el) => {
      const L = copyLayout(); const sec = L[+el.dataset.s]; if (!sec || sec.cols === '1' || columnRows(sec).length >= HP.MAX_ROWS) return;
      sec.more = [...(sec.more || []), emptyRow(sec)];
      saveLayout(L, { reveal: `#layout .section[data-s="${el.dataset.s}"] .sec-cols[data-r="${rowsOf(sec).length - 1}"]` });
    },
    'row-remove': (el) => {
      const L = copyLayout(); const sec = L[+el.dataset.s]; const r = +el.dataset.r; if (!sec || r >= rowsOf(sec).length || rowsOf(sec).length < 2) return;
      const ids = rowAt(sec, r).flat(); const n = ids.length;
      const done = undoable(n ? `Row removed. ${n} widget${n === 1 ? '' : 's'} removed` : 'Row removed');
      ids.forEach(forgetWide);
      const rows = rowsOf(sec); rows.splice(r, 1);
      sec.items = rows[0]; if (rows.length > 1) sec.more = rows.slice(1); else delete sec.more;
      saveLayout(L); done();
    },
    'layout-reset': () => {
      if (noLayoutPage()) return;
      const tab = ownTab(); const heights = heightsOf(tab); const before = copyLayout(); const at = view(); const edits = editState();
      ui.addOpen = false;
      const sizes = Object.entries(HP.NEW_HEIGHTS).map(([id, v]) => [`${id}.height${tab ? `:${tab}` : ''}`, v]);
      // Looks are shared by every tab, so a tab's own reset only makes sure of the clock's. A look someone already chose stays.
      const look = tab ? HP.NEW_CLOCK : HP.NEW_LOOK;
      const added = Object.keys(look).filter((k) => !(k in S().widgetPrefs)); // for Undo
      HP.settings.set({ widgetPrefs: Object.assign({}, look, withHeights(tab, sizes)) });
      saveLayout(HP.settings.defaultLayout(tab), { whole: true });
      toast('Layout reset', () => {
        if (view() !== at) return;
        const prefs = withHeights(tab, heights);
        added.forEach((k) => { delete prefs[k]; });
        HP.settings.set({ widgetPrefs: prefs }); writeLayout(before); restoreEdits(edits); renderLayout(); renderEditTray();
      }, 'Undo', true);
    },
    'tab-layout': () => {
      ui.addOpen = false;
      rebaseEdits();
      if (ownLayout()) {
        // Back to the shared layout. Keep the tab's layout in the toast's Undo.
        const mine = copyLayout(); const tab = view();
        const t = Object.assign({}, S().tabLayouts); delete t[tab];
        const heights = heightsOf(tab);
        HP.settings.set({ tabLayouts: t, widgetPrefs: withHeights(tab, []) });
        toast(`${tabName()} uses the shared layout again`, () => { HP.settings.set({ tabLayouts: Object.assign({}, S().tabLayouts, { [tab]: mine }), widgetPrefs: withHeights(tab, heights) }); if (view() === tab) renderLayout(); renderEditTray(); renderDrawer(); }, 'Undo', true);
      } else {
        const heights = heightsOf('').map(([k, v]) => [`${k}:${view()}`, v]);
        HP.settings.set({ tabLayouts: Object.assign({}, S().tabLayouts, { [view()]: copyLayout() }), widgetPrefs: withHeights(view(), heights) }); // starts as a copy of the shared layout
        const tab = view();
        toast(`${tabName()} now has its own layout`, () => { const t = Object.assign({}, S().tabLayouts); delete t[tab]; HP.settings.set({ tabLayouts: t, widgetPrefs: withHeights(tab, []) }); if (view() === tab) renderLayout(); renderEditTray(); renderDrawer(); }, 'Undo', true);
      }
      renderLayout(); renderEditTray(); renderDrawer();
    },
    'preset-save': (el) => {
      const tray = !!el && el.dataset.from === 'tray';
      const input = $(tray ? '#tray-preset-name' : '#preset-name'); const name = ((input && input.value) || '').trim().slice(0, 40) || freeName('Layout');
      const rest = S().layoutPresets.filter((p) => p.name.toLowerCase() !== name.toLowerCase()); // the same name replaces
      if (rest.length >= HP.MAX_PRESETS) { toast(`You can keep up to ${HP.MAX_PRESETS} presets`); return; }
      HP.settings.set({ layoutPresets: [...rest, { name, layout: HP.cleanLayout(copyLayout()), heights: layoutHeights() }] });
      toast(`Saved the layout as "${name}"`); renderDrawer();
      if (tray) { ui.saveOpen = false; if (input) input.value = ''; renderEditTray(); const b = document.querySelector('#edit-tray [data-act="save-menu"]'); if (b) b.focus(); }
    },
    'preset-use': (el) => {
      const p = S().layoutPresets[+el.dataset.i]; if (!p || noLayoutPage()) return;
      useLayout(p.layout, p.name, p.heights);
    },
    'preset-delete': (el) => {
      const list = S().layoutPresets.slice(); const [gone] = list.splice(+el.dataset.i, 1); if (!gone) return;
      HP.settings.set({ layoutPresets: list });
      toast(`Deleted "${gone.name}"`, () => { HP.settings.set({ layoutPresets: [...S().layoutPresets, gone].slice(0, HP.MAX_PRESETS) }); renderDrawer(); });
      renderDrawer();
      // Never onto another ✕: a second Enter would delete that layout too, and this one's Undo would go with the message.
      const next = $(`#drawer [data-act="preset-use"][data-i="${Math.min(+el.dataset.i, list.length - 1)}"]`) || $('#preset-name');
      if (next) next.focus();
    },
    'preset-share': (el) => {
      const p = el.dataset.i === 'now' ? { name: '', layout: copyLayout(), heights: layoutHeights() } : S().layoutPresets[+el.dataset.i]; if (!p) return;
      ui.shareCode = HP.layoutCode(p.name, p.layout, p.heights);
      renderDrawer();
      const fold = $('#layout-share'); if (fold) fold.open = true; // the code is inside it
      const box = $('#share-code'); if (box) { box.focus(); box.select(); box.scrollIntoView({ block: 'nearest' }); }
      copyText(ui.shareCode, () => toast('Layout code copied'), () => {}); // the code is selected, ready to copy by hand
    },
    'preset-import': () => {
      const box = $('#import-code'); const got = HP.readLayoutCode(box && box.value);
      if (!got) { toast("That isn't a HomePlate layout code"); return; }
      const name = got.name || freeName('Shared layout');
      const rest = S().layoutPresets.filter((p) => p.name.toLowerCase() !== name.toLowerCase()); // the same name replaces
      if (rest.length >= HP.MAX_PRESETS) { toast(`You can keep up to ${HP.MAX_PRESETS} presets`); return; }
      HP.settings.set({ layoutPresets: [...rest, { name, layout: got.layout, heights: got.heights }] });
      toast(`Added "${name}" to your presets`); renderDrawer();
    },
    'fx-preview': (el) => { loadFx().then(() => HP.fx.preview(el.dataset.v)).catch(() => toast("Couldn't load the celebrations. Try again.")); },
    'drawer-jump': (el) => { const t = document.getElementById(el.dataset.v); if (t) t.scrollIntoView({ block: 'start', behavior: scrollBehavior() }); },
    'install': async () => {
      await HP.install.prompt(); // the browser shows its own dialog
      refreshHome();
    },
    'copy-home': () => {
      const url = HP.install.homeUrl();
      const done = () => toast('Address copied');
      const fail = () => toast(`Copy this address: ${url}`);
      copyText(url, done, fail);
    },
    'open-feedback': (el) => {
      openDrawer(el);
      const body = $('#drawer-b');
      body.scrollTop += $('#d-feedback').getBoundingClientRect().top - body.getBoundingClientRect().top;
      $('#d-feedback a').focus({ preventScroll: true }); // the next Tab stays among the feedback links
    },
    'copy-feedback': () => {
      const done = () => toast('Address copied');
      const fail = () => toast(`Copy this address: ${FEEDBACK_EMAIL}`);
      copyText(FEEDBACK_EMAIL, done, fail);
    },
    'drawer-rearrange': () => { closeDrawer(); const r = HP.detail && HP.detail.current(); if (r) { if (r.kind === 'team' || r.kind === 'player') HP.detail.arrange(true); else toast('This page has no layout to rearrange'); return; } if (noLayoutPage()) return; setEditing(true); window.scrollTo({ top: 0 }); },
  };

  document.addEventListener('pointerdown', startResize);
  document.addEventListener('dblclick', (e) => { const h = e.target.closest('[data-resize]'); if (h) saveHeight(h.dataset.resize, ''); });
  document.addEventListener('keydown', keyResize);
  document.addEventListener('keydown', (e) => {
    const h = e.target.closest && e.target.closest('.edit-handle');
    if (h && ui.editing && /^Arrow/.test(e.key) && keyMove(h.dataset.move, e.key)) e.preventDefault();
  });

  /** Keyboard: [ and ] move to the previous and next tab. Plain keys only (no Ctrl, Cmd or Alt, so browser and screen reader shortcuts keep working),
      and not while typing in a field or while a panel is open. It clicks the tab, so the address and the saved view change like a click would. */
  document.addEventListener('keydown', (e) => {
    if ((e.key !== '[' && e.key !== ']') || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || e.repeat) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    if (welcomeOn() || ui.editing || $('#gsearch').open || $('#themes').open || $('#move').open || $('#picker').classList.contains('on') || $('#drawer').classList.contains('on') || !$('#board').hidden || !$('#wfull').hidden) return;
    const tabs = [...document.querySelectorAll('#tabs [data-act="view"]')];
    if (tabs.length < 2) return;
    const i = tabs.findIndex((b) => b.hasAttribute('aria-current'));
    const next = tabs[(Math.max(i, 0) + (e.key === ']' ? 1 : tabs.length - 1)) % tabs.length];
    e.preventDefault();
    next.click();
  });

  /** Marks a widget whose content may be out of date: 'updating' (saved data on screen while
      new data loads), 'offline' (the update failed, so saved data stays) or '' (current). */
  function setStale(sec, state) {
    if (state) sec.dataset.stale = state; else sec.removeAttribute('data-stale');
    const body = sec.querySelector('[data-body]');
    if (body) { if (state === 'updating') body.setAttribute('aria-busy', 'true'); else body.removeAttribute('aria-busy'); }
  }

  /** Fill new widgets from data saved in this browser, before any network request (all at
      once, in microseconds). Returns the ids whose saved data is still current, which need
      no network refresh. One widget failing never stops the others. */
  async function showSaved(ids, token = ui.token) {
    const current = new Set();
    await Promise.all(ids.map(async (id) => {
      try {
        const sec = document.querySelector(`[data-w="${id}"]`);
        if (!sec || !W[id]) return;
        const seq = ui.seq[id] || 0;
        const head = sec.querySelector('[data-head]');
        if (head && W[id].head) { const h = W[id].head(); if (head._sig !== h) { swap(head, h); head._sig = h; } } // untouched when unchanged, so a focused button stays focused
        const r = await HP.cache.fromSaved((run) => W[id].body(run));
        if (token !== ui.token || seq !== (ui.seq[id] || 0) || !document.body.contains(sec)) return;
        // Nothing saved for part of it could make a widget say "no games" when there are some,
        // so it keeps its loading placeholder, unless it copes with missing pieces itself
        // (partialOk) and has at least some saved data to show.
        if (r.value === undefined || (r.missing && !(W[id].partialOk && r.found))) return;
        sec.querySelector('[data-body]').innerHTML = r.value;
        HP.tables.enhance(sec);
        if (typeOf(id) === 'schedule') watchSchedule(sec);
        if (id === 'myteams') watchHeroes(sec);
        if (r.old || r.missing) setStale(sec, 'updating');
        else { current.add(id); if (id === 'games') [...ui.expanded].forEach((k) => loadDetail(k)); }
      } catch (e) { current.delete(id); }
    }));
    return current;
  }

  /** Before a redraw inside `root`: returns a function that puts keyboard focus back on the same control. A team can be named
      more than once (each bracket round it reaches), so it is the same one of the matches. */
  function holdFocus(root) {
    const f = document.activeElement;
    if (!f || f === root || !root.contains(f)) return () => {};
    const sel = f.id ? `#${CSS.escape(f.id)}` : ['wpref', 'nav', 'act', 'id', 'v', 'k', 'tip', 'tsort', 'key'].filter((k) => f.dataset[k] !== undefined).map((k) => `[data-${k}="${CSS.escape(f.dataset[k])}"]`).join('');
    if (!sel) return () => {};
    const i = [...root.querySelectorAll(sel)].indexOf(f);
    return () => { const n = root.querySelectorAll(sel)[i]; if (n) n.focus({ preventScroll: true }); };
  }
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** A short entrance for something a press just brought on screen (never for a live refresh). */
  function enter(el, from = { opacity: 0 }) {
    if (el && el.animate && !reducedMotion()) el.animate([from, { opacity: 1, translate: '0 0' }], { duration: 150, easing: 'ease-out' });
  }
  /* A score that changed between two draws of the same game is highlighted. A change is remembered for as long as the
     highlight runs, since a second redraw follows close behind the first. */
  const SCORED_MS = 2400; // the length of the `scored` animation in style.css
  const scoredAt = new Map(); // game and side -> { score, at }
  const gameEls = (box) => [...box.querySelectorAll('.game-main, .bt[data-g]')];
  const scoresIn = (box) => new Map(gameEls(box).map((el) => [el.dataset.id || el.dataset.g, [...el.querySelectorAll('.sc')].map((x) => x.textContent)]));
  function markScores(box, before) {
    gameEls(box).forEach((el) => {
      const game = el.dataset.id || el.dataset.g; const was = before.get(game); const now = Date.now();
      el.querySelectorAll('.sc').forEach((x, i) => {
        const key = `${game}:${i}`; const score = x.textContent; let hit = scoredAt.get(key);
        if (was && /^\d/.test(was[i]) && /^\d/.test(score) && was[i] !== score && (!hit || hit.score !== score)) scoredAt.set(key, (hit = { score, at: now }));
        if (!hit || hit.score !== score || now - hit.at >= SCORED_MS) return;
        x.classList.add('scored'); x.style.animationDelay = `${hit.at - now}ms`; // carries on where the last draw left it
      });
    });
  }
  /** Draw a widget's HTML into `box`, keeping focus. Standings also refreshes during the playoffs, so an unchanged one is left alone
      (and keeps its scroll, as My players keeps an open sort list); a placeholder or anything else drawn there since has a different first child. */
  function draw(box, id, html) {
    if ((typeOf(id) === 'standings' || typeOf(id) === 'players') && box._html === html && box._first === box.firstChild) return;
    const refocus = holdFocus(box);
    // Saved scores giving way to fresh ones is catching up, not a goal: nothing to compare those against.
    const before = typeOf(id) !== 'games' ? null : box.closest('[data-stale]') ? new Map() : scoresIn(box);
    swap(box, html); HP.tables.enhance(box); if (before) markScores(box, before); box._html = html; box._first = box.firstChild;
    if (typeOf(id) === 'schedule') watchSchedule(box);
    if (id === 'myteams') watchHeroes(box);
    refocus();
  }
  /** Replace a box's HTML, leaving its row of sport chips scrolled where it was (on a phone that row slides sideways). */
  /* A redraw nobody here asked for (another tab saved, or the second draw on coming back) must not cost what is being
     typed: the boxes' words and the keyboard are put back as each widget is drawn. */
  const TYPED = ['link-name', 'link-url', 'search-q', 'weather-q'];
  const typed = new Map(); // box id -> { value, focus }
  function keepTyped(root = document) {
    TYPED.forEach((id) => { const el = root.querySelector(`#${id}`); if (el && (el.value || el === document.activeElement)) typed.set(id, { value: el.value, focus: el === document.activeElement }); });
    setTimeout(() => typed.clear(), 3000); // a widget that never drew again keeps nothing for later
  }
  function swap(box, html) {
    const at = box.querySelector('.sport-chips'); const x = at ? at.scrollLeft : 0;
    box.innerHTML = html;
    typed.forEach((was, id) => {
      const el = box.querySelector(`#${id}`); if (!el) return;
      typed.delete(id); el.value = was.value; if (was.focus) el.focus({ preventScroll: true });
    });
    const now = x && box.querySelector('.sport-chips'); if (now) now.scrollLeft = x;
  }
  /** A widget drawn from saved data says so; with saved scores it also drops its Live marks. */
  const staleHtml = (run, html) => (run.fellBack ? HP.staleNote(run) + HP.unlive(html, HP.oldLeagues(run)) : html);
  const retries = new Map(); // widget id -> { timer, n }: widgets showing saved data ask again soon
  function retryWidget(id, failed) {
    failed = failed && S().autoRefresh;
    const was = retries.get(id); if (was) clearTimeout(was.timer);
    if (!failed) { retries.delete(id); return; }
    const next = { n: was ? was.n + 1 : 0, timer: 0 };
    // A hidden tab waits: coming back to it asks again anyway.
    const again = () => { if (document.hidden) next.timer = setTimeout(again, 30000); else refreshWidget(id); };
    next.timer = setTimeout(again, HP.retryDelay(next.n));
    retries.set(id, next);
  }
  async function refreshWidget(id, token = ui.token) {
    const sec = document.querySelector(`[data-w="${id}"]`);
    if (!sec || !W[id]) return;
    const head = sec.querySelector('[data-head]');
    if (head && W[id].head) { const h = W[id].head(); if (head._sig !== h) { swap(head, h); head._sig = h; } } // untouched when unchanged, so a focused button stays focused
    const seq = (ui.seq[id] = (ui.seq[id] || 0) + 1);
    const current = () => token === ui.token && seq === ui.seq[id] && document.body.contains(sec);
    // Back after time away: new scores go up first, over the saved schedules and standings, and those follow.
    if (Date.now() < ui.catchUpUntil) {
      const quick = Object.assign(HP.cache.run(), { quick: true });
      const html = await Promise.resolve().then(() => W[id].body(quick)).catch(() => null); // some bodies aren't async
      if (!current()) return;
      if (html != null) draw(sec.querySelector('[data-body]'), id, staleHtml(quick, html));
    }
    const run = HP.cache.run();
    const again = Date.now() < ui.catchUpUntil; // drawn once already: what was typed into that draw stays
    try {
      const html = await W[id].body(run);
      if (!current()) return;
      const body = sec.querySelector('[data-body]');
      if (again) keepTyped(body);
      draw(body, id, staleHtml(run, html)); // a live refresh rebuilds the day strip and more: keyboard focus stays on the same control
      // A feed that failed was answered with saved data, so say so rather than pass it off as live.
      setStale(sec, run.fellBack ? 'offline' : '');
      retryWidget(id, run.fellBack > 0);
      rendered(id);
      if (full.id === id && !$('#wfull').hidden) await renderFull();
    } catch (e) {
      if (token !== ui.token || seq !== ui.seq[id]) return;
      sec.querySelector('[data-body]').innerHTML = errBox(e.message || 'network error');
      HP.tables.enhance(sec); // no key, so no button for one
      setStale(sec, '');
      stampUpdated();
    }
  }
  const stampUpdated = () => { $('#updated').textContent = 'Updated ' + HP.fmtTime(new Date(), h24()); };
  /** After a widget shows new content: game details it had open load again. */
  function rendered(id) {
    if (EVENT_WIDGETS.some(([tab]) => tab === id)) updateClock(); // fills a countdown now, not at the next tick
    if (id === 'games') {
      [...ui.expanded].forEach((k) => loadDetail(k));
    }
    stampUpdated();
  }

  /** Redraw everything. Widgets keep their content until the new one arrives, except when
      switching tabs (fresh: true), where old content would show the wrong league. */
  function renderAll(fresh = false) {
    ui.held = false;
    // A different league on screen never shows the old one's scores while the new ones load.
    if (ui.shownView !== view()) { fresh = true; ui.shownView = view(); }
    ui.token++;
    HP.applyTheme();
    updateClock(); renderTabs(); renderGreeting(); syncOnboard();
    renderLayout(fresh ? 'skeleton' : 'all');
    addPlayersWidget();
    showTitle(); // opening or leaving the Teams and Players pages changes no setting
  }
  const ADD_PLAYERS = 'hp:add-players'; // kept across a reload, until a dashboard has been drawn
  function wantPlayersWidget(on) { try { if (on) localStorage.setItem(ADD_PLAYERS, '1'); else localStorage.removeItem(ADD_PLAYERS); } catch (e) { /* no storage */ } }
  function playersWidgetWanted() { try { return localStorage.getItem(ADD_PLAYERS) === '1'; } catch (e) { return false; } }
  /** After following a first player on the Players page: put My players on the dashboard once its columns are on screen. */
  function addPlayersWidget() {
    if (!playersWidgetWanted() || ui.page || (LG(view()) && LG(view()).special)) return;
    if (view() !== 'home' && !HP.favs.players(view()).length) return; // another sport's tab would show an empty card
    wantPlayersWidget(false);
    if (!rosterPlayers().length || hasType('players')) return;
    layoutActions['widget-show']({ dataset: { id: 'players', quiet: '1' } }); // opening the dashboard should not scroll it
    toast('My players is now on your dashboard');
  }
  function refreshLive() { ui.refreshedAt = Date.now(); if (ui.page) return; if (LG(view()) && LG(view()).special) { renderSpecial(); return; } refreshType('myteams', 'games', 'players', 'schedule', 'upcoming', 'countdown', 'tonight', 'yesterday', 'golf', 'tennis', 'ufc', 'nascar', ...(S().weather && !ui.wxEdit ? ['weather'] : [])); shownIds('standings').filter((id) => Object.keys(HP.leagues).some((lg) => groupOf(id, lg) === 'playoffs')).forEach((id) => refreshWidget(id)); } // weather not while the city box is on screen: a redraw would wipe what is being typed

  /* ---------------- settings drawer ---------------- */
  const sel = (key, val, opts, label) => `<select class="input" name="${HP.esc(key)}" data-set="${key}"${label ? ` aria-label="${HP.esc(label)}"` : ''}>${opts.map(([v, l]) => `<option value="${HP.esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${HP.esc(l)}</option>`).join('')}</select>`;
  const sw = (key, val, label) => `<span class="switch"><input type="checkbox" name="${HP.esc(key)}" data-set="${key}" ${val ? 'checked' : ''} aria-label="${HP.esc(label)}"><span></span></span>`;
  const field = (label, ctl) => `<label class="field"><span>${label}</span>${ctl}</label>`;
  let drawerOpener = null, drawerInert = [];

  /* The preview's team picker: a league, a college conference or a search, then the teams, each of which plays when pressed. */
  const FX_LEAGUES = ['nhl', 'nfl', 'nba', 'mlb', 'mls'];
  const isFxLeague = (lg) => FX_LEAGUES.includes(lg) || lg.startsWith('ncaa');
  /** The league a school previews in: football if it plays it, as that has touchdowns, else the first of its sports. */
  const schoolLeague = (id) => Object.keys(HP.leagues).find((lg) => lg.startsWith('ncaa') && HP.leagues[lg].teamById(id));
  const fxTeam = (lg, id) => {
    const as = !lg.startsWith('ncaa') ? lg : HP.fxTeams && HP.fxTeams.has(lg, id) ? schoolLeague(id) : null; // every pro team has art, but not every school
    const t = as && HP.leagues[as].teamById(id);
    return t ? { lg: as, team: t } : null;
  };
  const fxSchools = () => (HP.fxTeams ? HP.fxTeams.offered() : []); // none until js/fx-ncaa.js is here
  /** What the picker can list: 'mine' (the teams you follow), a league id, or 'c:' and a conference. */
  function fxGroups() {
    const schools = fxSchools().map((t) => fxTeam(t.lg, t.id)).filter(Boolean);
    const by = {};
    schools.forEach((x) => { (by[x.team.group || 'Other'] = by[x.team.group || 'Other'] || []).push(x); });
    const mine = HP.favs.all().filter((f) => isFxLeague(f.lg)).map((f) => fxTeam(f.lg, f.id)).filter(Boolean);
    return { mine: mine.filter((x, i) => mine.findIndex((y) => y.lg === x.lg && y.team.id === x.team.id) === i), conferences: by };
  }
  function fxPickerHtml() {
    const { mine, conferences } = fxGroups();
    const names = Object.keys(conferences).sort((a, b) => a.localeCompare(b));
    const values = [...(mine.length ? ['mine'] : []), ...FX_LEAGUES, ...names.map((n) => `c:${n}`)];
    if (!values.includes(ui.fxGroup)) ui.fxGroup = values[0];
    const opt = (v, label) => `<option value="${HP.esc(v)}"${ui.fxGroup === v ? ' selected' : ''}>${HP.esc(label)}</option>`;
    return `<div class="link-form fx-pick"><select class="input" id="fx-group" aria-label="League or conference to preview">${mine.length ? opt('mine', 'Your teams') : ''}${FX_LEAGUES.map((lg) => opt(lg, LG(lg).short)).join('')}${names.length ? `<optgroup label="College">${names.map((n) => opt(`c:${n}`, n)).join('')}</optgroup>` : ''}</select>
      <input class="input" id="fx-q" type="search" placeholder="Search teams" aria-label="Search teams to preview" value="${HP.esc(ui.fxQuery || '')}"></div><div id="fx-list">${fxListHtml()}</div>`;
  }
  function fxListHtml() {
    const q = (ui.fxQuery || '').trim();
    let list;
    if (q) {
      const seen = new Set();
      list = HP.findTeams(q, 400, isFxLeague).map(({ lg, team }) => fxTeam(lg, team.id)).filter((x) => x && !seen.has(`${x.lg}:${x.team.id}`) && seen.add(`${x.lg}:${x.team.id}`));
    } else {
      const { mine, conferences } = fxGroups();
      const by = (a, b) => a.team.name.localeCompare(b.team.name);
      const lg = FX_LEAGUES.find((l) => l === ui.fxGroup); // our own id, not the select's value, as it goes into the HTML
      list = ui.fxGroup === 'mine' ? mine : lg ? LG(lg).teams.map((t) => fxTeam(lg, t.id)).filter(Boolean).sort(by) : (conferences[ui.fxGroup.slice(2)] || []).sort(by);
    }
    const total = list.length; list = list.slice(0, 40);
    return `<p class="note" role="status">${!total ? 'No teams match.' : total > list.length ? `The first ${list.length} of ${total} teams. Type more to narrow them down.` : `${total} ${total === 1 ? 'team' : 'teams'}. Pick one to play it.`}</p>
      <div class="team-grid fx-teams" role="group" aria-label="Teams to preview">${list.map(({ lg, team: t }) => `<button class="team-opt" style="--tc:${tc(t)}" data-act="fx-preview" data-v="team:${lg}:${HP.esc(t.id)}">${logo(t)}<span class="n">${HP.esc(t.city)}<small>${HP.esc(t.nickname || t.group)}</small></span></button>`).join('')}</div>`;
  }
  /** Fills the picker in, and again with the colleges if the file that lists them was still to come. */
  function fillFxPicker() {
    const put = () => { const box = $('#fx-picker'); if (box) box.innerHTML = fxPickerHtml(); };
    if (!$('#fx-group')) put();
    if (fxSchools().length) return;
    loadArt().then(() => {
      if (fxSchools().length) put();
      else if ($('#fx-list [role=status]')) $('#fx-list [role=status]').textContent = "Couldn't load the colleges. Close and reopen Preview to try again.";
    });
  }
  function tabOrderRows() {
    const shown = HP.leagueOrder().filter((x) => S().leagues.includes(x));
    const btn = (id, by, glyph, word, off) => `<button class="mini" data-act="tab-move" data-v="${HP.esc(id)}" data-by="${by}" aria-label="Move ${HP.esc(LG(id).name)} ${word}"${off ? ' disabled' : ''}>${glyph}</button>`;
    return shown.map((id, i) => `<div class="witem"><span class="grow">${HP.esc(LG(id).name)}</span>${btn(id, -1, '↑', 'up', i === 0)}${btn(id, 1, '↓', 'down', i === shown.length - 1)}</div>`).join('')
      + (S().tabSeason ? '<p class="note">Out-of-season sports go last.</p>' : '');
  }
  /** Links to the GitHub issue forms (the query names are their field ids) and to an email. Nothing is sent until one is pressed. */
  function feedbackSection() {
    const where = location.protocol === 'file:' ? 'Offline copy (file://)' : /^(chrome|moz)-extension:$/.test(location.protocol) ? 'New tab extension' : location.hostname === 'homeplate.page' ? 'homeplate.page' : 'Other';
    const issue = (q) => HP.esc(`${ISSUES_URL}?${new URLSearchParams(q)}`);
    const mail = HP.esc(`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('HomePlate feedback')}&body=${encodeURIComponent(`What happened, or what would you like to see?\r\n\r\n\r\nBrowser and device: ${navigator.userAgent}`)}`);
    return `<div id="d-feedback"><h4 class="sub-h">Feedback</h4>
        <div class="btn-row"><a class="btn" href="${issue({ template: 'bug_report.yml', browser: navigator.userAgent, where })}" target="_blank" rel="noopener noreferrer">Report a bug</a><a class="btn" href="${issue({ template: 'feature_request.yml' })}" target="_blank" rel="noopener noreferrer">Request a feature</a></div>
        <p class="note"><a href="${mail}">Email feedback</a> (${FEEDBACK_EMAIL}) · <button class="link-btn" data-act="copy-feedback">Copy address</button></p>
        <p class="note"><a href="https://github.com/willluffey/homeplate/security/advisories/new" target="_blank" rel="noopener noreferrer">Report a security problem</a></p></div>`;
  }
  function renderDrawer() {
    const body = $('#drawer-b');
    const open = new Set([...body.querySelectorAll('details[id][open]')].map((d) => d.id)); // a redraw keeps them as they were
    const isOpen = (id) => (open.has(id) ? ' open' : '');
    const wasOpen = $('#drawer').classList.contains('on');
    const keepScroll = wasOpen ? body.scrollTop : 0;
    const keepPreset = wasOpen && $('#preset-name') ? $('#preset-name').value : '';
    const keepImport = wasOpen && $('#import-code') ? $('#import-code').value : '';
    const keepMove = wasOpen && $('#move-paste') ? $('#move-paste').value : '';
    const actEl = wasOpen && body.contains(document.activeElement) ? document.activeElement : null;
    const caret = actEl && typeof actEl.selectionStart === 'number' ? [actEl.selectionStart, actEl.selectionEnd] : null;
    const keepFocusSel = actEl ? (actEl.id ? `#${CSS.escape(actEl.id)}` : actEl.dataset.act ? `[data-act="${CSS.escape(actEl.dataset.act)}"]${actEl.dataset.v ? `[data-v="${CSS.escape(actEl.dataset.v)}"]` : ''}${actEl.dataset.id ? `[data-id="${CSS.escape(actEl.dataset.id)}"]` : ''}` : actEl.dataset.set ? `[data-set="${CSS.escape(actEl.dataset.set)}"]` : '') : '';
    const s = S();
    const favs = HP.favs.all().filter((f) => teamOf(f.lg, f.id));
    const teams = favs.length ? favs.map((f) => { const t = teamOf(f.lg, f.id); const k = `${f.lg}:${f.id}`; return `<div class="witem">${logo(t, 'sm')}<span class="grow">${HP.esc(t.name)} ${lgTag(f.lg)}${HP.favs.isMain(f.lg, f.id) && favs.length > 1 ? ' <span class="main-tag">Main</span>' : ''}</span><button class="mini" data-act="team-spoiler" data-id="${HP.esc(k)}" aria-pressed="${s.spoilerTeams.includes(k)}" aria-label="Hide scores for ${HP.esc(t.name)}" title="Spoiler-free for this team">Hide scores</button>${HP.favs.isMain(f.lg, f.id) ? '<span class="star-slot star main" title="Main team" aria-hidden="true">★</span>' : `<button class="mini star-slot" data-act="team-main" data-id="${HP.esc(k)}" title="Make main team" aria-label="Make ${HP.esc(t.name)} your main team">★</button>`}<button class="mini" data-act="team-remove" data-id="${HP.esc(k)}" aria-label="Remove ${HP.esc(t.name)}">✕</button></div>`; }).join('') : '<div class="muted">No teams yet.</div>';
    const nPlayers = rosterPlayers().length; // what the Players picker lists: athletes have no team to be picked under
    const leagues = Object.values(HP.leagues).map((L) => `<label class="lg-opt"><input type="checkbox" name="league-${HP.esc(L.id)}" data-act="league-toggle" data-id="${HP.esc(L.id)}" ${s.leagues.includes(L.id) ? 'checked' : ''}><span>${HP.esc(L.name)}</span></label>`).join('');
    const nav = [['d-teams', 'Teams'], ['d-layout', 'Layout'], ['d-look', 'Look'], ['d-scores', 'Scores'], ['d-alerts', 'Alerts'], ['d-fx', 'Celebrations'], ['d-news', 'News'], ['d-home', 'Home page'], ['d-data', 'Data'], ['d-about', 'About']];
    const needsRefresh = s.autoRefresh ? '' : ' Turn on auto-refresh first.';
    const support = HP.safeUrl(SUPPORT_URL);
    // Outside the scrolling part, so that it can wrap to as many lines as it needs without covering a setting.
    if (!$('#drawer-nav').firstChild) $('#drawer-nav').innerHTML = nav.map(([id, l]) => `<button class="pill-btn" data-act="drawer-jump" data-v="${id}">${l}</button>`).join('');
    body.innerHTML = `<div class="drawer-col">
      <div class="sec" id="d-teams"><h3>Teams &amp; players</h3><div class="wlist">${teams}</div>
        <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="open-picker" data-v="teams">Add or remove teams</button><button class="btn" data-act="open-picker" data-v="players">Players${nPlayers ? ` (${nPlayers})` : ''}</button><button class="btn" data-act="open-picker" data-v="sports">Sports${HP.sports.all().length ? ` (${HP.sports.all().length})` : ''}</button></div>
        ${favs.length > 1 ? '<p class="note">★ marks your main team.</p>' : ''}
        <h4 class="sub-h">League tabs</h4><div class="lg-grid">${leagues}</div>
        ${field('In-season sports first', sw('tabSeason', s.tabSeason, 'In-season sports first'))}
        <details class="how" id="tab-order"${isOpen('tab-order')}><summary>Change the league tab order</summary><div class="wlist">${tabOrderRows()}</div></details></div>
      <div class="sec" id="d-layout"><h3>Layout</h3>
        <div class="btn-row"><button class="btn primary" data-act="drawer-rearrange">${HP.icon('customize')} Rearrange dashboard</button><button class="btn" data-act="layout-reset">Reset layout</button></div>
        <h4 class="sub-h">Saved layouts</h4>
        <div class="wlist">${S().layoutPresets.length ? S().layoutPresets.map((p, i) => `<div class="witem"><span class="grow"><b>${HP.esc(p.name)}</b></span><button class="mini" data-act="preset-use" data-i="${i}" aria-label="Use ${HP.esc(p.name)} on ${HP.esc(tabName())}">Use</button><button class="mini" data-act="preset-share" data-i="${i}" aria-label="Share ${HP.esc(p.name)}">Share</button><button class="mini" data-act="preset-delete" data-i="${i}" aria-label="Delete ${HP.esc(p.name)}">✕</button></div>`).join('') : ''}</div>
        <div class="link-form" style="margin-top:8px"><input class="input" id="preset-name" type="text" maxlength="40" placeholder="Name this layout" aria-label="Layout name"><button class="btn" data-act="preset-save">Save</button></div>
        <details class="how" id="layout-share"${isOpen('layout-share')}><summary>Share or import a layout</summary>
        <div class="btn-row"><button class="btn" data-act="preset-share" data-i="now">Get a code for this layout</button></div>
        ${ui.shareCode ? `<textarea class="input code-box" id="share-code" readonly rows="3" aria-label="Your layout code">${HP.esc(ui.shareCode)}</textarea>` : ''}
        <textarea class="input code-box" id="import-code" rows="2" placeholder="Paste a layout code here" aria-label="Paste a layout code"></textarea>
        <div class="btn-row" style="margin-top:6px"><button class="btn" data-act="preset-import">Add to saved layouts</button></div></details></div>
      </div><div class="drawer-col">
      <div class="sec" id="d-look"><h3>Look</h3>${currentTheme()}
        ${field('Background', sel('background', s.background, [['glow', 'Glow'], ['plain', 'Plain'], ['grid', 'Grid']], 'Background'))}
        ${field('Font', sel('font', s.font, [['system', 'System'], ['rounded', 'Rounded'], ['serif', 'Serif'], ['mono', 'Monospace']], 'Font'))}
        ${field('Corners', sel('radius', s.radius, [['sharp', 'Sharp'], ['round', 'Rounded'], ['pill', 'Extra round']], 'Corners'))}
        ${field('Spacing', sel('density', s.density, [['comfortable', 'Comfortable'], ['compact', 'Compact']], 'Spacing'))}
        ${field('Team logos', sw('showLogos', s.showLogos, 'Team logos'))}
        ${field('Time format', sel('timeFormat', s.timeFormat, [['12', '12-hour'], ['24', '24-hour']], 'Time format'))}
        ${field('Clock in the top bar', sw('showClock', s.showClock, 'Clock in the top bar'))}
        ${field('Your name', `<input class="input" type="text" name="userName" data-set="userName" value="${HP.esc(s.userName)}" placeholder="Optional" maxlength="30" style="width:150px" aria-label="Your name">`)}</div>
      <div class="sec" id="d-scores"><h3>Scores</h3>
        ${field('Hide scores (spoiler-free)', sw('hideScores', s.hideScores, 'Hide scores'))}
        ${field('Since your last visit', sw('sinceVisit', s.sinceVisit, 'Since your last visit'))}
        ${field('Live score in the tab title', sw('liveTitle', s.liveTitle, 'Live score in the tab title'))}
        ${field("Your teams' games first", sw('favoritesFirst', s.favoritesFirst, "Your teams' games first"))}
        ${field('Auto-refresh live games', sw('autoRefresh', s.autoRefresh, 'Auto-refresh live games'))}
        ${field('Weather at the venue', sw('venueWeather', s.venueWeather, 'Weather at the venue'))}
        <p class="note">Sends only the venue's city to Open-Meteo.</p></div>
      </div><div class="drawer-col">
      <div class="sec" id="d-alerts"><h3>Game alerts</h3>
        <p class="note" style="margin-top:0">For your teams, while HomePlate is open.${s.hideScores ? ' Lead changes are off while scores are hidden.' : ''}${needsRefresh}</p>
        ${field('Game starting', sw('alertStart', s.alertStart, 'Alert when a game starts'))}
        ${field('Final score', sw('alertFinal', s.alertFinal, 'Alert when a game ends'))}
        ${field('Lead changes', sw('alertLead', s.alertLead, 'Alert when the lead changes'))}
        ${field('Browser notifications', `<span class="switch"><input type="checkbox" name="alertBrowser" data-act="alert-browser" ${browserAlertsOn() ? 'checked' : ''} aria-label="Browser notifications when the tab is in the background"><span></span></span>`)}</div>
      <div class="sec" id="d-fx"><h3>Celebrations</h3>
        ${s.hideScores || needsRefresh ? `<p class="note" style="margin-top:0">${s.hideScores ? 'Off while scores are hidden, unless you reveal a game.' : ''}${needsRefresh}</p>` : ''}
        ${field('Scoring celebrations', sw('celebrate', s.celebrate, 'Scoring celebrations'))}
        ${field("Only my teams' games", sw('celebrateFavsOnly', s.celebrateFavsOnly, "Celebrate only my teams' games"))}
        ${field('Team art', sel('celebrateTeams', s.celebrateTeams, [['all', 'All teams'], ['mine', 'My teams only'], ['off', 'Off']], 'Team art'))}
        ${field("My teams' celebrations", sel('celebrateMine', s.celebrateMine, [['full', 'Full screen'], ['banner', 'Bottom banner']], "My teams' celebrations"))}
        ${field('Other teams score', sel('celebrateOthers', s.celebrateOthers, [['banner', 'Bottom banner'], ['full', 'Full screen']], 'Other teams score'))}
        <details class="how" id="fx-previews"${isOpen('fx-previews')}><summary>Preview</summary><div class="btn-row" role="group" aria-label="Preview a celebration">${[['fav', 'Your team scores'], ['other', 'Other team scores'], ['win', 'Your team wins'], ['td', 'Touchdown']].map(([v, l]) => `<button class="btn" data-act="fx-preview" data-v="${v}">${l}</button>`).join('')}</div>
        <div id="fx-picker">${open.has('fx-previews') ? fxPickerHtml() : ''}</div></details></div>
      <div class="sec" id="d-news"><h3>News sources</h3>
        ${field('ESPN', sw('newsEspn', s.newsEspn, 'News from ESPN'))}
        ${HP.NEWS_SOURCES.map((x) => field(HP.esc(x.name), sw(x.key, s[x.key], `News from ${x.name}`))).join('')}</div>
      ${homeSection()}
      <div class="sec" id="d-data"><h3>Your data</h3>
        <p class="note" style="margin-top:0">Saved only in this browser.</p>
        <div class="btn-row"><button class="btn" data-act="export-ics" title="Upcoming games of the teams you follow, as a file for any calendar app">Download schedule (.ics)</button><button class="btn" data-act="export">Export settings</button><button class="btn" data-act="import">Import…</button><button class="btn danger" data-act="reset">Reset everything</button></div>
        <input type="file" id="import-file" accept="application/json,.json" class="hidden">
        <h4 class="sub-h">Another device</h4>
        <div class="btn-row"><button class="btn" data-act="move-send">Get a link and QR code</button></div>
        <div class="link-form" style="margin-top:8px"><input class="input" id="move-paste" type="text" placeholder="Paste a setup link here" aria-label="Paste a setup link" autocomplete="off"><button class="btn" data-act="move-paste">Use link</button></div>
        <div id="reset-confirm" class="hidden" style="margin-top:10px"><p class="note">Reset all settings and favorites? This can't be undone.</p><div class="btn-row"><button class="btn danger" data-act="reset-yes">Yes, reset</button><button class="btn" data-act="reset-no">Cancel</button></div></div></div>
      <div class="sec" id="d-about"><h3>About</h3>
        <p class="note" style="margin-top:0">Free and open source. Data from ESPN. Not affiliated with ESPN or any league or team.</p>
        <p class="note">Keyboard: press <kbd>[</kbd> and <kbd>]</kbd> to move to the previous and next tab.</p>
        ${feedbackSection()}
        ${support ? `<p class="note"><a href="${HP.esc(support)}" target="_blank" rel="noopener noreferrer">Support HomePlate</a></p><img class="support-qr" src="img/support-qr.png" width="160" height="160" loading="lazy" alt="QR code for the Support HomePlate link">` : ''}</div>
      </div>`;
    if (wasOpen) {
      if (keepPreset && $('#preset-name')) $('#preset-name').value = keepPreset;
      if (keepImport && $('#import-code')) $('#import-code').value = keepImport;
      if (keepMove && $('#move-paste')) $('#move-paste').value = keepMove;
      body.scrollTop = keepScroll;
      if (keepFocusSel) { const f = body.querySelector(keepFocusSel); if (f) { f.focus({ preventScroll: true }); if (caret && f.setSelectionRange) f.setSelectionRange(...caret); } }
    }
  }

  /* ---------------- theme picker ---------------- */
  const MODE_NAMES = { light: 'Light', dark: 'Dark', auto: 'Auto' };
  const themeColors = (t) => (HP.isLight() ? t.light : t.dark);
  /** The swatches to show: Team Colors in use takes its colors from the main team, so read what the page applied. */
  function shownColors(t) {
    if (!t.team || S().theme !== t.id) return themeColors(t);
    const css = getComputedStyle(document.documentElement);
    return ['--bg', '--accent'].map((v, i) => css.getPropertyValue(v).trim() || themeColors(t)[i]);
  }
  /** Customize shows the theme in use; pressing it opens the picker. */
  function currentTheme() {
    const t = HP.THEMES.find((x) => x.id === S().theme) || HP.THEMES[0];
    const c = themeColors(t);
    return `<button class="theme-opt theme-current" data-act="open-themes" aria-haspopup="dialog"><span class="sw" style="background:${c[0]}"><i style="background:${c[1]}"></i></span>${HP.esc(t.name)} · ${MODE_NAMES[S().mode]}<span class="muted">Change theme</span></button>`;
  }
  let themesOpener = null;
  function renderThemes() {
    const s = S(), box = $('#themes-b'), scroll = box.scrollTop;
    const held = box.contains(document.activeElement) ? document.activeElement : null;
    const keep = held ? (held.id ? `#${held.id}` : `[data-act="${CSS.escape(held.dataset.act)}"]${held.dataset.v ? `[data-v="${CSS.escape(held.dataset.v)}"]` : ''}`) : '';
    const picked = HP.THEMES.find((t) => t.id === s.theme) || HP.THEMES[0];
    document.querySelectorAll('#themes [data-act="theme-mode"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === s.mode)));
    box.innerHTML = `<div class="themes">${HP.THEMES.map((t) => { const c = shownColors(t); return `<button type="button" class="theme-opt" data-act="theme" data-v="${t.id}" aria-pressed="${s.theme === t.id}"><span class="theme-prev" style="background:${c[0]}" aria-hidden="true"><i style="background:${c[1]}"></i><i style="background:${c[1]}"></i></span>${HP.esc(t.name)}</button>`; }).join('')}</div>
      ${picked.team && !HP.favs.main() ? '<p class="note theme-note">Team Colors follows your main team. Follow a team to see its colors.</p>' : ''}
      <div class="field"><label for="d-accent">Accent color</label><span style="display:flex;gap:6px;align-items:center"><input id="d-accent" class="input" type="color" data-set="accent" aria-label="Accent color" value="${HP.esc(/^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : shownColors(picked)[1])}"><button type="button" class="btn" data-act="accent-reset">Use theme color</button></span></div>
      ${picked.fixedAccent ? `<p class="note">The ${HP.esc(picked.name)} theme keeps its own accent color, so this choice applies when you switch to another theme.</p>` : ''}`;
    box.scrollTop = scroll;
    if (keep) { const n = box.querySelector(keep); if (n) n.focus({ preventScroll: true }); }
  }
  function openThemes(el) {
    themesOpener = el || document.activeElement;
    renderThemes();
    $('#themes').showModal();
    const on = $('#themes .theme-opt[aria-pressed="true"]'); if (on) on.focus();
  }
  function closeThemes() { if ($('#themes').open) $('#themes').close(); }
  /** After any change in the picker: apply it, and redraw what depends on light or dark (ESPN has a logo for each). */
  function changeTheme(patch) {
    const wasDark = HP.isDark();
    HP.settings.set(patch); HP.applyTheme();
    renderThemes();
    if ($('#drawer').classList.contains('on')) renderDrawer();
    if (HP.isDark() !== wasDark) { renderLayout('all'); redrawDetail(); }
  }
  $('#themes').addEventListener('close', () => {
    // The drawer may have been redrawn meanwhile, so its button is found again.
    const back = themesOpener && document.contains(themesOpener) ? themesOpener : document.querySelector($('#drawer').classList.contains('on') ? '#drawer .theme-current' : '#open-themes');
    themesOpener = null;
    if (back && back.focus) back.focus();
  });
  // A press that starts and ends on the backdrop closes it.
  let themesPressed = null;
  $('#themes').addEventListener('pointerdown', (e) => { themesPressed = e.target; });
  $('#themes').addEventListener('click', (e) => { if (e.target === e.currentTarget && themesPressed === e.currentTarget) closeThemes(); });
  // Esc closes only the picker (the browser does that itself), not what lies under it.
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#themes').open) e.stopImmediatePropagation(); }, true);

  // Likewise an open dropdown list, where the browser draws it in the page (see `base-select` in style.css): the key has an option as its target.
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.tagName === 'OPTION') e.stopImmediatePropagation(); }, true);

  /** Replaces the settings with those in `text` (a settings export) and brings the page up to date. Throws on a bad file. */
  function importSettings(text) {
    const city = cityKey();
    HP.settings.import(text); HP.settings.sanitize(); rebaseEdits(true);
    dropUnwanted(city);
    ui.searchEngine = ''; syncRoute(); if ($('#drawer').classList.contains('on')) renderDrawer(); renderAll(true);
  }
  const cityKey = () => (S().weather ? `${S().weather.lat},${S().weather.lon}` : '');
  /** After settings are replaced from outside: saved answers from sources now off, or a city no longer chosen, go, and
      alerts that arrived start watching. `city` is cityKey() from before. */
  function dropUnwanted(city) {
    if (!S().venueWeather) HP.cache.prune((k) => k.startsWith('weather:venue:') || k.startsWith('weather:at:'));
    if (!S().newsCbs) HP.cache.prune((k) => k.startsWith('ext:cbs:'));
    if (!S().weather || (city && city !== cityKey())) HP.cache.prune((k) => k.startsWith('weather:') && !k.startsWith('weather:venue:') && !k.startsWith('weather:at:'));
    if (ALERT_KEYS.some((k) => S()[k])) loadAlerts().catch(() => {}); // alerts that arrived start watching now
  }

  /* ---------------- move to another device ---------------- */
  let moveOpener = null, moveLink = '', moveIncoming = null, moveSeq = 0;
  function showMove(title, html) {
    const dlg = $('#move');
    if (!dlg.open) { moveOpener = document.activeElement; dlg.showModal(); }
    $('#move-h').textContent = title; $('#move-b').innerHTML = html;
  }
  function closeMove() { if ($('#move').open) $('#move').close(); }
  $('#move').addEventListener('close', () => {
    moveSeq++; moveIncoming = null; moveLink = '';
    const back = moveOpener && document.contains(moveOpener) && moveOpener !== document.body ? moveOpener : $('#drawer').classList.contains('on') ? $('#drawer [data-act="move-send"]') : null;
    moveOpener = null;
    if (back && back.focus) back.focus();
  });
  // Esc closes only this (the browser does that itself), not the drawer under it.
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#move').open) e.stopImmediatePropagation(); }, true);

  /** The link and its QR code for this device's setup. */
  async function sendSetup() {
    const seq = ++moveSeq;
    showMove('Move to another device', skeleton(3));
    const packed = await HP.transfer.code().catch(() => '');
    if (seq !== moveSeq) return;
    if (!packed) { closeMove(); toast('This setup is too big for a link. Use Export settings instead.'); return; }
    const url = HP.transfer.link(packed);
    let qr = '';
    try { await HP.loadScript('vendor/qrcode.js'); qr = HP.transfer.qrSvg(url); } catch (e) { /* the link still works */ }
    if (seq !== moveSeq || !$('#move').open) return;
    moveLink = url;
    showMove('Move to another device', `${qr ? `<p>Scan this with the other device's camera, or send yourself the link.</p><div class="move-qr">${qr}</div>` : '<p>Send yourself this link and open it on the other device. A QR code can\'t be shown for it.</p>'}
      <textarea class="input code-box" id="move-link" readonly rows="3" aria-label="Your setup link">${HP.esc(url)}</textarea>
      <div class="btn-row"><button type="button" class="btn primary" data-act="move-copy">Copy link</button>${navigator.share ? '<button type="button" class="btn" data-act="move-share">Share…</button>' : ''}</div>
      <p class="note">Anyone with this link can see your teams, players, name, quick links, weather city and settings. It is a copy: later changes don't sync.</p>`);
  }

  /** Asks before a setup from a link replaces this device's: a link can come from anyone. */
  async function offerSetup(text) {
    const seq = ++moveSeq;
    const got = await HP.transfer.read(text);
    if (seq !== moveSeq) return;
    if (!got) { toast(HP.transfer.tooOld(text) ? "This browser is too old to open a setup link. Update it, or use Export settings." : "That isn't a HomePlate setup link, or it was cut short"); return; }
    let x;
    try { x = HP.transfer.summary(got); } catch (e) { toast("That setup couldn't be read"); return; }
    const list = (a, n) => HP.esc(a.slice(0, n).join(', ')) + (a.length > n ? ` and ${a.length - n} more` : '');
    showMove('Use this setup?', `<p>${x.teams.length ? `<b>${x.teams.length} ${x.teams.length === 1 ? 'team' : 'teams'}:</b> ${list(x.teams, 12)}` : 'No teams followed'}${x.players ? ` · ${x.players} ${x.players === 1 ? 'player' : 'players'}` : ''}</p>
      ${x.links.length ? `<p class="note">Includes quick links: ${x.links.map((l) => `<bdi>${HP.esc(l.name)}</bdi> (goes to <b>${HP.esc(l.host)}</b>)`).join(', ')}.</p>` : ''}
      ${x.optIns.length ? `<p class="note">Turns on ${HP.esc(x.optIns.join(', '))}, which ${x.optIns.length === 1 ? 'asks' : 'ask'} other sites for data.</p>` : ''}
      ${x.search.length ? `<p class="note">Web search will use ${HP.esc(x.search.join(', '))}.</p>` : ''}
      ${x.spoilers ? '<p class="note">Turns spoiler-free mode off for some or all of what it hides here, so scores will show.</p>' : ''}
      <p>It replaces the teams, layout and settings on this device. Only use a link you trust.</p>
      <div class="btn-row"><button type="button" class="btn primary" data-act="move-apply">Use this setup</button><button type="button" class="btn" data-act="close-move">Cancel</button></div>`);
    moveIncoming = got;
  }

  function applySetup() {
    if (!moveIncoming) return;
    const before = HP.settings.export();
    const got = moveIncoming;
    closeMove();
    try { importSettings(JSON.stringify(Object.assign({}, got, { alertBrowser: S().alertBrowser }))); } catch (e) {
      // Either the import kept the old settings itself, or drawing the new ones failed: put the old ones back.
      if (HP.settings.export() !== before) importSettings(before);
      toast("That setup couldn't be read, so nothing changed"); return;
    }
    setOnboard(false); syncOnboard();
    toast('Setup moved to this device', () => { importSettings(before); toast('Your old setup is back'); }, 'Undo', true);
  }

  /** A setup link's code, taken out of the address so a reload or a bookmark doesn't ask again. '' for any other address. */
  function takeSetupHash() {
    const hash = location.hash;
    if (!HP.transfer.isSetupHash(hash)) return '';
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* the code stays in the address */ }
    return hash;
  }

  function openDrawer(el) {
    drawerOpener = el || document.activeElement;
    renderDrawer();
    drawerInert = behind().filter((x) => x && !x.hasAttribute('inert'));
    drawerInert.forEach((x) => x.setAttribute('inert', ''));
    $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#drawer').removeAttribute('inert'); $('#drawer-close').focus();
  }
  function closeDrawer() {
    $('#drawer').classList.remove('on'); $('#drawer').setAttribute('inert', '');
    drawerInert.forEach((x) => x.removeAttribute('inert')); drawerInert = [];
    if (!$('#picker').classList.contains('on')) $('#scrim').classList.remove('on');
    const back = drawerOpener && document.contains(drawerOpener) && drawerOpener !== document.body ? drawerOpener : $('#open-settings');
    drawerOpener = null;
    if (back && back.focus) back.focus();
  }

  /* ---------------- home page & install help ---------------- */
  /** The Customize section that helps set HomePlate as the home page and install it as an app. */
  function homeSection() {
    const I = HP.install, mine = I.detectBrowser(), url = I.homeUrl();
    const steps = (b) => `<ol class="steps">${I.HOME_STEPS[b].map((t) => `<li>${HP.esc(t).replace('{url}', () => `<b>${HP.esc(url)}</b>`)}</li>`).join('')}</ol>`;
    const others = I.ORDER.filter((b) => b !== mine).map((b) => `<details class="how"><summary>${HP.esc(I.NAMES[b])}</summary>${steps(b)}</details>`).join('');
    const ext = location.protocol === 'chrome-extension:' || location.protocol === 'moz-extension:';
    let app;
    if (ext) app = '<p class="note">This is the new tab extension, so HomePlate already opens on every new tab.</p>';
    else if (I.isInstalled()) app = '<p class="note">HomePlate is installed as an app on this device.</p>';
    else if (I.canInstallHere()) {
      app = `${I.canPrompt() ? '<div class="btn-row"><button class="btn primary" data-act="install">Install HomePlate</button></div>' : ''}
        <p class="note">${HP.esc(I.installStep(mine))}</p>`;
    } else app = '<p class="note" style="margin-top:0">Installing needs the hosted site. Open <b>https://homeplate.page</b> in your browser to install it as an app.</p>';
    return `<div class="sec" id="d-home"><h3>Home page &amp; app</h3>
        <h4 class="sub-h" style="margin-top:0">Make it your home page${mine !== 'other' ? ` in ${HP.esc(I.NAMES[mine])}` : ''}</h4>
        <div class="btn-row"><button class="btn" data-act="copy-home">Copy address</button></div>
        <p class="note">${HP.esc(url)}</p>
        <details class="how" id="home-steps"${$('#home-steps') && $('#home-steps').open ? ' open' : ''}><summary>Show the steps</summary>${steps(mine)}</details>
        <details class="how"><summary>Other browsers</summary>${others}</details>
        <h4 class="sub-h">Install as an app</h4>${app}</div>`;
  }

  /** Redraws only the Home page & app section, so nothing typed elsewhere in Customize is lost. */
  function refreshHome() { const el = $('#d-home'); if (el && $('#drawer').classList.contains('on')) el.outerHTML = homeSection(); }

  /* ---------------- picker (teams & players) ---------------- */
  let pickerOpener = null, pickerInert = [];
  function pickerTeamsHtml(L) {
    const q = ui.pickerQuery.toLowerCase().trim();
    const teams = L.teams.filter((t) => !q || `${t.name} ${t.abbr} ${t.group}`.toLowerCase().includes(q));
    return teams.map((t) => `<button class="team-opt" style="--tc:${tc(t)}" data-act="toggle-team" data-id="${HP.esc(t.id)}" aria-pressed="${HP.favs.isTeam(L.id, t.id)}"${mainAttr(HP.favs.isMain(L.id, t.id))}>${logo(t)}<span class="n">${HP.esc(t.city)}<small>${HP.esc(t.nickname || t.group)}</small></span></button>`).join('') || '<div class="muted">No teams match.</div>';
  }
  function renderPicker() {
    const players = ui.pickerTab === 'players';
    if (players && LG(ui.pickerLeague).noPlayers) { ui.pickerLeague = 'nhl'; ui.pickerTeam = null; }
    const L = LG(ui.pickerLeague); const b = $('#picker-b');
    $('#picker-tabs').innerHTML = `<div class="seg" role="group" aria-label="Choose teams or players"><button data-act="picker-tab" data-v="teams" aria-pressed="${ui.pickerTab === 'teams'}">Teams</button><button data-act="picker-tab" data-v="players" aria-pressed="${ui.pickerTab === 'players'}">Players</button><button data-act="picker-tab" data-v="sports" aria-pressed="${ui.pickerTab === 'sports'}">Sports</button></div>`;
    const lgBar = `<div class="lg-bar" role="group" aria-label="League">${Object.values(HP.leagues).filter((x) => !x.special && !(players && x.noPlayers)).map((x) => `<button class="pill-btn" data-act="picker-league" data-v="${HP.esc(x.id)}" aria-pressed="${x.id === L.id}">${HP.esc(x.short)}${HP.favs.teams(x.id).length ? ` <small>★${HP.favs.teams(x.id).length}</small>` : ''}</button>`).join('')}</div>`;
    if (ui.pickerTab === 'sports') {
      b.innerHTML = `<p class="note" style="margin-top:0">Followed sports show on My Sports.</p><div class="sport-grid">${Object.values(HP.leagues).filter((x) => !x.special).map((x) => {
        const auto = HP.sports.fromFavs(x.id), on = HP.sports.isFollowed(x.id);
        return `<button type="button" class="pp" data-act="toggle-sport" data-v="${HP.esc(x.id)}" aria-pressed="${on}"${auto ? ' aria-disabled="true"' : ''}>${HP.icon(x.sport)}<span>${HP.esc(x.name)}${auto ? '<small>From your teams</small>' : ''}</span></button>`;
      }).join('')}</div>`;
    } else if (ui.pickerTab === 'teams') {
      b.innerHTML = `${lgBar}<input class="input" id="picker-q" type="search" placeholder="Search ${HP.esc(L.teams.length)} ${HP.esc(L.short)} teams${L.college ? ' or conferences' : ''}" value="${HP.esc(ui.pickerQuery)}" style="width:100%;margin:12px 0" aria-label="Search teams">
        <div class="team-grid" id="picker-grid">${pickerTeamsHtml(L)}</div>`;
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
  /** The open picker after another tab saved: what is followed now, with the keyboard and the place in the list kept. */
  function redrawPicker() {
    const box = $('#picker-b'); const top = box.scrollTop; const back = holdFocus(box);
    const q = document.activeElement && document.activeElement.id === 'picker-q' ? document.activeElement : null;
    const caret = q && [q.selectionStart, q.selectionEnd];
    const roster = $('#roster') ? $('#roster').innerHTML : '';
    ui.pickerFocus = !!q; renderPicker();
    // A roster loads after the redraw: the one on screen stands in for it, so there is something to scroll to and focus.
    if (roster && $('#roster')) {
      $('#roster').innerHTML = roster;
      $('#roster').querySelectorAll('.pp').forEach((x) => x.setAttribute('aria-pressed', HP.favs.isPlayer(ui.pickerLeague, x.dataset.id)));
    }
    back(); box.scrollTop = top;
    if (caret) $('#picker-q').setSelectionRange(...caret);
  }
  async function loadRosterInto(lg, teamId, again) {
    const box = $('#roster'); if (!box) return;
    try {
      const r = (await LG(lg).squad(teamId, null, () => { if (!again && ui.pickerTeam === teamId && ui.pickerLeague === lg) loadRosterInto(lg, teamId, true); })).slice();
      if (ui.pickerTeam !== teamId || ui.pickerLeague !== lg || !document.body.contains(box)) return;
      r.sort((a, c) => HP.byGroup(a, c));
      const at = box.contains(document.activeElement) && document.activeElement.dataset.id; // redrawn when someone turns out to have left: keyboard focus stays
      box.innerHTML = r.map((p) => `<button class="pp" data-act="toggle-player" data-id="${HP.esc(p.id)}" data-team="${HP.esc(teamId)}" aria-pressed="${HP.favs.isPlayer(lg, p.id)}">${p.headshot ? `<img class="avatar" src="${HP.esc(HP.safeUrl(p.headshot))}" alt="" loading="lazy">` : '<span class="avatar"></span>'}<span>${HP.esc(p.name)}<small>${HP.esc(p.pos)}${p.jersey ? ' · #' + HP.esc(p.jersey) : ''}</small></span></button>`).join('') || '<div class="muted">No roster available.</div>';
      const same = at && [...box.querySelectorAll('.pp')].find((x) => x.dataset.id === at); if (same) same.focus();
    } catch (e) { if (ui.pickerTeam === teamId && ui.pickerLeague === lg && document.body.contains(box)) box.innerHTML = errBox(e.message); } // not for a team no longer chosen
  }
  function openPicker(tab, el) {
    pickerOpener = el || document.activeElement;
    ui.pickerTab = tab || 'teams';
    // a sport's tab always opens on that sport; My Sports and pages without teams keep the last one picked
    const here = view() !== 'home' && !LG(view()).special ? view() : null;
    const lg = here || (LG(ui.pickerLeague) ? ui.pickerLeague : (HP.favs.main() || {}).lg || 'nhl');
    if (lg !== ui.pickerLeague) { ui.pickerLeague = lg; ui.pickerTeam = null; } // team ids repeat across leagues
    ui.pickerQuery = ''; ui.pickerFocus = false;
    pickerInert = [...behind(), $('#drawer')].filter((x) => x && !x.hasAttribute('inert'));
    pickerInert.forEach((x) => x.setAttribute('inert', ''));
    $('#picker').classList.add('on'); $('#scrim').classList.add('on');
    renderPicker(); $('#picker-close').focus();
  }
  function closePicker() {
    const inDrawer = $('#drawer').classList.contains('on');
    const tab = ui.pickerTab;
    $('#picker').classList.remove('on');
    redrawDetail();
    pickerInert.forEach((x) => x.removeAttribute('inert')); pickerInert = [];
    if (!inDrawer) $('#scrim').classList.remove('on');
    if (inDrawer) renderDrawer();
    renderAll();
    const back = inDrawer
      ? ($(`#drawer [data-act="open-picker"][data-v="${CSS.escape(tab)}"]`) || $('#drawer-close'))
      : (pickerOpener && document.contains(pickerOpener) && pickerOpener !== document.body ? pickerOpener : null);
    pickerOpener = null;
    if (back && back.focus) back.focus();
  }

  /* ---------------- the first-visit strip: a way into the picker below that covers nothing ---------------- */
  const ONBOARD = 'hp:onboard'; // set on the very first visit, gone once a team is followed or the strip is dismissed
  let onboard = false;
  function setOnboard(on) {
    onboard = on;
    try { if (on) localStorage.setItem(ONBOARD, '1'); else localStorage.removeItem(ONBOARD); } catch (e) { /* no storage */ }
  }
  function syncOnboard() {
    if (onboard && HP.favs.all().length) setOnboard(false);
    $('#onboard').hidden = !onboard || !!ui.page;
  }

  /* ---------------- welcome: pick your teams (from the first-visit strip) ---------------- */
  /** One league at a time, in full, under its divisions or conferences. The best-known leagues come first; any league not named here follows. */
  const WELCOME_ORDER = ['nfl', 'nba', 'mlb', 'nhl', 'ncaaf', 'ncaam', 'mls', 'epl'];
  /** The team data names only the division for these two, so the conference is added here. */
  const DIVISION_CONF = {
    nba: { Atlantic: 'Eastern', Central: 'Eastern', Southeast: 'Eastern', Northwest: 'Western', Pacific: 'Western', Southwest: 'Western' },
    nhl: { Atlantic: 'Eastern', Metropolitan: 'Eastern', Central: 'Western', Pacific: 'Western' },
  };
  const BIG_CONFERENCES = ['Atlantic Coast', 'Big 12', 'Big East', 'Big Ten', 'Pac-12', 'Southeastern', 'Hockey East', 'National Collegiate Hockey']; // college lists are long: these lead
  /** Where a conference or division sits on a map, so lists read like one: Western first (on the left), Eastern last (on the right). */
  const westToEast = (name) => (/\bWest(ern)?\b/.test(name) ? 0 : /\bEast(ern)?\b/.test(name) ? 2 : 1);
  const welcome = { opener: null, picks: new Set(), q: '', inert: [], lg: 'nfl' };
  const welcomeOn = () => $('#welcome').classList.contains('on');
  const welcomeIs = (lg, id) => welcome.picks.has(`${lg}:${id}`);
  const welcomeCount = (lg) => [...welcome.picks].filter((k) => k.startsWith(`${lg}:`)).length;
  const welcomeLeagues = () => {
    const rank = (L) => { const i = WELCOME_ORDER.indexOf(L.id); return i < 0 ? WELCOME_ORDER.length : i; };
    return Object.values(HP.leagues).filter((L) => !L.special && L.teams.length).sort((a, c) => rank(a) - rank(c));
  };
  /** A league's teams as [{ label, teams }], in the order they are listed. A league with one group needs no heading (label ''). */
  function welcomeGroups(L) {
    const by = new Map();
    L.teams.forEach((t) => { if (!by.has(t.group)) by.set(t.group, []); by.get(t.group).push(t); });
    const confs = DIVISION_CONF[L.id] || {};
    const rank = (g) => (!g || g === 'FBS Independents' ? 2 : L.college && BIG_CONFERENCES.includes(g) ? 0 : 1);
    // College conferences are only names (the Big East is not "east of" the Big Ten), so they stay alphabetical.
    const side = (name) => (L.college && !/ - (East|West)$/.test(name) ? 1 : westToEast(name)); // the Sun Belt's divisions are real sides
    // "AL" of "AL West" and "AFC" of "AFC North"; nothing for MLS's "Eastern" and "Western", so their side alone decides.
    const league = (g) => confs[g] || (L.college ? String(g).replace(/ - (East|West)$/, '') : String(g).replace(/(^| )(East|West|North|South|Central|Eastern|Western)$/, ''));
    const names = [...by.keys()].sort((a, c) => rank(a) - rank(c) || side(confs[a] || '') - side(confs[c] || '') || league(a).localeCompare(league(c))
      || side(a) - side(c) || String(a).localeCompare(String(c)));
    const label = (g) => (names.length < 2 ? '' : !g ? 'Other' : confs[g] ? `${confs[g]} · ${g}` : g === 'Eastern' || g === 'Western' ? `${g} Conference` : g);
    return names.map((g) => ({ label: label(g), side: westToEast(confs[g] || String(g)), teams: by.get(g).slice().sort((a, c) => a.name.localeCompare(c.name)) }));
  }
  const welcomeBtn = (lg, t, sub, eager = false) => `<button class="team-opt" style="--tc:${tc(t)}" data-act="welcome-toggle" data-lg="${HP.esc(lg)}" data-id="${HP.esc(t.id)}" aria-pressed="${welcomeIs(lg, t.id)}"${mainAttr(welcomeMain(lg, t.id))}>${logo(t, '', eager)}<span class="n">${HP.esc(t.city)}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  const welcomeGrid = (buttons, attrs = '') => `<div class="team-grid welcome-grid"${attrs}>${buttons}</div>`;
  function renderWelcomeTabs() {
    const row = $('#welcome-tabs'); const had = row.contains(document.activeElement) ? document.activeElement.id : '';
    row.innerHTML = welcomeLeagues().map((L) => { const n = welcomeCount(L.id); const on = L.id === welcome.lg; return `<button type="button" class="pill-btn" role="tab" id="wt-${HP.esc(L.id)}" data-act="welcome-tab" data-v="${HP.esc(L.id)}" aria-controls="welcome-res" aria-selected="${on}" tabindex="${on ? 0 : -1}">${HP.esc(L.short)}${n ? ` <small>★${n}</small>` : ''}</button>`; }).join('');
    if (had) $(`#${had}`).focus(); // the buttons are new ones: keep the keyboard's place
  }
  function renderWelcomeResults() {
    const q = welcome.q.toLowerCase().trim(); const box = $('#welcome-res'); const searching = q.length >= 2;
    $('#welcome-tabs').hidden = searching; // search covers every league
    if (searching) {
      box.removeAttribute('role'); box.removeAttribute('aria-labelledby');
      const hits = []; let total = 0;
      Object.values(HP.leagues).forEach((L) => L.teams.forEach((t) => { if (`${t.name} ${t.city} ${t.abbr} ${t.group}`.toLowerCase().includes(q)) { total++; if (hits.length < 40) hits.push([L.id, t]); } }));
      const more = total > 40 ? `<p class="note" role="status">Showing first 40 of ${total} matches. Type more to narrow the list.</p>` : '';
      box.innerHTML = hits.length ? welcomeGrid(hits.map(([lg, t], i) => welcomeBtn(lg, t, `${HP.esc(t.nickname || t.group)} · <b>${HP.esc(LG(lg).short)}</b>`, i < 20)).join('')) + more : '<div class="muted welcome-none" role="status">No teams match. Try a city, a nickname or a school.</div>';
      return;
    }
    const hint = q.length === 1 ? '<p class="note" role="status">Type at least 2 letters to search across all leagues.</p>' : '';
    const L = LG(welcome.lg);
    box.setAttribute('role', 'tabpanel'); box.setAttribute('aria-labelledby', `wt-${L.id}`);
    let n = 0;
    const groups = welcomeGroups(L);
    const sections = groups.map(({ label, teams }, i) => {
      const buttons = teams.map((t) => welcomeBtn(L.id, t, HP.esc(t.nickname), n++ < 20)).join('');
      return label ? `<h3 class="welcome-lg" id="wg-${i}">${HP.esc(label)}</h3>${welcomeGrid(buttons, ` role="group" aria-labelledby="wg-${i}"`)}` : welcomeGrid(buttons);
    });
    // Where the Teams page has a shape for the league, a wide window puts its divisions or conferences side by side.
    const { cls, rows } = browseShape(L, groups);
    const cols = !rows ? 0 : cls.includes(' four') ? 4 : Math.max(2, rows);
    box.innerHTML = hint + (cols ? `<div class="welcome-cols${cols > 2 ? ' stack' : ''}" style="--cols:${cols}">${sections.map((h) => `<div>${h}</div>`).join('')}</div>` : sections.join(''));
  }
  /** After the list changes, scroll back to its start if that is now above the pinned search and tabs. */
  function welcomeListStart() {
    const under = $('#welcome .welcome-top').getBoundingClientRect().bottom - $('#welcome-res').getBoundingClientRect().top;
    if (under > 0) $('#welcome-b').scrollTop -= under;
  }
  function welcomeSwitch(lg) {
    welcome.lg = lg; renderWelcomeTabs(); renderWelcomeResults(); welcomeListStart();
    const tab = $(`#wt-${lg}`), row = $('#welcome-tabs'); // keep the open league in view on a narrow screen
    if (row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2);
  }
  function renderWelcomeFoot() {
    const n = welcome.picks.size;
    $('#welcome-f').innerHTML = `<span class="muted grow" role="status">${n ? `${n} ${n === 1 ? 'team' : 'teams'} picked` : 'Pick one or more teams.'}</span><button class="btn" data-act="welcome-skip">Cancel</button><button class="btn primary" data-act="welcome-done" ${n ? '' : 'disabled'}>Done</button>`;
  }
  function openWelcome() {
    welcome.opener = document.activeElement; welcome.picks = new Set(); welcome.q = '';
    welcome.lg = WELCOME_ORDER[0];
    $('#welcome-h').textContent = 'Pick your teams';
    $('#welcome-b').innerHTML = `<p class="welcome-lead">Follow your teams to fill the page with their games, scores and news. No sign-up, and everything stays on this device.</p>
      <div class="welcome-top"><input class="input" id="welcome-q" type="search" placeholder="Search any team, city or school" aria-label="Search teams by name, city or school" autocomplete="off">
        <div id="welcome-tabs" class="welcome-tabs" role="tablist" aria-label="League"></div></div>
      <div id="welcome-res"></div>`;
    $('#welcome-b').scrollTop = 0;
    renderWelcomeTabs();
    renderWelcomeResults(); renderWelcomeFoot();
    welcome.inert = [...behind(), $('#drawer')].filter((x) => x && !x.hasAttribute('inert'));
    welcome.inert.forEach((x) => x.setAttribute('inert', ''));
    $('#welcome').classList.add('on'); $('#scrim').classList.add('on');
    welcomeSwitch(welcome.lg); // now that it is on screen, the open tab can be scrolled into view
    // A phone keeps its keyboard down until the search box is tapped.
    if (matchMedia('(pointer: coarse)').matches) $('#welcome-h').focus(); else $('#welcome-q').focus();
  }
  function closeWelcome(apply) {
    if (!welcomeOn()) return;
    if (apply && welcome.picks.size) {
      welcome.picks.forEach((k) => { const [lg, id] = k.split(':'); if (!HP.favs.isTeam(lg, id)) HP.favs.toggleTeam(lg, id); }); // another tab may have followed it
    }
    $('#welcome').classList.remove('on');
    welcome.inert.forEach((x) => x.removeAttribute('inert')); welcome.inert = [];
    if (!$('#drawer').classList.contains('on') && !$('#picker').classList.contains('on')) $('#scrim').classList.remove('on');
    if ($('#drawer').classList.contains('on')) renderDrawer();
    renderAll();
    const back = !$('#drawer').classList.contains('on') && welcome.opener && document.contains(welcome.opener) && !welcome.opener.closest('[hidden]') ? welcome.opener : null;
    if (back && back !== document.body) back.focus(); else if (!$('#drawer').classList.contains('on')) $('#open-settings').focus();
  }

  /* ---------------- Teams and Players: the two pages after the sports in the header ---------------- */
  /** Teams are matched on this device as you type. Players are looked up in ESPN's search feed: shortly after you stop
      typing (three letters or more), or right away with Enter. Which page is open (ui.page) comes from the address, not
      from settings, so the dashboard still opens on the sport last used. */
  const PAGES = ['teams', 'players'];
  const PAGE_NAME = { teams: 'Teams', players: 'Players' };
  const browse = { q: { teams: '', players: '' }, lg: '', team: {}, seq: 0, timer: 0, players: null, busy: false, failed: false, asked: '', unfollowed: new Map(), roster: null };
  const browseWords = () => browse.q[ui.page].trim().replace(/\s+/g, ' ');
  /** Whether the open page is showing search results rather than its lists. */
  const browseSearching = () => (ui.page === 'teams' ? !!browseWords() : browse.busy || browse.failed || !!browse.players);
  /** Whether those results answer what is in the box (players are still being looked up for a moment after typing). */
  const browseAnswered = () => (ui.page === 'teams' ? !!browseWords() : !browse.busy && !!browse.players && browseWords() === browse.asked);
  const browseLeague = () => {
    const ok = (id) => !!LG(id) && !LG(id).special && LG(id).teams.length > 0 && !(ui.page === 'players' && LG(id).noPlayers);
    if (!ok(browse.lg)) browse.lg = [view(), (HP.favs.main() || {}).lg, WELCOME_ORDER[0]].find(ok);
    return LG(browse.lg);
  };
  /** A result: one card that opens its page, with a star on it that follows or unfollows. */
  function browseItem(kind, lg, id, color, name, on, inner, extra = '') {
    const v = `${kind}|${HP.esc(lg)}|${HP.esc(id)}`;
    const opens = kind === 'player' && LG(lg).events ? 'data-act="find-follow" data-v' : 'data-nav'; // an athlete has no page: the row follows
    return `<div class="find-item" style="--tc:${color}"><button type="button" class="find-row" ${opens}="${v}">${inner}</button>${extra}<button type="button" class="find-star${kind === 'team' ? (HP.favs.isMain(lg, id) ? ' main' : ' team') : ''}" data-act="find-follow" data-v="${v}" aria-pressed="${on}" aria-label="Follow ${HP.esc(name)} (${HP.esc(LG(lg).short)})" title="Follow ${HP.esc(name)}"><span aria-hidden="true">${on ? '★' : '☆'}</span></button></div>`;
  }
  function teamRow(lg, t, where) {
    const name = t.city && t.nickname ? `${t.city} ${t.nickname}` : t.name;
    const sub = where ? `${HP.esc(LG(lg).name)}${t.group && t.group !== LG(lg).name ? ' · ' + HP.esc(t.group) : ''}` : '';
    const main = HP.favs.isMain(lg, t.id);
    // Beside a followed team in the lists that mix leagues (Your teams and search results): which is the main one, or a button to make it so.
    const extra = !where || !HP.favs.isTeam(lg, t.id) ? '' : main ? '<span class="find-main main">Main team</span>' : `<button type="button" class="find-main" data-act="team-main" data-id="${HP.esc(`${lg}:${t.id}`)}" aria-label="Make main team: ${HP.esc(name)}">Make main</button>`;
    return browseItem('team', lg, t.id, tc(t), name, HP.favs.isTeam(lg, t.id), `${logo(t)}<span class="n">${HP.esc(name)}${sub ? `<small>${sub}</small>` : ''}</span>`, extra);
  }
  /** `where` says which team and league, for lists that mix them; a roster already says so above it. */
  function playerRow(p, where) {
    const t = LG(p.lg).teamById(p.teamId);
    const hs = HP.safeUrl(p.headshot);
    const photo = hs ? `<img class="avatar" src="${HP.esc(hs)}" alt="" loading="lazy">` : '<span class="avatar"></span>';
    const sub = [p.pos, p.jersey ? '#' + p.jersey : '', where && t ? t.name : '', where ? LG(p.lg).short : ''].filter(Boolean).join(' · ');
    return browseItem('player', p.lg, p.id, t ? tc(t) : 'var(--border)', p.name, HP.favs.isPlayer(p.lg, p.id), `${photo}<span class="n">${HP.esc(p.name)}${sub ? `<small>${HP.esc(sub)}</small>` : ''}</span>`);
  }
  const favTeams = () => HP.favs.all().map((f) => [f.lg, LG(f.lg).teamById(f.id)]).filter((x) => x[1]); // read-only, main team first
  const favPlayers = () => Object.keys(HP.leagues).flatMap((lg) => ((S().favorites[lg] || {}).players || []).map((p) => Object.assign({ lg }, p))); // read-only, like the list above
  /** Followed players who have a team: the ones My players shows (athletes in the event sports have cards of their own). */
  const rosterPlayers = () => favPlayers().filter((p) => !LG(p.lg).events);
  const browseGrid = (rows) => `<div class="browse-grid">${rows.join('')}</div>`;
  const browseGroup = (label, rows, id) => `<section class="card browse-group" aria-labelledby="${id}"><div class="card-h"><h3 id="${id}">${HP.esc(label)}</h3></div><div class="browse-list">${rows.join('')}</div></section>`;
  const browseMine = (label, rows) => (rows.length ? `<section class="browse-mine" data-sec="mine" aria-labelledby="browse-mine-h"><h3 class="find-h" id="browse-mine-h">${label}</h3>${browseGrid(rows)}</section>` : '');

  /** How the Teams page lays a league's cards out so that wrapping never puts a Western group under, or right of, an Eastern one.
      In two columns each is read top to bottom: the two conferences of a pro league (NFL, MLB) or its West and East (NBA, NHL).
      Wider pages give the NFL a row of four for each conference, baseball a row of three for each league, and hockey all four. */
  function browseShape(L, groups) {
    if (L.college) return { cls: '' };
    const west = groups.filter((g) => g.side === 0).length;
    const perRow = { nfl: ' four', mlb: ' three' }[L.id];
    if (perRow) return { cls: ` halves${perRow}`, rows: groups.length / 2 };
    const two = west && groups.filter((g) => g.side === 2).length === west;
    return two ? { cls: ` halves${west === 2 ? ' four' : ''}`, rows: west } : { cls: '' };
  }

  /** Every team in the open league, one card per conference or division (the same grouping as the first-visit picker). */
  function teamsBody() {
    const L = browseLeague();
    const groups = welcomeGroups(L);
    const shape = browseShape(L, groups);
    const all = groups.map(({ label, teams }, i) => (label ? browseGroup(label, teams.map((t) => teamRow(L.id, t)), `bg-${i}`) : browseGrid(teams.map((t) => teamRow(L.id, t))))).join('');
    return browseMine('Your teams', favTeams().map(([lg, t]) => teamRow(lg, t, true)))
      + `<div data-sec="all" id="browse-panel" role="tabpanel" aria-labelledby="bt-${HP.esc(L.id)}"><div class="${groups.length > 1 ? `browse-groups${shape.cls}` : ''}"${shape.rows ? ` style="--rows:${shape.rows}"` : ''}>${all}</div></div>`;
  }

  /** Your players, then one team's roster at a time: ESPN lists players by team, not by league. */
  function playersBody() {
    const L = browseLeague();
    const groups = welcomeGroups(L);
    const mine = HP.favs.teams(L.id).find((id) => L.teamById(id));
    const team = L.teamById(browse.team[L.id]) || L.teamById(mine) || groups[0].teams[0];
    const opts = groups.map(({ label, teams }) => {
      const o = teams.map((t) => `<option value="${HP.esc(t.id)}"${t.id === team.id ? ' selected' : ''}>${HP.esc(t.name)}</option>`).join('');
      return label ? `<optgroup label="${HP.esc(label)}">${o}</optgroup>` : o;
    }).join('');
    const r = browse.roster && browse.roster.key === `${L.id}:${team.id}` ? browse.roster : loadRoster(L, team.id);
    let body;
    if (r.failed) body = '<div class="empty">Couldn\'t load this roster right now.<br><br><button type="button" class="btn" id="browse-retry" data-act="browse-retry">Try again</button></div>';
    else if (!r.list) body = '<p class="find-status">Loading roster…</p>';
    else if (!r.list.length) body = '<div class="empty">ESPN has no roster for this team right now.</div>';
    else {
      const by = new Map();
      r.list.forEach((p) => { if (!by.has(p.group)) by.set(p.group, []); by.get(p.group).push(playerRow(p)); });
      body = `<div class="browse-groups">${[...by].map(([label, rows], i) => browseGroup(label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Roster', rows, `br-${i}`)).join('')}</div>`;
    }
    return browseMine('Your players', favPlayers().map((p) => playerRow(p, true)))
      + `<div data-sec="all" id="browse-panel" role="tabpanel" aria-labelledby="bt-${HP.esc(L.id)}">
        <div class="browse-pick"><label for="browse-team">Team</label><select class="input" id="browse-team">${opts}</select>${navBtn('team', L.id, team.id, 'Team page ›', 'pill-btn')}</div>${body}</div>`;
  }
  /** Asks ESPN for a roster once, and draws the page again when it answers (if it is still the one wanted). */
  function loadRoster(L, teamId) {
    const r = browse.roster = { key: `${L.id}:${teamId}`, list: null, failed: false };
    const done = () => { if (browse.roster === r && ui.page === 'players' && !(browse.busy || browse.failed || browse.players)) renderBrowseResults(); };
    const take = (list) => {
      r.list = list.filter((p) => /^\d+$/.test(p.id)).map((p) => Object.assign({ lg: L.id, teamId }, p))
        .sort((a, c) => HP.byGroup(a, c));
      done();
    };
    L.squad(teamId, null, () => L.squad(teamId).then(take, () => {})).then(take, () => { r.failed = true; done(); });
    return r;
  }

  function renderBrowseTabs() {
    const row = $('#browse-tabs'); const had = row.contains(document.activeElement) ? document.activeElement.id : '';
    const open = browseLeague().id;
    row.innerHTML = welcomeLeagues().filter((L) => !(ui.page === 'players' && L.noPlayers)).map((L) => { const on = L.id === open; const n = ui.page === 'teams' ? HP.favs.teams(L.id).length : ((S().favorites[L.id] || {}).players || []).length; return `<button type="button" class="pill-btn" role="tab" id="bt-${HP.esc(L.id)}" data-act="browse-tab" data-v="${HP.esc(L.id)}" aria-controls="browse-panel" aria-selected="${on}" tabindex="${on ? 0 : -1}">${HP.esc(L.short)}${n ? ` <small>★${n}</small>` : ''}</button>`; }).join('');
    if (had) $(`#${had}`).focus();
  }
  /** Everything under the search box (which keeps its text and focus while this changes). */
  function renderBrowseResults() {
    const box = $('#browse-res'), status = $('#browse-status'); if (!box) return;
    const say = (msg) => { if (status.textContent !== msg) status.textContent = msg; };
    const q = browseWords();
    const searching = browseSearching();
    $('#browse-tabs').hidden = searching; // a search covers every sport
    let html, msg = '';
    if (!searching) html = ui.page === 'teams' ? teamsBody() : playersBody();
    else if (ui.page === 'teams') {
      const hits = HP.findTeams(q, 60);
      html = hits.length ? browseGrid(hits.map((h) => teamRow(h.lg, h.team, true))) : '';
      if (!hits.length) msg = 'No teams match. Try a city, a nickname or a school.';
      else if (hits.fuzzy) msg = `No exact match for "${q}". Showing ${hits.length === 1 ? 'the closest team' : `the ${hits.length} closest teams`}.`;
      else msg = `${hits.length === 60 ? '60 or more' : hits.length} ${hits.length === 1 ? 'team' : 'teams'}.`;
    } else if (browse.busy) { // what is there stays up until the answer arrives, with its stars kept true
      box.querySelectorAll('.find-star').forEach((b) => {
        const [, lg, id] = b.dataset.v.split('|'), on = HP.favs.isPlayer(lg, id);
        b.setAttribute('aria-pressed', on); b.firstElementChild.textContent = on ? '★' : '☆';
      });
      return say('Searching…');
    }
    else if (browse.failed) { msg = "Couldn't search for players right now. Check your connection and try again."; html = '<div class="empty"><button type="button" class="btn" data-act="browse-search-retry">Try again</button></div>'; }
    else {
      const n = browse.players.length;
      html = n ? browseGrid(browse.players.map((p) => playerRow(p, true))) : '';
      if (!n) msg = `No players found for "${browse.asked}" in the leagues HomePlate covers.`;
      else if (browse.players.fuzzy) msg = `No exact match for "${browse.asked}". Showing ${n === 1 ? 'the closest name' : `the ${n} closest names`}.`;
      else msg = `${n} ${n === 1 ? 'player' : 'players'} for "${browse.asked}".`;
    }
    // Keep the keyboard's place: the same button, in the same part of the page, at the same height on screen.
    const had = box.contains(document.activeElement) ? document.activeElement : null;
    let back = null;
    if (had) {
      // A "Make main" button that is gone after the redraw hands over to its own team's row, never to a star, which would unfollow.
      const team = had.dataset.act === 'team-main' ? CSS.escape(`team|${had.dataset.id.replace(':', '|')}`) : '';
      const sel = team ? `[data-act="team-main"][data-id="${CSS.escape(had.dataset.id)}"]` : had.id ? `#${CSS.escape(had.id)}` : had.dataset.v ? `.${had.classList[0]}[data-v="${CSS.escape(had.dataset.v)}"]` : had.dataset.nav ? `[data-nav="${CSS.escape(had.dataset.nav)}"]` : '';
      const sec = had.closest('[data-sec]');
      const mine = !!sec && sec.dataset.sec === 'mine';
      const at = mine ? [...sec.querySelectorAll('.find-item')].indexOf(had.closest('.find-item')) : 0;
      back = { sel, team, mine, at, sec: sec ? `[data-sec="${sec.dataset.sec}"] ` : '', top: had.getBoundingClientRect().top };
    }
    box.innerHTML = html;
    say(msg);
    if (back) {
      let el = back.sel && box.querySelector(back.sec + back.sel);
      if (!el && back.team) el = box.querySelector(`${back.sec}.find-row[data-nav="${back.team}"]`);
      if (!el && back.mine) { // unfollowed from your own list: stay up there, on the next star, not on its copy further down
        const stars = box.querySelectorAll('[data-sec="mine"] .find-star');
        (stars[Math.min(back.at, stars.length - 1)] || $('#browse-tabs [aria-selected="true"]')).focus({ preventScroll: true });
        return;
      }
      if (!el && back.sel) el = box.querySelector(back.sel);
      if (el) { el.focus({ preventScroll: true }); window.scrollBy(0, el.getBoundingClientRect().top - back.top); } else $('#browse-q').focus({ preventScroll: true });
    }
  }
  /** Draws the open page into the dashboard's place; drawing it again only refreshes what is under the search box. */
  function renderBrowse() {
    const root = $('#layout');
    if (root.dataset.page !== ui.page) {
      const teams = ui.page === 'teams';
      root.dataset.page = ui.page; root.dataset.sig = ''; root.style.minHeight = '';
      root.innerHTML = `<section class="browse" aria-labelledby="browse-h">
        <div class="browse-head"><h2 id="browse-h">${PAGE_NAME[ui.page]}</h2>
          <form class="find-form" role="search" aria-label="${teams ? 'Find a team' : 'Find a player'}" data-browse>
            <input class="input" id="browse-q" type="search" maxlength="60" value="${HP.esc(browse.q[ui.page])}" placeholder="${teams ? 'Team, city or school' : 'Player name'}" aria-label="${teams ? 'Team, city or school' : 'Player name'}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
          </form></div>
        ${teams ? '' : '<p class="find-note">What you type here is sent to ESPN as you type, to find matching players.</p>'}
        <div id="browse-tabs" class="browse-tabs" role="tablist" aria-label="Sport"></div>
        <p class="find-status" id="browse-status" role="status" aria-live="polite"></p>
        <div id="browse-res"></div>
      </section>`;
      $('#foot-weather').hidden = true;
      renderBrowseTabs(); renderBrowseResults(); showSportTab(); return;
    }
    renderBrowseTabs(); renderBrowseResults();
  }
  /** Drop any search still waiting or in flight, and what it found. */
  function browseReset() {
    clearTimeout(browse.timer); browse.seq++; browse.players = null; browse.busy = false; browse.failed = false; browse.asked = '';
  }
  /** Moves to or away from a page: nothing typed is carried along, and nothing more is sent. */
  function setPage(page) {
    if (ui.page === page) return false;
    if (!ui.page) browse.lg = ''; // coming from the dashboard, open on the sport you were looking at
    ui.page = page; browse.q = { teams: '', players: '' }; browse.unfollowed.clear(); browse.roster = null; browseReset();
    return true;
  }
  function browseSwitch(lg) {
    browse.lg = lg; renderBrowseTabs(); renderBrowseResults(); showSportTab();
  }
  function showSportTab() {
    const lg = browseLeague().id, tab = $(`#bt-${lg}`), row = $('#browse-tabs'); // keep the open sport in view on a narrow screen
    if (row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2);
  }
  /** The box changed. Teams answer at once; players after a pause, so every letter is not a request. */
  function browseType(value) {
    browse.q[ui.page] = value;
    if (ui.page === 'teams') { renderBrowseResults(); return; }
    const q = browseWords();
    if (q.length >= 2 && q === browse.asked && !browse.failed) return;
    if (q.length < 3) { browseReset(); renderBrowseResults(); if (q.length === 2) { const st = $('#browse-status'); if (st) st.textContent = 'Type at least 3 letters, or press Enter to search.'; } return; }
    clearTimeout(browse.timer); browse.seq++; browse.busy = true; browse.failed = false; browse.asked = '';
    renderBrowseResults();
    browse.timer = setTimeout(browsePlayersGo, 350);
  }
  async function browsePlayersGo() {
    if (ui.page !== 'players') return;
    const q = browseWords();
    clearTimeout(browse.timer);
    if (q.length < 2) return;
    const mine = ++browse.seq;
    browse.busy = true; browse.failed = false; browse.asked = q; renderBrowseResults();
    try { const r = await HP.findPlayers(q, 40, () => mine !== browse.seq); if (mine !== browse.seq) return; browse.players = r; } catch (e) { if (mine !== browse.seq) return; browse.players = null; browse.failed = true; }
    browse.busy = false; renderBrowseResults();
  }
  function browseFollow(el) {
    const [kind, lg, id] = String(el.dataset.v).split('|');
    if (kind === 'team') {
      HP.favs.toggleTeam(lg, id);
      HP.applyTheme(); // the main team may have changed, and a theme can follow its colors
      if (HP.favs.isTeam(lg, id)) suggestOtherSports(lg, id);
    } else {
      const shown = [...(browse.players || []), ...((browse.roster && browse.roster.list) || []), ...favPlayers()];
      const p = shown.find((x) => x.lg === lg && x.id === id) || browse.unfollowed.get(`${lg}:${id}`);
      if (!p) return;
      const first = !rosterPlayers().length;
      if (HP.favs.isPlayer(lg, id)) browse.unfollowed.set(`${lg}:${id}`, p); // so its star can be pressed again while the row is still up
      HP.favs.togglePlayer(lg, p);
      // The first player you follow brings My players onto the dashboard, next time it is drawn (its columns are needed).
      if (LG(lg).events) followToast(lg, { id, name: p.name });
      else if (first && HP.favs.isPlayer(lg, id)) wantPlayersWidget(true);
    }
    renderTabs(); renderBrowseTabs(); renderBrowseResults();
  }
  /** Arrow keys move through search results (left and right between a row and its star); Enter in the box opens the top one. */
  function browseKeys(e) {
    if (!ui.page || !e.target.closest || !e.target.closest('.browse') || e.altKey || e.ctrlKey || e.metaKey) return false; // Alt+Left is the browser's Back
    const tab = e.target.closest('#browse-tabs [role="tab"]');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const ids = welcomeLeagues().map((L) => L.id), i = ids.indexOf(tab.dataset.v), n = ids.length;
      browseSwitch(ids[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowLeft' ? n - 1 : 1)) % n]);
      $(`#bt-${browse.lg}`).focus();
      return true;
    }
    const items = [...document.querySelectorAll('#browse-res .find-item')]; const input = $('#browse-q');
    const rows = items.map((x) => x.querySelector('.find-row'));
    if (e.target === input && e.key === 'ArrowDown' && rows.length) { e.preventDefault(); rows[0].focus(); return true; }
    const answered = browseAnswered();
    if (e.target === input && e.key === 'Enter' && !e.isComposing && answered && rows.length) { e.preventDefault(); rows[0].click(); return true; }
    const item = e.target.closest('#browse-res .find-item'); const i = items.indexOf(item);
    if (i < 0) return false;
    const col = e.target.classList.contains('find-star') ? '.find-star' : '.find-row';
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const across = [...item.querySelectorAll('.find-row, button.find-main, .find-star')];
      across[Math.min(across.length - 1, Math.max(0, across.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1)))].focus();
      return true;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'ArrowUp' && i === 0) input.focus(); else items[e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : Math.min(items.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))].querySelector(col).focus();
      return true;
    }
    return false;
  }
  /** The search over every sport, team and player (js/search.js): the header's button, the / key, and Ctrl or Cmd + K. */
  const openSearch = (el) => loadSearch().then(() => HP.search.open(el)).catch(() => toast("Couldn't open search. Check your connection and try again."));
  /** Whether something else already covers the page, so a search shortcut should leave it be. */
  const searchBlocked = () => welcomeOn() || $('#themes').open || $('#move').open || $('#picker').classList.contains('on') || $('#drawer').classList.contains('on') || !$('#board').hidden;

  /* ---------------- events ---------------- */
  /** Show the week before or after in the Games widget's strip. The picked day and its games stay until a day is pressed. */
  function stepWeek(dir) {
    if (!ui.stripStart) return;
    ui.stripStart = HP.addDays(ui.stripStart, 7 * dir);
    document.querySelectorAll('.day-list:not(.day-ghost)').forEach((list) => slideWeek(list, dir));
    // A screen reader hears which week is up, since nothing else on the page changes.
    const day = (d) => d.toLocaleDateString([], { month: 'long', day: 'numeric' });
    document.querySelectorAll('.week-say').forEach((x) => { x.textContent = `${day(ui.stripStart)} to ${day(HP.addDays(ui.stripStart, 6))}`; });
  }
  /** Show another day in the Games widget and the calendars. */
  const setDay = (d) => keepFocus(['games', 'calendar'], () => { ui.date = d; ui.stripFor = ''; ui.calMonth = monthStart(d); });
  /* ---------------- scoreboard mode: today's games, big, full screen ---------------- */
  const board = { timer: 0, opener: null, seq: 0, favs: false };
  const behind = () => [$('.top'), $('.wrap'), $('#detail'), $('#wfull')]; // what the board covers
  const underPanel = () => [$('.wrap'), $('#detail')]; // what a full screen widget covers: not the header
  /** The panel and its backdrop start where the header ends. */
  const placeFull = () => { const b = $('#wfull'); if (!b.hidden) b.style.top = `${Math.max(0, $('.top').getBoundingClientRect().bottom)}px`; };
  let lastTopH = 0;
  function syncTopHeight() {
    const h = Math.round($('.top').getBoundingClientRect().height);
    if (h > 0 && h !== lastTopH) { lastTopH = h; document.documentElement.style.setProperty('--top-h', `${h}px`); }
    placeFull();
  }
  window.addEventListener('resize', syncTopHeight);
  function boardTile(g, multi) {
    const lg = g.league; const started = g.state === 'in' || g.state === 'post';
    const hide = started && hidesNow(g);
    const favId = HP.favs.gameFav(lg, g); const ft = favId ? teamOf(lg, favId) : null;
    const lost = (x, o) => gameLost(x, o, g, hide);
    const rec = (x) => (x.record && !hidesRec(lg, x.id) ? `<small class="rec">${HP.esc(x.record)}</small>` : '');
    const row = (x, o) => `<div class="bt-tm${lost(x, o) ? ' lost' : ''}">${logo(x)}<span class="nm">${rankTag(x)}${HP.esc(x.short || x.name)}${rec(x)}</span><span class="sc">${started ? (hide ? '–' : HP.esc(x.score ?? '')) : ''}</span></div>`;
    const rev = hide ? ` <button type="button" class="pill-btn" data-act="board-reveal" data-id="${HP.esc(gkey(g))}">Reveal</button>` : '';
    const status = (g.state === 'in' ? `${HP.liveChip(g.league)} ${HP.esc(g.status)}` : g.state === 'pre' ? HP.esc(HP.fmtGameTime(g, h24())) : g.state === 'post' ? `${HP.esc(postStatus(g, hide) + shootText(g, hide))} · ${HP.esc(HP.fmtGameTime(g, h24()))}` : HP.esc(g.status || '')) + (multi ? ` ${lgTag(lg)}` : '') + rev;
    const tv = (g.state === 'in' || g.state === 'pre') && g.broadcasts.length ? `<span class="bt-tv">📺 ${HP.esc(g.broadcasts.slice(0, 2).join(', '))}</span>` : '';
    return `<div class="bt${g.state === 'in' ? ' is-live' : ''} navcard${favId ? ' fav' : ''}" data-nav="game|${HP.esc(lg)}|${HP.esc(g.id)}" data-lg="${HP.esc(g.league)}" data-g="${HP.esc(gkey(g))}" style="--tc:${ft ? tc(ft) : 'transparent'}">${row(g.away, g.home)}${row(g.home, g.away)}<div class="bt-st"><span>${status}</span>${tv}${navBtn('game', lg, g.id, '›', 'dt-lnk dt-chev', ` aria-label="Game details, ${HP.esc(g.away.short)} ${HP.vsAt(g)} ${HP.esc(g.home.short)}"`)}</div></div>`;
  }
  async function renderBoard() {
    const seq = ++board.seq; const box = $('#board-b');
    $('#board-title').textContent = `${tabName()} · ${HP.fmtDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}`;
    const onlyFavs = board.favs && ctxFavs().length > 0;
    const filter = $('#board-filter'); filter.hidden = !ctxFavs().length;
    filter.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.v === 'favorites') === onlyFavs)));
    const lgs = sportsShown('games', ctxLeagues());
    if (!lgs.length) { box.innerHTML = `<div class="empty">Follow teams to see their games here.</div>`; return; }
    const run = HP.cache.run(); const day = new Date();
    const lists = await Promise.all(lgs.map((lg) => LG(lg).scoreboard(day, run).catch(() => null)));
    if (seq !== board.seq || $('#board').hidden) return;
    const rank = (g) => (g.state === 'in' ? 0 : g.state === 'pre' ? 1 : 2);
    const games = lists.flatMap((gs, i) => (gs || []).map((g) => ({ g, fav: !!HP.favs.gameFav(lgs[i], g) }))).filter((x) => x.fav || !onlyFavs);
    games.sort((a, b) => (b.fav - a.fav) || (rank(a.g) - rank(b.g)) || (new Date(a.g.date) - new Date(b.g.date)));
    if (lists.every((x) => !x)) {
      const note = `<div class="board-warn" role="status">Couldn't update scores, so what's shown may be out of date. Trying again shortly.</div>`;
      if (!box.querySelector('.bt')) box.innerHTML = `<div class="empty">Couldn't load scores. Trying again shortly.</div>`;
      else if (!box.querySelector('.board-warn')) box.insertAdjacentHTML('afterbegin', note);
      return;
    }
    const failedIds = lgs.filter((_, i) => !lists[i]);
    const failed = failedIds.map((lg) => LG(lg).short || LG(lg).name);
    const warn = run.fellBack || failed.length ? `<div class="board-warn" role="status">${failed.length ? `Couldn't load ${HP.esc(failed.join(', '))}. ` : ''}${run.fellBack ? 'Offline: these may be saved scores, not live ones. ' : ''}Trying again shortly.</div>` : '';
    const multi = new Set(games.map((x) => x.g.league)).size > 1;
    // A league that didn't load may hold one of yours, so an empty list can't say none of them play.
    const unknown = onlyFavs && ctxFavs().some((f) => failedIds.includes(f.lg));
    const none = unknown ? 'No games for your teams in the sports that loaded.' : onlyFavs ? 'None of your teams play today.' : 'No games today.';
    const before = scoresIn(box);
    const had = box.contains(document.activeElement) ? document.activeElement : null; // redrawing must not drop a keyboard user's place
    const game = had && had.closest('.bt') && had.closest('.bt').dataset.g;
    box.innerHTML = warn + (games.length ? HP.unlive(games.map((x) => boardTile(x.g, multi)).join(''), HP.oldLeagues(run)) : `<div class="empty">${none}</div>`);
    markScores(box, before);
    if (had) (box.querySelector(`.bt[data-g="${CSS.escape(game || '')}"] .dt-chev`) || $('#board-on')).focus({ preventScroll: true }); // that game's chevron (Reveal is gone once pressed)
  }
  function openBoard() {
    if (!screenMode.on || (LG(view()) && LG(view()).special)) return;
    if (ui.editing) setEditing(false); // a game tile opens nothing while the layout is being edited
    const b = $('#board'); board.opener = $('#open-board');
    b.hidden = false; document.body.classList.add('board-on'); behind().forEach((x) => x.setAttribute('inert', ''));
    $('#board-b').replaceChildren();
    const tick = () => { $('#board-clock').textContent = HP.fmtTime(new Date(), h24()); };
    board.n = 0; tick(); renderBoard();
    clearInterval(board.timer);
    board.timer = setInterval(() => { tick(); if (!document.hidden && ++board.n % 15 === 0 && S().autoRefresh) renderBoard(); }, 2000); // scores every 30s
    $('#board-on').focus();
  }
  /** Back to the full screen dashboard. */
  function closeBoard() {
    const b = $('#board'); if (b.hidden) return;
    clearInterval(board.timer); board.seq++;
    b.hidden = true; document.body.classList.remove('board-on'); behind().forEach((x) => x.removeAttribute('inert'));
    const back = board.opener; board.opener = null;
    if (back && back.focus) back.focus();
  }

  /* ---------------- full screen: the dashboard first, with the scoreboard one press away ---------------- */
  const screenMode = { on: false, wake: null };
  /** The header's button, its Dashboard/Scoreboard switch, and the page styles that go with them. */
  function syncScreen() {
    // Rearrange works on the dashboard and on team and player pages. The Teams, Players and Formula 1 pages, and game and stat pages, have no layout.
    const r = HP.detail && HP.detail.current(); const edit = $('#edit-layout');
    edit.hidden = r ? r.kind !== 'team' && r.kind !== 'player' : !!ui.page || !!(LG(view()) && LG(view()).special);
    edit.setAttribute('aria-pressed', String(r ? HP.detail.arranging() : ui.editing));
    edit.setAttribute('aria-label', r ? 'Rearrange this page' : 'Rearrange dashboard');
    const btn = $('#full-screen'); const label = screenMode.on ? 'Exit full screen' : 'Full screen';
    btn.setAttribute('aria-label', label); btn.title = label;
    document.body.classList.toggle('screen-on', screenMode.on);
    $('#screen-dash').setAttribute('aria-pressed', String(!document.body.classList.contains('has-detail'))); // a game or team page is not the dashboard
    $('#screen-view').hidden = !screenMode.on || !!ui.page || !!(LG(view()) && LG(view()).special); // no games for a scoreboard there
  }
  /** A screen left up to watch should not dim. The browser drops the lock when the tab is hidden, so it is asked for again on return. */
  function keepAwake() {
    if (!screenMode.on || screenMode.wake || document.hidden || !(navigator.wakeLock && navigator.wakeLock.request)) return;
    navigator.wakeLock.request('screen').then((w) => {
      if (!screenMode.on || screenMode.wake) { w.release().catch(() => {}); return; }
      screenMode.wake = w;
      w.addEventListener('release', () => { if (screenMode.wake === w) screenMode.wake = null; });
    }, () => {});
  }
  function enterScreen() {
    screenMode.on = true; syncScreen(); keepAwake();
    // Fullscreen needs a click and no permission; if the browser says no (or has none, as on iPhone), the mode still works in the window.
    const root = document.documentElement;
    if (root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().then(() => { if (!screenMode.on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, () => {});
  }
  function exitScreen() {
    if (!screenMode.on) return;
    // Focus moves to the header only if it would be lost: a game page or full screen widget keeps it.
    const at = document.activeElement; const btn = $('#full-screen');
    const lost = !at || at === document.body || at === btn || $('#board').contains(at) || $('#screen-view').contains(at);
    board.opener = null; closeBoard();
    screenMode.on = false; syncScreen();
    if (screenMode.wake) { screenMode.wake.release().catch(() => {}); screenMode.wake = null; }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (lost) { btn.focus({ preventScroll: true }); setTimeout(() => btn.focus({ preventScroll: true }), 100); } // leaving full screen can move focus, so give it back a moment later too
  }
  const toggleScreen = () => (screenMode.on ? exitScreen() : enterScreen());
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; keepAwake(); if (!$('#board').hidden) { board.n = 0; renderBoard(); } });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) exitScreen(); });
  // A game tile leaves the scoreboard and opens that game's page, still in full screen (capture phase: before the page is opened).
  document.addEventListener('click', (e) => {
    const el = !$('#board').hidden && e.target.closest && e.target.closest('#board [data-nav]');
    if (!el) return;
    const inner = e.target.closest('a, button');
    if (inner && inner !== el && el.contains(inner)) return;
    board.opener = null; closeBoard();
    $('#open-board').focus({ preventScroll: true }); // the game page hands focus back here when it closes
  }, true);
  // As the browser's own Esc does, leave full screen altogether. Capture phase, so it doesn't also close a team page underneath.
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#board').hidden) { e.stopImmediatePropagation(); exitScreen(); } }, true);

  /* ---------------- full screen widgets: the same widget, drawn large in a panel under the header ----------------
     ✕, Esc, Back or a click on the blurred page around the panel closes it. The header stays usable:
     using it closes the panel first. Opening adds one history entry that keeps the address, so on a
     phone the Back gesture returns to the dashboard instead of leaving the page. */
  const full = { id: '', opener: null, seq: 0, sig: '', pushed: false };
  async function renderFull() {
    const id = full.id; if (!id || !W[id]) return;
    const seq = ++full.seq; const box = $('#wfull-b'); const head = $('#wfull-head');
    const h = W[id].head ? W[id].head() : '';
    if (full.sig !== h) { head.innerHTML = h; full.sig = h; }
    const run = HP.cache.run();
    try {
      const html = await W[id].body(run, true);
      if (seq !== full.seq || $('#wfull').hidden) return;
      draw(box, id, staleHtml(run, html));
    } catch (e) {
      if (seq !== full.seq || $('#wfull').hidden) return;
      box.innerHTML = errBox(e.message || 'network error');
      HP.tables.enhance(box);
    }
  }
  function openFull(el) {
    const id = el && el.dataset.v; if (!id || !W[id] || !W[id].full) return;
    const b = $('#wfull'); full.opener = el; full.id = id; full.sig = '';
    $('#wfull-t').textContent = fullName(id); $('#wfull-head').replaceChildren(); $('#wfull-b').innerHTML = skeleton(5);
    HP.tables.enhance($('#wfull-b')); // drops the last widget's key button
    b.hidden = false; placeFull(); document.body.classList.add('wfull-on'); underPanel().forEach((x) => x.setAttribute('inert', ''));
    syncRoute(); // so going Back over the entry below lands on an address that names this tab (a bare '/' would mean My Sports)
    try { history.pushState({ hpFull: id }, '', location.pathname + location.search + location.hash); full.pushed = true; } catch (e) { /* closing still works without the history entry */ }
    renderFull();
    $('#wfull-close').focus();
  }
  /** Hide it without touching history (the browser already went back, or another page is opening). */
  function hideFull() {
    const b = $('#wfull'); if (b.hidden) return;
    HP.tables.closeKeys();
    full.id = ''; full.seq++; full.pushed = false;
    b.hidden = true; document.body.classList.remove('wfull-on'); underPanel().forEach((x) => x.removeAttribute('inert'));
    const back = full.opener; full.opener = null;
    if (back && document.contains(back) && back.focus) back.focus();
  }
  /** Close from the ✕ button or Esc: go Back over the entry opening it added, which hides it. */
  function closeFull() {
    if ($('#wfull').hidden) return;
    if (!full.pushed) { hideFull(); return; }
    full.pushed = false; history.back(); // cleared first, so a second click before Back lands cannot go back twice
  }
  window.addEventListener('popstate', () => { if (!$('#wfull').hidden && !(history.state && history.state.hpFull)) hideFull(); });
  // A team or player link inside it leaves the overlay and opens that page on the dashboard.
  document.addEventListener('click', (e) => {
    if ($('#wfull').hidden || !e.target.closest || !e.target.closest('#wfull [data-nav]')) return;
    try { if (full.pushed) history.replaceState(null, '', location.pathname + location.search + location.hash); } catch (err) { /* see openFull */ }
    full.opener = null; hideFull();
  }, true);
  // A click on the blurred page around the panel closes it.
  // Like the game and team pages, it takes a press that started there too: selecting text and letting go outside is not a click outside.
  let pressed = null;
  $('#wfull').addEventListener('pointerdown', (e) => { pressed = e.target; });
  $('#wfull').addEventListener('click', (e) => { if (e.target === e.currentTarget && pressed === e.currentTarget) closeFull(); });
  // Using the header closes it too, then the header does its usual job (capture phase: before that job runs).
  document.addEventListener('click', (e) => {
    const hit = !$('#wfull').hidden && e.target.closest && e.target.closest('.top a, .top button');
    if (!hit || (hit.tagName === 'A' && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey))) return; // opening in a new tab leaves this one as it is
    const goes = ['home', 'view'].includes(hit.dataset.act) && hit.dataset.v !== view(); // a tab change takes over the entry opening added (see pushRoute)
    const added = full.pushed;
    full.opener = null; hideFull();
    if (added && !goes) history.back();
  }, true);
  // Capture phase, so Esc closes only this and not a page or edit mode underneath it.
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#wfull').hidden && !$('#picker').classList.contains('on') && !$('#drawer').classList.contains('on') && !welcomeOn()) { e.stopImmediatePropagation(); closeFull(); } }, true);
  /** Puts away whatever lies over the dashboard (scoreboard mode, a full screen widget, Customize, the pickers), so a page opened from a celebration is on show. */
  function uncover() {
    board.opener = null; closeBoard();
    if (!$('#wfull').hidden) {
      try { if (full.pushed) history.replaceState(null, '', location.pathname + location.search + location.hash); } catch (e) { /* see openFull */ }
      full.opener = null; hideFull();
    }
    closeThemes();
    if (welcomeOn()) closeWelcome(true);
    if ($('#picker').classList.contains('on')) closePicker();
    if ($('#drawer').classList.contains('on')) closeDrawer();
    if (ui.editing) setEditing(false); // links on a page do nothing while the layout is being edited
  }
  /** A menu inside it changed: save it like the card's own menu would, redraw everywhere, and keep focus on the menu. */
  function fullChanged(el) {
    const id = full.id; const sel = el.id ? `#${CSS.escape(el.id)}` : `[data-wpref="${CSS.escape(el.dataset.wpref || '')}"]`;
    const back = () => { const n = document.querySelector('#wfull ' + sel); if (n) n.focus(); };
    if (el.dataset.stGroup !== undefined) setGroup(id, el.dataset.lg, el.value);
    else {
      if (el.classList.contains('sort-pick') && !el.value) clearPref(el.dataset.wpref); else setPref(el.dataset.wpref, el.type === 'checkbox' ? el.checked : el.value);
    }
    Promise.resolve(refreshWidget(id)).then(back); // it redraws this view too
  }

  const actions = {
    'skip-main': () => {
      const target = !$('#detail').hidden ? $('#dt-h') : $('#main');
      if (target) { target.focus(); target.scrollIntoView({ block: 'start' }); }
    },
    'open-full': openFull,
    'close-full': closeFull,
    'open-search': (el) => openSearch(el),
    'open-board': openBoard,
    'screen-dashboard': () => { closeBoard(); if (HP.detail) HP.detail.close(); },
    'toggle-screen': toggleScreen,
    'exit-screen': exitScreen,
    'board-filter': (el) => { board.favs = el.dataset.v === 'favorites'; $('#board-b').replaceChildren(); renderBoard(); }, // never old tiles under the new choice
    'tabs-menu': () => setTabsMenu($('#tabs-menu').hidden),
    'view': (el) => { HP.tables.closeKeys(); const wasMenu = el.closest('#tabs-menu'); if (wasMenu) { setTabsMenu(false); } if (HP.detail) HP.detail.leave(); const page = PAGES.includes(el.dataset.v); if (page && !ui.page && !location.hash.startsWith('#/')) syncRoute(); setPage(page ? el.dataset.v : ''); if (!page) HP.settings.set({ view: el.dataset.v }); ui.expanded.clear(); pushRoute(el.dataset.v); renderAll(true); window.scrollTo(0, 0); enter($('#layout')); if (wasMenu) $('#tabs-all').focus(); },
    'home': (el) => { actions.view(el); window.scrollTo(0, 0); }, // the logo: back to My Sports, from the top
    'sport-link': (el) => { if (el.dataset.v !== 'home') goTab(el.dataset.v); else actions.view(el); window.scrollTo(0, 0); }, // the links under "About"
    'open-settings': (el) => openDrawer(el),
    'close-settings': closeDrawer,
    'open-picker': (el) => openPicker(el.dataset.v, el),
    'open-tab': (el) => goTab(el.dataset.v),
    'find-athletes': (el) => { const L = LG(el.dataset.v); loadSearch().then(() => HP.search.open(el, { kinds: ['player'], sports: [L.sport] })).catch(() => toast("Couldn't open search. Check your connection and try again.")); },
    'follow-athlete': (el) => {
      const { lg, id, name } = el.dataset;
      const sport = { golf: 'golf', tennis: 'tennis', ufc: 'mma', nascar: 'rpm' }[lg];
      HP.favs.togglePlayer(lg, { id, name, headshot: `https://a.espncdn.com/i/headshots/${sport}/players/full/${id}.png` });
      followToast(lg, { id, name });
      athletesChanged(lg);
    },
    'close-picker': closePicker,
    'find-follow': browseFollow,
    'browse-tab': (el) => browseSwitch(el.dataset.v),
    'browse-retry': () => { browse.roster = null; $('#browse-team').focus(); renderBrowseResults(); },
    'browse-search-retry': () => browsePlayersGo(),
    'board-reveal': (el) => { ui.revealed.add(el.dataset.id); renderBoard(); },
    'onboard-pick': () => openWelcome(),
    'onboard-dismiss': () => { setOnboard(false); syncOnboard(); $('#main').focus(); },
    'welcome-close': () => closeWelcome(true), // ✕ keeps what was picked; only Cancel drops it
    'welcome-skip': () => closeWelcome(false),
    'welcome-done': () => closeWelcome(true),
    'welcome-toggle': (el) => {
      const lg = el.dataset.lg; const id = el.dataset.id; const k = `${lg}:${id}`;
      if (!welcome.picks.delete(k)) welcome.picks.add(k);
      renderWelcomeFoot();
      el.setAttribute('aria-pressed', welcomeIs(lg, id));
      renderWelcomeTabs(); // the tab's count of picks
      markMainPicks();
    },
    'welcome-tab': (el) => welcomeSwitch(el.dataset.v),
    'toggle-sport': (el) => {
      const lg = el.dataset.v; if (HP.sports.fromFavs(lg)) return;
      HP.sports.toggle(lg); el.setAttribute('aria-pressed', HP.sports.isFollowed(lg)); renderTabs();
    },
    'follow-sport': (el) => {
      const lg = el.dataset.v; const w = el.closest('[data-w]'); if (HP.sports.fromFavs(lg) || !w) return;
      setPref(`${w.dataset.w}.league:${view()}`, lg); // unfollowing changes the default pick: keep this card on its sport
      HP.sports.toggle(lg); renderAll();
      // the page was rebuilt: put the keyboard back on the same button once its widget has drawn
      refreshWidget(w.dataset.w).then(() => { const n = document.querySelector(`[data-w="${CSS.escape(w.dataset.w)}"] [data-act="follow-sport"]`); if (n) n.focus({ preventScroll: true }); });
    },
    'picker-tab': (el) => { ui.pickerTab = el.dataset.v; ui.pickerFocus = false; renderPicker(); },
    'picker-league': (el) => { ui.pickerLeague = el.dataset.v; ui.pickerTeam = null; ui.pickerQuery = ''; ui.pickerFocus = false; renderPicker(); },
    'toggle-team': (el) => {
      const lg = ui.pickerLeague; const id = el.dataset.id;
      HP.favs.toggleTeam(lg, id); el.setAttribute('aria-pressed', HP.favs.isTeam(lg, id)); renderTabs(); markMainPicks();
      if (HP.favs.isTeam(lg, id)) suggestOtherSports(lg, id);
    },
    'toggle-player': async (el) => {
      const lg = ui.pickerLeague;
      try {
        const r = await LG(lg).roster(el.dataset.team);
        const p = r.find((x) => x.id === el.dataset.id);
        const first = !rosterPlayers().length;
        if (p) { HP.favs.togglePlayer(lg, p); el.setAttribute('aria-pressed', HP.favs.isPlayer(lg, p.id)); }
        // The first player you ever follow brings My players onto the page, so they have somewhere to show.
        if (p && first && HP.favs.isPlayer(lg, p.id) && ui.page) wantPlayersWidget(true); // no dashboard columns to add it to yet
        else if (p && first && HP.favs.isPlayer(lg, p.id) && !hasType('players')) {
          layoutActions['widget-show']({ dataset: { id: 'players' } });
          toast('My players is now on your dashboard');
        }
      } catch (e) { toast("Couldn't update player right now. Try again."); }
    },
    'open-themes': (el) => openThemes(el),
    'close-themes': closeThemes,
    'theme': (el) => changeTheme({ theme: el.dataset.v }),
    'theme-mode': (el) => changeTheme({ mode: el.dataset.v }),
    'accent-reset': () => changeTheme({ accent: '' }),
    'league-fold': (el) => {
      const x = el.dataset.v; const set = closedLeagues(); if (!set.delete(x)) set.add(x);
      keepFocus(['games'], () => setPref(`games.closed:${view()}`, [...set].join(',')), `[data-act="league-fold"][data-v="${CSS.escape(x)}"]`);
    },
    'since-dismiss': () => { dismissVisit(); Promise.resolve(refreshWidget('myteams')).then(() => { const n = $('[data-w="myteams"] button'); if (n) n.focus(); }); },
    'team-spoiler': (el) => {
      const k = el.dataset.id; const on = new Set(S().spoilerTeams); if (!on.delete(k)) on.add(k);
      ui.revealed.clear(); HP.settings.set({ spoilerTeams: [...on] }); renderDrawer(); renderAll();
      const again = document.querySelector(`#drawer [data-act="team-spoiler"][data-id="${CSS.escape(k)}"]`); if (again) again.focus();
      redrawDetail(); // an open game or team page hides it too
    },
    'tab-move': (el) => {
      const id = el.dataset.v; const order = HP.leagueOrder(); const shown = order.filter((x) => S().leagues.includes(x));
      const i = shown.indexOf(id), j = i + Number(el.dataset.by); if (i < 0 || j < 0 || j >= shown.length) return;
      [shown[i], shown[j]] = [shown[j], shown[i]];
      HP.settings.set({ tabOrder: shown }); renderDrawer(); renderTabs();
      const again = document.querySelector(`#drawer [data-act="tab-move"][data-v="${CSS.escape(id)}"][data-by="${el.dataset.by}"]:not([disabled])`) || document.querySelector(`#drawer [data-act="tab-move"][data-v="${CSS.escape(id)}"]:not([disabled])`); if (again) again.focus();
    },
    'games-live': () => { HP.settings.set({ gamesLive: !S().gamesLive }); refreshWidget('games'); },
    'filter': (el) => { HP.settings.set({ gamesFilter: el.dataset.v }); refreshWidget('games'); },
    'hero-style': (el) => {
      HP.settings.set({ heroStyle: el.dataset.v });
      refreshWidget('myteams').then(() => { const b = document.querySelector(`[data-w="myteams"] [data-act="hero-style"][data-v="${CSS.escape(el.dataset.v)}"]`); if (b) b.focus(); });
    },
    'sport-toggle': (el) => {
      const w = el.dataset.for; const lgs = w === 'games' ? ctxLeagues() : [...new Set(ctxFavs().map((f) => f.lg))];
      const on = new Set(sportsShown(w, lgs)); const x = el.dataset.v;
      if (on.has(x)) { if (on.size > 1) on.delete(x); } else on.add(x);
      const keep = [...sportsOff(w)].filter((l) => !lgs.includes(l)); // sports not on this tab right now keep their choice
      setPref(`${w}.off:${view()}`, [...keep, ...lgs.filter((l) => !on.has(l))].join(','));
      refreshWidget(w);
    },
    'date-prev': () => stepWeek(-1),
    'date-next': () => stepWeek(1),
    'date-today': () => { ui.stripStart = null; setDay(new Date()); },
    'date-pick': (el) => setDay(HP.parseYmd(el.dataset.v)),
    'gcal-toggle': () => keepFocus(['games'], () => { ui.gcalOpen = !ui.gcalOpen; ui.calMonth = monthStart(ui.date); }),
    'cal-pick': (el) => {
      const fromGames = !!el.closest('[data-w="games"]');
      keepFocus(['calendar', 'games'], () => { ui.date = HP.parseYmd(el.dataset.v); ui.stripFor = ''; ui.calMonth = monthStart(ui.date); if (fromGames) ui.gcalOpen = false; }, fromGames ? '[data-act="gcal-toggle"]' : '');
    },
    'cal-month': (el) => keepFocus(['calendar', 'games'], () => { ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + +el.dataset.v, 1, 12); }),
    'cal-today': () => { ui.stripStart = null; setDay(new Date()); },
    'game-toggle': (el) => { const k = el.dataset.id; const opening = !ui.expanded.has(k); keepFocus(['games'], () => { opening ? ui.expanded.add(k) : ui.expanded.delete(k); }, `[data-act="game-toggle"][data-id="${CSS.escape(k)}"]`).then(() => { if (opening) enter($(`#layout [data-detail="${CSS.escape(k)}"]`), { opacity: 0, translate: '0 -6px' }); }); },
    'st-sort': (el) => { // a standings heading: best first, then the other way round, then ESPN's order again
      const { k, v } = el.dataset; const now = pref(k, '');
      if (now === `${v}:rev`) clearPref(k); else setPref(k, now === v ? `${v}:rev` : v);
      refreshWidget(el.closest('#wfull') ? full.id : el.closest('[data-w]').dataset.w);
    },
    'reveal': (el) => {
      const id = el.dataset.id; ui.revealed.add(id);
      if (id === 'sec:news') { refreshType('news'); if (typeOf(full.id) === 'news') renderFull(); return; }
      if (id === 'sec:standings') { refreshType('standings', 'rankings'); if (['standings', 'rankings'].includes(typeOf(full.id))) renderFull(); refreshLive(); return; }
      if (id === 'sec:players') { refreshType('players'); if (typeOf(full.id) === 'players') renderFull(); return; }
      if (id.startsWith('sec:') && LG(id.slice(4)) && LG(id.slice(4)).events && view() !== id.slice(4)) { refreshType(id.slice(4)); return; }
      if (id.startsWith('sec:') && LG(id.slice(4)) && LG(id.slice(4)).special) { delete $('#layout').dataset.page; $('#layout').dataset.sig = ''; renderSpecial(); return; }
      refreshLive();
    },
    'sched-team': (el) => { const w = el.closest('[data-w]').dataset.w; setPref(`${w}.team`, el.dataset.id); refreshWidget(w); },
    'team-main': (el) => { const [lg, id] = el.dataset.id.split(':'); makeMain(lg, id, el); },
    'team-remove': (el) => { const [lg, id] = el.dataset.id.split(':'); HP.favs.toggleTeam(lg, id); renderDrawer(); renderAll(); redrawDetail(); },
    'move-send': () => { sendSetup().catch(() => { closeMove(); toast("Couldn't make the link. Try Export settings instead."); }); },
    'move-paste': () => { const box = $('#move-paste'); offerSetup(box && box.value); },
    'move-apply': applySetup,
    'close-move': closeMove,
    'move-copy': () => {
      const box = $('#move-link'); if (box) { box.focus(); box.select(); }
      copyText(moveLink, () => toast('Link copied'), () => {}); // the link is selected, ready to copy by hand
    },
    'move-share': () => { navigator.share({ title: 'My HomePlate setup', url: moveLink }).catch(() => {}); },
    'export': () => {
      const blob = new Blob([HP.settings.export()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'homeplate-settings.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    'export-ics': async (el) => {
      const teams = HP.favs.all().filter((f) => LG(f.lg));
      if (!teams.length) { toast('Follow a team first, then its upcoming games can be saved to a calendar'); return; }
      el.disabled = true;
      try {
        let failed = 0;
        const lists = await Promise.all(teams.map((f) => LG(f.lg).teamSchedule(f.id).catch(() => { failed++; return []; })));
        const games = lists.flat().filter((g) => g.state === 'pre' && !g.tbd);
        if (!downloadCalendar(games, 'homeplate-schedule')) { toast(failed ? "Couldn't load your teams' schedules. Check your connection and try again." : 'No upcoming games found for your teams'); return; }
        toast(`Saved ${new Set(games.map((g) => g.league + g.id)).size} games${failed ? ` (${failed} team${failed > 1 ? 's' : ''} could not be loaded)` : ''}`);
      } finally { el.disabled = false; }
    },
    'import': () => $('#import-file').click(),
    'reset': () => $('#reset-confirm').classList.remove('hidden'),
    'reset-no': () => $('#reset-confirm').classList.add('hidden'),
    'reset-yes': () => { HP.settings.reset(); rebaseEdits(true); try { localStorage.removeItem('hp:greet-recent'); localStorage.removeItem(ADD_PLAYERS); localStorage.removeItem(VISIT_KEY); setOnboard(false); } catch (e) { /* no storage */ } ui.since = 0; recentRun = null; recentAtLoad = null; shownLine = ''; HP.settings.sanitize(); syncRoute(); HP.cache.clear(); HP.sync.clear(); ui.revealed.clear(); ui.expanded.clear(); renderDrawer(); renderAll(true); toast('HomePlate was reset'); },
  };

  Object.assign(actions, layoutActions);

  document.addEventListener('submit', (e) => { if (e.target.matches && e.target.matches('form[data-srch]')) { e.preventDefault(); searchGo(e.target); } });
  document.addEventListener('submit', (e) => { if (e.target.matches && e.target.matches('form[data-browse]')) { e.preventDefault(); browsePlayersGo(); } });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#tabs-menu, #tabs-all')) setTabsMenu(false); // click away closes the sport picker
    if (!e.target.closest('.srch-eng, .srch-menu')) srchMenu(false);
    if ((ui.addOpen || ui.saveOpen) && !e.target.closest('#edit-tray')) { ui.addOpen = false; ui.saveOpen = false; renderEditTray(); } // click away closes the Add widget menu
    const el = e.target.closest('[data-act]');
    if (el && el.tagName === 'A' && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return; // a link opened in a new tab or window is the browser's job
    if (el && el.tagName !== 'INPUT') { const fn = actions[el.dataset.act]; if (fn) { e.preventDefault(); ui.used = el; fn(el); } return; }
    if (e.target.id === 'picker') { closePicker(); return; }
    if (e.target.id === 'welcome') { closeWelcome(true); return; }
    if (e.target.id === 'scrim') { if (welcomeOn()) return; if ($('#picker').classList.contains('on')) closePicker(); else closeDrawer(); }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'browse-team') { // picking a team puts the roster back in place of any search
      browse.team[browseLeague().id] = el.value; browse.q.players = ''; $('#browse-q').value = ''; browseReset(); renderBrowseResults(); return;
    }
    if (el.id === 'fx-group') { ui.fxGroup = el.value; ui.fxQuery = ''; $('#fx-q').value = ''; $('#fx-list').innerHTML = fxListHtml(); return; }
    if (el.id === 'picker-team') { ui.pickerTeam = el.value; loadRosterInto(ui.pickerLeague, el.value); return; }
    if (el.dataset.schedPick !== undefined) { const w = el.closest('[data-w]').dataset.w; setPref(`${w}.team`, el.value); Promise.resolve(refreshWidget(w)).finally(() => { const n = document.getElementById(el.id); if (n) n.focus(); }); return; }
    if (el.closest && el.closest('#wfull') && (el.dataset.stGroup !== undefined || el.dataset.wpref)) { fullChanged(el); return; }
    if (el.dataset.stGroup !== undefined) { const w = el.closest('[data-w]').dataset.w; setGroup(w, el.dataset.lg, el.value); Promise.resolve(refreshWidget(w)).then(() => { const n = document.getElementById(el.id); if (n) n.focus(); }); return; }
    if (el.id === 'import-file') {
      const f = el.files[0]; if (!f) return;
      f.text().then((t) => { try { importSettings(t); toast('Settings imported'); } catch (err) { toast('That file is not a valid settings export'); } });
      el.value = ''; return;
    }
    if (el.dataset.wpref) {
      if (el.dataset.wpref === 'search.engine') ui.searchEngine = '';
      if (el.classList.contains('sort-pick') && !el.value) clearPref(el.dataset.wpref); // back to the default order leaves nothing saved
      else setPref(el.dataset.wpref, el.type === 'checkbox' ? el.checked : el.value);
      const w = el.closest('[data-w]');
      if (w && /\.(align|valign)$/.test(el.dataset.wpref)) { applyPos(w); return; } // layout only: nothing to reload
      if (w && /\.header$/.test(el.dataset.wpref)) { applyHeader(w); return; }
      if (w && /\.bg$/.test(el.dataset.wpref) && typeOf(w.dataset.w) !== 'clock') { applySurface(w); return; } // the clock redraws its own card
      if (w && /\.pad$/.test(el.dataset.wpref)) applyPad(w); // then redraw: a list sized to its card counts its rows again
      const inHead = !!el.closest('[data-head]'); const done = w ? (w.dataset.w === 'search' ? searchRefresh() : refreshWidget(w.dataset.w)) : null;
      if (w && inHead) { const n = w.querySelector('[data-head] [data-wpref]'); if (n) n.focus(); } // the card's header is redrawn; keep keyboard focus on its menu
      if (w && !inHead && !el.closest('.w-opts') && done) { const k = el.dataset.wpref; done.then(() => { const n = document.querySelector('[data-w="' + CSS.escape(w.dataset.w) + '"] [data-wpref="' + CSS.escape(k) + '"]'); if (n) n.focus(); }); } // these menus are redrawn with the widget
      if ((el.dataset.wpref || '').endsWith('.color') && el.closest('.w-opts')) {
        const row = el.closest('.w-opts').querySelector('[data-clock-custom]'); if (row) row.hidden = el.value !== 'custom'; // focus stays on the select
      }
      if ((el.dataset.wpref || '').endsWith('.hours') && el.closest('.w-opts')) { // the previews show the time the new way
        const picker = el.closest('.w-opts').querySelector('.clock-styles');
        if (picker) { picker.outerHTML = clockPicker(w.dataset.w); showPicked(w); }
      }
      return;
    }
    if (el.dataset.act === 'alert-browser') { loadAlerts().then(() => HP.alerts.setBrowser(el)).catch(() => { el.checked = false; }); return; }
    if (el.dataset.act === 'league-toggle') {
      const on = new Set(S().leagues); el.checked ? on.add(el.dataset.id) : on.delete(el.dataset.id);
      const leagues = Object.keys(HP.leagues).filter((id) => on.has(id));
      // Turning a tab off also stops following the sport by name (one with a followed team or player stays followed).
      HP.settings.set({ leagues, sports: S().sports.filter((id) => on.has(id)), view: leagues.includes(view()) ? view() : 'home' }); syncRoute(); renderAll(); renderDrawer(); return;
    }
    const key = el.dataset.set; if (!key || key === 'userName' || key === 'accent') return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (key === 'daysBack') v = +v;
    HP.settings.set({ [key]: v });
    if (v === false && key === 'venueWeather') HP.cache.prune((k) => k.startsWith('weather:venue:') || k.startsWith('weather:at:'));
    if (v === false && key === 'newsCbs') HP.cache.prune((k) => k.startsWith('ext:cbs:'));
    if (v === true && ALERT_KEYS.includes(key)) loadAlerts().catch(() => {});
    if (v === true && key === 'celebrate') loadFx().catch(() => {});
    const w = el.closest('.w-opts') && el.closest('[data-w]');
    if (w) { refreshWidget(w.dataset.w); return; } // a widget's own option: only that widget changes
    renderAll();
    if (el.closest('#drawer') && (key === 'autoRefresh' || key === 'hideScores')) renderDrawer(); // the hints under Alerts and Celebrations follow these
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'welcome-q') { welcome.q = el.value; renderWelcomeResults(); welcomeListStart(); }
    else if (el.id === 'browse-q') browseType(el.value);
    else if (el.id === 'fx-q') { ui.fxQuery = el.value; $('#fx-list').innerHTML = fxListHtml(); }
    else if (el.id === 'picker-q') { ui.pickerQuery = el.value; ui.pickerFocus = true; const grid = $('#picker-grid'); if (grid && LG(ui.pickerLeague)) grid.innerHTML = pickerTeamsHtml(LG(ui.pickerLeague)); else renderPicker(); }
    else if (el.dataset.set === 'userName') { HP.settings.set({ userName: el.value.slice(0, 30) }); renderGreeting(); }
    else if ((el.dataset.wpref || '').endsWith('.colorHex') && /^#[0-9a-f]{6}$/i.test(el.value)) { const c = el.closest('[data-w]').querySelector('.bigclock'); if (c) { c.style.setProperty('--clock-color', el.value); c.setAttribute('data-color', ''); } }
    else if (el.dataset.set === 'accent') { if (/^#[0-9a-f]{6}$/i.test(el.value)) { HP.settings.set({ accent: el.value }); HP.applyTheme(); } }
  });

  document.addEventListener('toggle', (e) => { if (e.target.id === 'fx-previews' && e.target.open) fillFxPicker(); }, true); // toggle doesn't bubble

  document.addEventListener('focusout', (e) => {
    const f = e.target.closest && e.target.closest('.srch'); if (f && !f.contains(e.relatedTarget) && e.relatedTarget) srchMenu(false);
    const m = $('#tabs-menu'); if (m && !m.hidden && e.relatedTarget && e.target.closest && e.target.closest('#tabs-menu, #tabs-all') && !e.relatedTarget.closest('#tabs-menu, #tabs-all')) setTabsMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (browseKeys(e)) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K') && !e.defaultPrevented && !searchBlocked() && $('#wfull').hidden) { e.preventDefault(); openSearch(); return; }
    const wtab = e.target.closest && e.target.closest('#welcome-tabs [role="tab"]');
    if (wtab && !e.altKey && !e.ctrlKey && !e.metaKey && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { // Alt+Left stays Back
      e.preventDefault();
      const ids = welcomeLeagues().map((L) => L.id), i = ids.indexOf(wtab.dataset.v), n = ids.length;
      welcomeSwitch(ids[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowLeft' ? n - 1 : 1)) % n]);
      $(`#wt-${welcome.lg}`).focus();
      return;
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.defaultPrevented && !(e.target.closest && e.target.closest('input, textarea, select, [contenteditable], dialog, [role="dialog"]:not(#detail)')) && !searchBlocked() && $('#wfull').hidden && !ui.editing) { e.preventDefault(); openSearch(); return; }
    const calBtn = e.target.closest && e.target.closest('.cal-day');
    if (calBtn && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const d = HP.parseYmd(calBtn.dataset.v);
      const to = e.key === 'ArrowLeft' ? HP.addDays(d, -1) : e.key === 'ArrowRight' ? HP.addDays(d, 1) : e.key === 'ArrowUp' ? HP.addDays(d, -7) : e.key === 'ArrowDown' ? HP.addDays(d, 7)
        : e.key === 'Home' ? new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth(), 1, 12) : new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + 1, 0, 12);
      const find = () => calBtn.parentElement.parentElement.querySelector(`.cal-day[data-v="${HP.ymd(to)}"]`);
      const hit = find();
      if (hit && !hit.classList.contains('out')) { hit.focus(); return; }
      const w = calBtn.closest('[data-w]').dataset.w; // moved into another month: show it, then focus the day
      keepFocus(['calendar', 'games'], () => { ui.calMonth = monthStart(to); }, `[data-w="${w}"] .cal-day[data-v="${HP.ymd(to)}"]`).then(() => { const t = document.querySelector(`[data-w="${w}"] .cal-day[data-v="${HP.ymd(to)}"]`); if (t) t.focus(); });
      return;
    }
    if (e.key === 'Enter' && e.target.id === 'tray-preset-name' && !e.isComposing) { e.preventDefault(); actions['preset-save'](document.querySelector('[data-from="tray"]')); return; }
    if (e.key === 'Enter' && e.target.id === 'weather-q') { e.preventDefault(); weatherSearch(); return; }
    if (e.key === 'Enter' && e.target.id === 'move-paste' && !e.isComposing) { e.preventDefault(); actions['move-paste'](); return; }
    if (e.key === 'Enter' && (e.target.id === 'link-url' || e.target.id === 'link-name')) { e.preventDefault(); addLink(); return; }
    if (e.key === 'Escape') {
      if ($('#gsearch').open) return; // the search closes itself (the browser does that), and nothing under it changes
      if (welcomeOn()) { e.preventDefault(); e.stopImmediatePropagation(); closeWelcome(true); return; }
      if ($('#picker').classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); closePicker(); return; }
      if ($('#drawer').classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); closeDrawer(); return; }
      if ($('#tabs-menu') && !$('#tabs-menu').hidden) { e.preventDefault(); e.stopImmediatePropagation(); setTabsMenu(false); $('#tabs-all').focus(); return; }
      if ($('#search-menu') && !$('#search-menu').hidden) { e.preventDefault(); e.stopImmediatePropagation(); srchMenu(false); $('#search-eng').focus(); return; }
      if (ui.gcalOpen && e.target.closest && e.target.closest('[data-w="games"]')) { e.preventDefault(); e.stopImmediatePropagation(); keepFocus(['games'], () => { ui.gcalOpen = false; }, '[data-act="gcal-toggle"]'); return; }
      if (ui.saveOpen) { e.preventDefault(); e.stopImmediatePropagation(); ui.saveOpen = false; renderEditTray(); const sb = document.querySelector('#edit-tray [data-act="save-menu"]'); if (sb) sb.focus(); return; }
      if (ui.addOpen) { e.preventDefault(); e.stopImmediatePropagation(); ui.addOpen = false; renderEditTray(); const ab = document.querySelector('#edit-tray [data-act="add-menu"]'); if (ab) ab.focus(); return; }
      if (ui.optsOpen && ui.editing) { e.preventDefault(); e.stopImmediatePropagation(); const b = document.querySelector(`#layout [data-act="widget-opts"][data-id="${CSS.escape(ui.optsOpen)}"]`); if (b) b.click(); return; }
      if (ui.editing) { e.preventDefault(); e.stopImmediatePropagation(); setEditing(false); }
    }
  });

  /** What js/detail.js needs from the dashboard. */
  /** From a Teams or Players page's breadcrumb: that page again, on this sport's lists (any search typed there is cleared). */
  function browseSport(lg) {
    if (!ui.page) return;
    browse.lg = lg; browse.q[ui.page] = ''; browse.roster = null; browseReset();
    const box = $('#browse-q');
    if (box) { box.value = ''; renderBrowseTabs(); renderBrowseResults(); showSportTab(); }
  }
  HP.ui = { enter, drawHeld, syncScreen, downloadCalendar, browseSport, page: () => (ui.page ? PAGE_NAME[ui.page] : ''), search: () => (ui.page && browseAnswered() ? browseWords() : ''), openTab: (id) => { if (HP.detail) HP.detail.leave(); goTab(id); }, athletesChanged, openPage: (kind, lg, id) => { if (ui.editing) setEditing(false); return loadDetailPages().then(() => HP.detail.open(kind, lg, id)).catch(() => toast("Couldn't open that page. Check your connection and try again.")); }, toast, alert: alertToast, openGame: (lg, id) => { board.opener = null; closeBoard(); return loadDetailPages().then(() => HP.detail.open('game', lg, id)).catch(() => {}); }, setAlertTitle: (t) => { ui.alertTitle = String(t || '').slice(0, 120); showTitle(); }, logo, tc, h24, goalBody, editing: () => ui.editing, revealed: ui.revealed, showTitle, renderAll: () => renderAll(), skeleton, leagues: () => sportsShown('games', ctxLeagues()) };
  HP.ui.uncover = uncover;

  /* ---------------- routes ----------------
     Each tab has an address that can be bookmarked: homeplate.page/nhl opens the NHL tab and the
     bare address opens the tab last used. On https and http the address is the path; on file://
     and in the new-tab extension, which have no server to answer /nhl, it is the hash
     (index.html#nhl). Opening a league that is switched off turns its tab on. */
  const isLeague = (id) => Object.prototype.hasOwnProperty.call(HP.leagues, id);
  const pathRoutes = /^https?:$/.test(location.protocol);
  const isRoute = (id) => isLeague(id) || PAGES.includes(id); // a sport's tab, or the Teams or Players page
  /** The tab named by the address bar: 'home' for an address that names none, '' when it names an unknown one. */
  function routeFromLocation() {
    const raw = pathRoutes ? location.pathname.split('/').filter(Boolean).pop() || '' : location.hash.replace(/^#\/?/, '');
    let id; try { id = decodeURIComponent(raw).toLowerCase(); } catch (e) { return ''; }
    if (!id || id === 'index.html' || id === 'home') return 'home';
    return isRoute(id) ? id : '';
  }
  /** The address of a tab, keeping the folder the page is served from (and, off the web, its file). */
  function routeUrl(id) {
    if (!pathRoutes) return location.pathname + location.search + (id === 'home' ? '' : '#' + id);
    const parts = location.pathname.split('/'); const last = parts.pop();
    const keep = last && last !== 'index.html' && !isRoute(last.toLowerCase()) ? last : '';
    return parts.join('/') + '/' + (id === 'home' ? keep : id) + location.search;
  }
  /** A tab's address for its link: never a //host address, and My Sports says so (the bare address opens the tab last used). */
  // At the root that is './#home', not '/#home': accessibility tools take an address starting '/#' for a skip link and look for a target.
  const tabHref = (id) => (routeUrl(id).replace(/^\/{2,}/, '/') + (id === 'home' ? '#home' : '')).replace(/^\/#/, './#');
  function pushRoute(id) {
    const url = routeUrl(id);
    const spare = history.state && history.state.hpFull; // the entry a full screen widget added: use it, so Back needs no extra press
    if (spare || url !== location.pathname + location.search + location.hash) { try { history[spare ? 'replaceState' : 'pushState'](null, '', url); } catch (e) { /* the tab still works; only its address doesn't change */ } }
  }
  /** After the tab changed without a click (a league switched off, a reset, an import): make the address match, without a history entry. */
  function syncRoute() {
    const open = !!(HP.detail && HP.detail.current()); // a game, team or player page on top keeps its part of the address, and its breadcrumb
    if (open && !pathRoutes) return;
    const url = routeUrl(ui.page || view()) + (open ? location.hash : ''); if (url === location.pathname + location.search + location.hash) return;
    try { history.replaceState(open ? history.state : null, '', url); } catch (e) { /* see pushRoute */ }
  }
  /** Shows the tab the address names. Returns true if the tab changed. */
  function applyRoute(initial) {
    const id = routeFromLocation();
    if (!id) return false; // an address that names no league: leave the page as it is
    if (PAGES.includes(id)) return setPage(id);
    const left = setPage('');
    if (id === 'home' && initial) return false; // the bare address keeps the tab last used
    if (id !== 'home' && !S().leagues.includes(id)) HP.settings.set({ leagues: Object.keys(HP.leagues).filter((x) => x === id || S().leagues.includes(x)) });
    if (view() === id) return left;
    HP.settings.set({ view: id }); return true;
  }

  /** Show a league's tab (switching it on if needed), as a click on it would. */
  function goTab(id) {
    if (!isLeague(id)) return;
    if (!S().leagues.includes(id)) HP.settings.set({ leagues: Object.keys(HP.leagues).filter((x) => x === id || S().leagues.includes(x)) });
    setPage('');
    HP.settings.set({ view: id }); ui.expanded.clear(); pushRoute(id); renderAll(true); window.scrollTo(0, 0); enter($('#layout'));
  }

  /* ---------------- lazy scripts ----------------
     The game, team and player pages (js/detail.js) and drag and drop (vendor/sortable.min.js) are not
     needed to draw the dashboard, so they load after it: on demand, and in any case once the page is idle. */
  const scripts = {};
  HP.loadScript = (src) => scripts[src] || (scripts[src] = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => { delete scripts[src]; reject(new Error('Could not load ' + src)); };
    document.head.appendChild(el);
  }));
  /** Game alerts (js/alerts.js) load only when one is switched on, at boot or in Customize. */
  const ALERT_KEYS = ['alertStart', 'alertFinal', 'alertLead'];
  const loadAlerts = () => (HP.alerts ? Promise.resolve() : HP.loadScript('js/alerts.js').catch(() => HP.loadScript('js/alerts.js')));
  // The teams' own art (js/fx-teams.js) comes along; without it, celebrations have the standard look.
  const withRetry = (src) => HP.loadScript(src).catch(() => HP.loadScript(src));
  const loadFx = () => Promise.all([HP.fx ? null : withRetry('js/celebrate.js'), loadArt()]).then(fetchMine);
  /** The schools you follow, ahead of time, so their scores never wait for a download. Each school's art is a file of its own. */
  const fetchMine = () => { if (HP.fxTeams && S().celebrateTeams !== 'off') HP.favs.all().forEach((f) => HP.fxTeams.fetch(f.lg, f.id)); };
  // In order, as each adds to the one before. A file that fails leaves the teams it holds with the standard look, and is
  // asked for again next time. One load at a time, so no file runs twice and adds its teams twice.
  let art = null;
  const loadArt = () => (art = art || (async () => {
    if (!HP.fxTeams) await withRetry('js/fx-teams.js');
    if (!HP.fxKit.towns) await withRetry('js/fx-kit.js');
    // js/fx-teams.js already has one team of some leagues (the Bengals, Reds and Crew), so more than one means it's in.
    const missing = ['nfl', 'nba', 'mlb', 'mls'].filter((lg) => HP.fxTeams.teams.filter((t) => t.lg === lg).length < 2);
    if (!HP.fxTeams.offered().length) missing.push('ncaa'); // what the schools share; each one's own file comes when it is wanted
    const loads = await Promise.allSettled(missing.map((lg) => withRetry(`js/fx-${lg}.js`)));
    if (loads.some((r) => r.status === 'rejected')) art = null;
  })().catch(() => { art = null; }));
  const loadSearch = () => (HP.search ? Promise.resolve() : HP.loadScript('js/search.js').catch(() => HP.loadScript('js/search.js'))); // one retry
  const browserAlertsOn = () => !!S().alertBrowser && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  const loadDetailPages = () => (HP.detail ? Promise.resolve() : HP.loadScript('js/detail.js').catch(() => HP.loadScript('js/detail.js'))); // one retry
  /** The clock fonts are inlined stylesheets, one per font (css/fonts/<key>.css; see tools/build-fonts.mjs). The one the clock on the page uses
      is added as soon as the clock is drawn, so it never waits for the page to finish loading; the others are added only when
      the style picker in the clock's options opens. */
  const FONT_KEYS = { stadium: 'bebas', varsity: 'shoulders', scoreboard: 'dseg7', digital: 'orbitron', classic: 'playfair', flip: 'shoulders', jersey: 'graduate', ballpark: 'pacifico', speedway: 'racing', neon: 'tiltneon', retro: 'monoton', marquee: 'limelight', arcade: 'pressstart', terminal: 'vt323' };
  const fontsAdded = new Set();
  HP.loadFont = (key) => {
    if (!key || fontsAdded.has(key)) return; fontsAdded.add(key);
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `css/fonts/${key}.css`;
    l.onerror = () => { l.remove(); setTimeout(() => fontsAdded.delete(key), 30000); }; // a dropped request is tried again later, not never
    document.head.appendChild(l);
  };
  HP.loadFonts = () => { Object.values(FONT_KEYS).forEach(HP.loadFont); };
  /** A click on a card that opens a page, before the page code has loaded: load it, then open the page. */
  document.addEventListener('click', (e) => {
    const el = !HP.detail && !ui.editing && e.button === 0 && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) && e.target.closest && e.target.closest('[data-nav]');
    if (!el) return;
    const inner = e.target.closest('a, button, select, input, label'); // real controls inside a card keep their own job
    if (inner && inner !== el && el.contains(inner)) return;
    const [kind, lg, id] = String(el.dataset.nav).split('|');
    e.preventDefault(); e.stopPropagation();
    loadDetailPages().then(() => HP.detail.open(kind, lg, id)).catch(() => {});
  }, true);
  /** An address that names a page (#/team/nhl/29) before the page code has loaded. */
  const routeHash = () => /^#\/[a-z]+\/[a-z0-9]+\/[^/]+$/.test(location.hash);
  const openRouteFromHash = () => { if (!HP.detail && routeHash()) loadDetailPages().then(() => HP.detail.start()).catch(() => {}); };
  window.addEventListener('hashchange', openRouteFromHash);

  /** The dashboard that boot held back while a game, team or player page loaded. */
  function drawHeld() { if (ui.held) renderAll(); }
  const AWAY = 60000, LONG_AWAY = 10 * 60000;
  /** Back after being away, asleep or offline: the page on screen is brought up to date first, then the dashboard. */
  function wake() {
    const away = Date.now() - ui.refreshedAt;
    ui.refreshedAt = Date.now();
    if (away > AWAY) { HP.fetchJSON.forget(); ui.catchUpUntil = Date.now() + 10000; }
    // The widgets a live refresh leaves alone are old too after a long spell.
    if (away > LONG_AWAY && !ui.page) refreshType('standings', 'news', 'players', 'rankings', 'leaders', 'calendar', 'season', 'war');
    const page = HP.detail && HP.detail.current() ? HP.detail.wake() : null;
    if (page) page.then(refreshLive, refreshLive); else refreshLive();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    HP.settings.sanitize();
    noteVisit(); // before the first draw, so My Sports knows what is new
    try { if (history.state && history.state.hpFull) history.replaceState(null, '', location.pathname + location.search + location.hash); } catch (e) { /* see openFull */ } // a reload keeps the entry's marker, but not the view
    // The logo's own address names My Sports, so opening it in a new tab lands there rather than on the tab last used.
    $('.brand').setAttribute('href', tabHref('home'));
    // The links under "About" follow the folder the page is served from, and off the web they are the hash routes, like the tabs.
    document.querySelectorAll('.about a[data-v]').forEach((a) => a.setAttribute('href', tabHref(a.dataset.v)));
    const setup = takeSetupHash(); // before routing, which reads the address
    if (location.hash === '#home') { HP.settings.set({ view: 'home' }); syncRoute(); }
    applyRoute(true);
    const onRoute = () => { if (applyRoute(false)) { ui.expanded.clear(); renderAll(true); } };
    window.addEventListener('popstate', onRoute);
    window.addEventListener('hashchange', onRoute);
    window.addEventListener('hashchange', () => { const code = takeSetupHash(); if (code) offerSetup(code); }); // a link pasted into an open tab
    let mainWas = S().mainTeam;
    HP.settings.onChange((patch) => {
      const now = S().mainTeam;
      if (now !== mainWas) {
        mainWas = now;
        document.querySelectorAll('.main-toast').forEach((x) => x.remove());
        const [lg, id] = String(now).split(':');
        const t = patch && 'mainTeam' in patch && id ? teamOf(lg, id) : null; // not after a reset or an import
        if (t) mainTeamToast(t);
      }
    });
    HP.settings.onChange(syncOnboard); // a team followed anywhere puts the first-visit strip away
    HP.settings.onChange((patch) => { // another tab saved: this one shows, and asks for, only what is chosen now
      if (!patch || !patch.external) return;
      rebaseEdits(); dropUnwanted(patch.city);
      document.querySelectorAll('.undo-state').forEach((x) => x.remove());
      if (patch.spoilers) ui.revealed.clear();
      keepTyped();
      syncRoute(); if ($('#drawer').classList.contains('on')) renderDrawer(); renderAll();
      redrawDetail(); if (!$('#board').hidden) renderBoard();
      if ($('#picker').classList.contains('on')) redrawPicker();
    });
    HP.settings.onChange((patch) => { if ((S().hideScores || S().spoilerTeams.length) && patch && ('hideScores' in patch || 'spoilerTeams' in patch || patch.spoilers || patch.reset || patch.imported)) { ui.alertTitle = ''; heroLine = ''; renderGreeting(); } showTitle(); if (S().celebrate && document.readyState === 'complete') loadFx().catch(() => {}); }); // a reset or import can switch celebrations on
    $('#drawer').setAttribute('inert', '');
    HP.install.listen();
    HP.install.onChange(refreshHome);
    const paged = routeHash();
    ui.held = paged;
    try {
      if (paged) { HP.applyTheme(); updateClock(); renderTabs(); } else renderAll();
    } finally { document.documentElement.classList.add('ready'); } // the layout no longer needs to hold its room (see .layout:empty in style.css)
    syncTopHeight();
    if ($('.top')) new ResizeObserver(syncTopHeight).observe($('.top'));
    showTitle(); // boot's own routing (#home, a tab address) ran before anything listened for the change
    // The very first visit: a strip that offers to choose teams. It stays until that happens or it is dismissed.
    if (HP.settings.firstVisit()) setOnboard(true); else try { onboard = localStorage.getItem(ONBOARD) === '1'; } catch (e) { /* no storage */ }
    syncOnboard();
    if (setup) offerSetup(setup);
    if (ALERT_KEYS.some((k) => S()[k])) loadAlerts().catch(() => {}); // alerts you switched on keep watching
    // Scoring celebrations (js/celebrate.js) load once the page has, so they never slow the first draw.
    const startFx = () => { if (S().celebrate) loadFx().catch(() => {}); };
    if (document.readyState === 'complete') startFx(); else window.addEventListener('load', startFx, { once: true });
    // A link such as #/team/nhl/29 opens that page, so its code loads right away; otherwise once the page is idle.
    if (paged) {
      // A link such as #/team/nhl/29: that page is what's on screen, so it loads first. The dashboard follows, or after a few seconds anyway.
      loadDetailPages().then(() => HP.detail.start()).catch(() => {}).then(drawHeld);
      setTimeout(drawHeld, 4000);
    } else {
      const idle = () => (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => { loadDetailPages().catch(() => {}); loadSearch().catch(() => {}); if (ui.editing) bindSortables(); });
      if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true });
    }
    // A computer that slept with the page on screen fires no event: a second that took minutes is how it shows.
    let beat = Date.now();
    setInterval(() => {
      const slept = Date.now() - beat > 90000;
      beat = Date.now();
      updateClock();
      if (slept) comeBack(5000);
    }, 1000);
    // Coming back to a window, or to a page the browser kept aside, without the tab itself having been hidden.
    const comeBack = (after) => { if (!document.hidden && S().autoRefresh && Date.now() - ui.refreshedAt > after) wake(); };
    window.addEventListener('focus', () => comeBack(AWAY));
    window.addEventListener('pageshow', (e) => { if (e.persisted) comeBack(5000); });
    setInterval(() => {
      showTitle();
      if (!S().autoRefresh || document.hidden || Date.now() - beat > 90000) return; // just woken: that is the heartbeat's job
      ui.tick++;
      // every 30s while a game is live, otherwise every 5 minutes
      if (ui.liveSeen || ui.tick % 10 === 0) { ui.liveSeen = false; refreshLive(); }
    }, 30000);
    document.addEventListener('visibilitychange', () => {
      if (noteVisit() && !document.hidden) refreshWidget('myteams'); // hidden or shown, this is the latest the page was looked at
      if (!document.hidden) { ui.alertTitle = ''; showTitle(); wake(); }
    });
    setInterval(() => { if (!document.hidden && noteVisit()) refreshWidget('myteams'); }, 60000);
    window.addEventListener('online', () => { if (!document.hidden) wake(); });
    // A score that moves, whoever read it first, redraws everything showing scores at once, so none of them is left behind.
    const moved = new Set(); let redraw = 0;
    HP.cache.onScores((lg, fromPage) => {
      if (fromPage) HP.cache.expire((k) => k.startsWith(`${lg}:sb:`)); // the scoreboards are behind the game page: ask again
      moved.add(lg); clearTimeout(redraw);
      redraw = setTimeout(() => {
        if (document.hidden) return; // coming back to the tab redraws it anyway
        if (HP.detail) HP.detail.rescore(moved);
        refreshLive();
        if (!$('#board').hidden) renderBoard();
        moved.clear();
      }, 200);
    });
    HP.onDeviceTheme(() => { HP.applyTheme(); renderLayout('all'); redrawDetail(); if ($('#themes').open) renderThemes(); if ($('#drawer').classList.contains('on')) renderDrawer(); }); // logos come in a light and a dark version
    // new-day rollover: move the games strip to the new day once late games end
    let day = HP.ymd(new Date());
    setInterval(async () => {
      const n = HP.ymd(new Date());
      if (n === day) return;
      if (HP.ymd(ui.date) === day) {
        const old = await Promise.all(ctxLeagues().map((lg) => LG(lg).scoreboard(HP.parseYmd(day)).catch(() => [])));
        if (old.flat().some((g) => g.state === 'in')) return;
        // Was following today: today goes back to its usual place, unless the arrows have moved on to another week.
        const at = ui.stripStart ? Math.round((ui.date - ui.stripStart) / 864e5) : 0;
        ui.date = new Date();
        if (at >= 0 && at <= 6) ui.stripStart = null; else ui.stripFor = HP.ymd(ui.date);
      }
      day = n; renderAll(true);
    }, 60000);
    // Keep the page's own files in this browser so it opens instantly (see sw.js). Only on the
    // hosted site: file:// and the new-tab extension can't use one, and local test servers skip it.
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* the page works without it */ });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.HP);
