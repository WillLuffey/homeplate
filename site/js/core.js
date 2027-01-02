/* HomePlate: league registry + settings store (all data stays in localStorage). */
(function (HP) {
  'use strict';

  /* ---------- league registry ---------- */
  HP.leagues = {};
  HP.registerLeague = (lg) => { HP.leagues[lg.id] = lg; };

  /* ---------- themes ---------- */
  // Each theme has a light and a dark version. `light` and `dark` are its swatches [background, accent], and the CSS rule
  // of a version is named for the theme ("violet") or, for light, "violet-light", unless lightId or darkId says otherwise.
  HP.THEMES = [
    { id: 'midnight', name: 'Classic', lightId: 'daylight', dark: ['#0d1117', '#58a6ff'], light: ['#f3f5f9', '#2563eb'] },
    { id: 'rink', name: 'Rink', lightId: 'ice', dark: ['#07161f', '#2dd4bf'], light: ['#e8f3fa', '#0169a0'] },
    { id: 'arena', name: 'Arena', lightId: 'paper', dark: ['#14110f', '#ff8a3d'], light: ['#f5efe3', '#9a4406'] },
    { id: 'forest', name: 'Forest', lightId: 'turf', dark: ['#0e1512', '#4ade80'], light: ['#eef3e6', '#25692a'] },
    { id: 'violet', name: 'Violet', dark: ['#13111c', '#a78bfa'], light: ['#f4f2fb', '#6d28d9'] },
    { id: 'sunset', name: 'Sunset', dark: ['#1a1018', '#fb7185'], light: ['#fdf1f2', '#be123c'] },
    { id: 'scoreboard', name: 'Scoreboard', dark: ['#0a0a08', '#ffb000'], light: ['#f7f3e3', '#7a5200'] },
    { id: 'deepsea', name: 'Deep Sea', dark: ['#061523', '#d9f06a'], light: ['#e9f4f6', '#4d6200'] },
    { id: 'dugout', name: 'Dugout', dark: ['#0e1424', '#f2c14e'], light: ['#f4f1e8', '#1f3a7a'] },
    { id: 'mono', name: 'Mono', lightId: 'newsprint', dark: ['#000000', '#ffffff'], light: ['#e9e7e1', '#1f1f1f'] },
    { id: 'contrast', name: 'High Contrast', lightId: 'contrast', darkId: 'contrast-dark', dark: ['#000000', '#ffe500'], light: ['#ffffff', '#0000cc'], fixedAccent: true },
    { id: 'team', name: 'Team Colors', dark: ['#0b0f17', '#ce1126'], light: ['#f3f5f9', '#ce1126'], team: true },
  ];
  HP.THEME_MODES = ['light', 'dark', 'auto']; // auto follows the device
  /** The name of a theme's CSS rule in its light or dark version. */
  HP.themeCss = (t, light) => (light ? t.lightId || `${t.id}-light` : t.darkId || t.id);
  /** Saves from before every theme had both versions named one of these; each looks as it did. */
  const OLD_THEMES = { daylight: ['midnight', 'light'], ice: ['rink', 'light'], paper: ['arena', 'light'], turf: ['forest', 'light'], newsprint: ['mono', 'light'], system: ['midnight', 'auto'] };

  /* ---------- settings ---------- */
  const KEY = 'hp:settings:v1';
  const DEFAULTS = {
    theme: 'midnight',
    mode: 'dark',               // light | dark | auto
    accent: '',                 // custom accent override (hex) or ''
    density: 'comfortable',     // comfortable | compact
    radius: 'round',            // sharp | round | pill
    font: 'system',             // system | rounded | serif | mono
    timeFormat: '12',           // 12 | 24
    userName: '',
    showClock: true,
    greetingWidget: true,       // set once older saves (greeting above the page) have been moved into the layout
    liveTitle: true,            // show a live game's score in the browser tab title
    hideScores: false,          // spoiler-free mode
    spoilerTeams: [],           // spoiler-free for these teams only: ["nhl:29", ...]
    sinceVisit: true,           // My Sports lists your teams' finals since you last looked
    tabOrder: [],               // the visitor's own order for the header's league tabs ([] = the usual order)
    tabSeason: false,           // put the leagues that are in season first
    alertStart: false,          // game alerts (off until switched on): a followed team's game starts
    alertFinal: false,          //   ... ends
    alertLead: false,           //   ... the lead changes hands
    alertBrowser: false,        //   also use browser notifications when the tab is in the background (asked for only when switched on)
    celebrate: true,            // scoring celebrations on the page (js/celebrate.js)
    celebrateFavsOnly: false,   //   ... only in games of followed teams
    celebrateTeams: 'all',      //   ... which teams get their own art: 'all', 'mine' or 'off'
    celebrateMine: 'full',      //   ... a followed team's: 'full' screen or a bottom 'banner'
    celebrateOthers: 'banner',  //   ... anyone else's scores: 'banner' or 'full'
    favoritesFirst: true,
    gamesLive: false,           // with the Favorites filter, also list games that are live in other matchups
    gamesFilter: '',            // '' (Favorites on My Sports, All on a sport's tab) | all | top25 | favorites
    daysBack: 3,
    view: 'home',               // 'home' or a league id (header tabs)
    leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam'], // tabs shown in the header
    mainTeam: '',               // "league:teamId" that drives Team Colors and Home standings; '' until a team is followed
    standingsGroup: {},         // league id -> chosen standings group name
    autoRefresh: true,
    venueWeather: false,        // game pages show the forecast at the venue (asks Open-Meteo about the venue's city)
    showLogos: true,
    newsEspn: true,             // News sources (Settings > News sources): ESPN is on, other publishers are opt-in
    newsCbs: false,
    background: 'glow',         // glow | plain | grid
    favorites: {},              // nothing is followed until the visitor picks it
    sports: [],                 // sports (league ids) followed by name; a sport with a followed team counts too
    // Page sections, top to bottom. cols: '1' | '2-1' | '1-2' | '1-1' | '1-1-1'; items: widget ids per column (the first row);
    // more: optional extra rows, each an array of columns like items, which share the section's column layout.
    // Widgets that aren't in any section are hidden.
    layout: [
      { cols: '1', items: [['clock']] },
      { cols: '2-1', items: [['greeting'], ['search']] },
      { cols: '1', items: [['myteams']] },
      { cols: '1', items: [['games']] },
      { cols: '1-1', items: [['standings'], ['schedule']] },
      { cols: '1', items: [['news', 'leaders']] },
    ],
    tabLayouts: {},             // view id -> its own layout; tabs not listed use `layout`
    layoutPresets: [],          // saved layouts: [{ name, layout, heights }]
    pageLayouts: {},            // team and player pages, per sport: { 'team:hockey': { order, hidden, width } }
    seededTabs: null,           // sport tabs already given their starting layout (new dashboards); null: tabs share `layout`
    widgetPrefs: {},            // small per-widget choices, e.g. { 'rankings.poll:ncaaf': 'AP Top 25' }
    links: [],                  // Quick links widget: [{ name, url }]
    weather: null,              // Weather widget: the city the visitor picked, { name, region, lat, lon }; null until they pick one
    heroStyle: 'cards',         // My Sports: cards | list
    heroTicket: 'off',          // My teams card design: off | stub | vintage | side (game tickets)
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const BAD_KEY = new Set(['__proto__', 'constructor', 'prototype']);
  const ESPN_IMG_HOST = /^(?:(?:[a-z0-9-]+\.)+espncdn\.com|espnmedia-cdn\.akamaized\.net)$/i;
  const emit = (patch) => listeners.forEach((fn) => { try { fn(patch); } catch (e) { /* keep going */ } });
  /** How a new clock looks: a Scoreboard clock, with no card behind it on dark themes. A clock someone
      already had keeps the older look (Stadium on a card), because only new dashboards and newly added clocks get these. */
  HP.NEW_CLOCK = { 'clock.style': 'scoreboard', 'clock.bg': 'auto' };
  /** The layout a new dashboard starts with, and "Reset layout" goes back to. */
  const NEW_LAYOUT = [
    { cols: '2-1', items: [['greeting', 'tonight'], ['clock']] }, // side by side, so games start higher up
    { cols: '1', items: [['myteams']] },
    { cols: '1', items: [['games']] },
    { cols: '1-1', items: [['standings'], ['schedule']] },
    { cols: '1', items: [['leaders', 'news']] },
  ];
  /** The layout each sport tab of a new dashboard starts with, as its own; `NEW_LAYOUT` above is My Sports'. */
  const SPORT_LAYOUT = [
    { cols: '1', items: [['greeting']] },
    { cols: '1', items: [['myteams']] },
    { cols: '1', items: [['games']] },
    { cols: '1-1', items: [['standings'], ['schedule']] },
    { cols: '1', items: [['leaders', 'news']] },
  ];
  /** `SPORT_LAYOUT` for a tab: a league ESPN has no player numbers for gets no leaders card, which would stay empty. */
  const sportLayout = (tab) => {
    const L = HP.leagues[tab] || {};
    const empty = [L.noPlayers && 'leaders', L.noStandings && 'standings'];
    return clone(SPORT_LAYOUT).map((sec) => Object.assign(sec, { items: sec.items.map((col) => col.filter((id) => !empty.includes(id))) }));
  };
  /** The widget choices that go with that layout; its card heights are apart, as each tab's layout keeps its own. */
  HP.NEW_LOOK = {
    'clock.style': 'flip', 'clock.bg': 'clear', 'clock.date': 'long', 'clock.seconds': 'false', 'clock.color': 'accent',
    'greeting.align': 'left', 'tonight.header': 'hide', 'tonight.bg': 'clear', 'countdown.header': 'hide',
  };
  HP.NEW_HEIGHTS = { schedule: 'row' };
  /** Settings for a new dashboard (a first visit, or after a reset). Choices that are only for new dashboards go here
      and not in DEFAULTS, which also fills in whatever an older save lacks: someone's dashboard must not change under them. */
  const fresh = () => Object.assign(clone(DEFAULTS), {
    gamesLive: true, // Games opens on Favorites on My Sports, with Live elsewhere on
    showClock: false, // the dashboard has its own clock, so none in the top bar
    layout: clone(NEW_LAYOUT),
    seededTabs: [], // sanitize() fills in the sport tabs' own layouts once the leagues are registered
    widgetPrefs: Object.assign(clone(HP.NEW_LOOK), Object.fromEntries(Object.entries(HP.NEW_HEIGHTS).map(([id, v]) => [`${id}.height`, v]))),
  });
  let state = fresh();
  const listeners = [];

  HP.WIDGETS = ['golf', 'tennis', 'ufc', 'nascar', 'myteams', 'games', 'schedule', 'standings', 'players', 'news', 'greeting', 'clock', 'upcoming', 'countdown', 'rankings', 'leaders', 'links', 'calendar', 'tonight', 'yesterday', 'weather', 'search', 'war', 'season'];
  /** Widgets that can be on a page more than once. A copy's id is the type, "~" and a number: countdown~2. */
  HP.MULTI_WIDGETS = ['schedule', 'standings', 'players', 'news', 'clock', 'upcoming', 'countdown', 'rankings', 'leaders', 'tonight', 'yesterday', 'war', 'season'];
  HP.isCopyId = (id) => { const m = /^([a-z]+)~(?:[2-9]|[1-9]\d)$/.exec(id); return !!m && HP.MULTI_WIDGETS.includes(m[1]); };
  HP.MAX_WIDGET_PREFS = 1000;
  /** Web search widget: where a search goes. Nothing is requested from these hosts by the page itself: pressing Search
      sends the visitor's own browser to the engine's results page, and only then does the engine see the words typed.
      `url` takes the encoded words in place of {q}. All are https. */
  HP.SEARCH_ENGINES = [
    { id: 'google', color: '#1a5fd0', name: 'Google', url: 'https://www.google.com/search?q={q}' },
    { id: 'duckduckgo', color: '#b83c1c', name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q={q}' },
    { id: 'bing', color: '#0a6b6b', name: 'Bing', url: 'https://www.bing.com/search?q={q}' },
    { id: 'brave', color: '#c2370f', name: 'Brave Search', url: 'https://search.brave.com/search?q={q}' },
    { id: 'ecosia', color: '#1f7a46', name: 'Ecosia', url: 'https://www.ecosia.org/search?q={q}' },
    { id: 'startpage', color: '#3b4fc4', name: 'Startpage', url: 'https://www.startpage.com/sp/search?query={q}' },
    { id: 'kagi', color: '#8a6500', name: 'Kagi', url: 'https://kagi.com/search?q={q}' },
    { id: 'espn', color: '#c00000', name: 'ESPN (sports)', url: 'https://www.espn.com/search/_/q/{q}' },
  ];
  HP.DEFAULT_ENGINE = 'google';
  HP.searchEngine = (id) => HP.SEARCH_ENGINES.find((e) => e.id === id) || null;
  /** The results page for `words` on engine `id`, or '' when there is nothing to search for or the engine is unknown. */
  HP.searchUrl = (id, words) => {
    const e = HP.searchEngine(id), q = String(words == null ? '' : words).replace(/\s+/g, ' ').trim().slice(0, 300);
    return e && q ? e.url.replace('{q}', encodeURIComponent(q)) : '';
  };
  HP.LAYOUTS = ['1', '2-1', '1-2', '1-1', '1-1-1'];
  HP.MAX_PRESETS = 12;
  HP.MAX_ROWS = 6; // rows in one section
  HP.MAX_SECTIONS = 20; // sections in one layout
  /** `<id>.fitAt`: where a card sat in its columns before Full width, as JSON (see columnPlace in app.js). */
  HP.isPlace = (saved) => {
    let m; try { m = JSON.parse(saved); } catch (e) { return false; }
    return !!m && Number.isInteger(m.c) && m.c >= 0 && m.c < 3 && ['above', 'below', 'row'].every((k) => Array.isArray(m[k])) && (m.h === undefined || m.h === '' || HP.isHeight(m.h));
  };
  /** A resized widget: `<id>.height` (`<id>.height:<tab>` for a tab's own layout) in widgetPrefs is 'row' (as tall as its row) or a height in pixels within these. */
  HP.MIN_HEIGHT = 200;
  HP.MAX_HEIGHT = 2000;
  HP.isHeight = (v) => v === 'row' || (typeof v === 'string' && /^\d{3,4}$/.test(v) && +v >= HP.MIN_HEIGHT && +v <= HP.MAX_HEIGHT);
  /** The card heights kept with a saved layout, by widget; undefined for one saved without any. */
  HP.cleanHeights = (h) => (isPlainObj(h) ? Object.fromEntries(Object.entries(h).filter(([id, v]) => (HP.WIDGETS.includes(id) || HP.isCopyId(id)) && HP.isHeight(v)).slice(0, 100)) : undefined);

  /** A layout from anywhere (saved settings, an import, a shared code) in a known-good shape:
      at most HP.MAX_SECTIONS sections, known column choices, known widget ids, each widget once. */
  HP.cleanLayout = (list) => {
    const seen = new Set();
    const ok = (id) => typeof id === 'string' && (HP.WIDGETS.includes(id) || HP.isCopyId(id)) && !seen.has(id) && seen.add(id);
    return (Array.isArray(list) ? list : []).filter(isPlainObj).slice(0, HP.MAX_SECTIONS).map((x) => {
      const cols = HP.LAYOUTS.includes(x.cols) ? x.cols : '2-1';
      const n = cols.split('-').length;
      const fit = (rawRow) => {
        const raw = Array.isArray(rawRow) ? rawRow : [];
        const row = Array.from({ length: n }, (_, i) => (Array.isArray(raw[i]) ? raw[i] : []).filter(ok));
        raw.slice(n).forEach((c) => { if (Array.isArray(c)) c.filter(ok).forEach((id) => row[n - 1].push(id)); });
        return row;
      };
      // `more` holds the section's extra rows. Each row has the section's columns, or is a single list: a full width row,
      // which doesn't count towards the row limit. A one-column section has no use for rows.
      const isWide = (raw) => n > 1 && x.cols === cols && Array.isArray(raw) && raw.length === 1 && Array.isArray(raw[0]) && raw[0].length > 0;
      let columns = 0;
      const rows = [x.items, ...(Array.isArray(x.more) ? x.more : [])].slice(0, HP.WIDGETS.length * 10)
        .filter((raw) => isWide(raw) || columns++ < HP.MAX_ROWS)
        .map((raw) => (isWide(raw) ? [raw[0].filter(ok)] : fit(raw)))
        .filter((row) => n === 1 || row.length === n || row[0].length);
      if (n === 1) return { cols, items: [rows.flatMap((r) => r[0])] };
      const [items = fit([]), ...more] = rows;
      return more.length ? { cols, items, more } : { cols, items };
    });
  };

  /** The parts of a team or player page that can be moved, resized or hidden, in their usual order: [name, usually full width]. */
  HP.PAGE_BLOCKS = {
    team: { schedule: ['Schedule', true], stats: ['Team stats', true], injuries: ['Injuries', true], leaders: ['Team leaders', true], standings: ['Standings', false], news: ['Latest news', false], moves: ['Transactions', true], roster: ['Roster', true] },
    player: { injury: ['Injury', true], contract: ['Contract', true], next: ['Next game', true], ranks: ['League ranks', true], season: ['Season stats', true], splits: ['Splits', true], recent: ['Recent games', true], career: ['Career', true], latest: ['Latest', false] },
  };
  /** Page layouts from anywhere in a known-good shape: only real page kinds, sports and parts, each listed once. */
  HP.cleanPageLayouts = (all) => {
    const out = {};
    if (!isPlainObj(all)) return out;
    const sports = new Set(Object.values(HP.leagues).filter((l) => !l.special).map((l) => l.sport));
    Object.keys(HP.PAGE_BLOCKS).forEach((kind) => sports.forEach((sport) => {
      const x = all[`${kind}:${sport}`];
      if (!isPlainObj(x)) return;
      const known = Object.keys(HP.PAGE_BLOCKS[kind]);
      const ids = (list) => (Array.isArray(list) ? [...new Set(list.filter((id) => known.includes(id)))] : []);
      const width = {};
      if (isPlainObj(x.width)) known.forEach((id) => { if (x.width[id] === 'full' || x.width[id] === 'half') width[id] = x.width[id]; });
      out[`${kind}:${sport}`] = { order: ids(x.order), hidden: ids(x.hidden), width };
    }));
    return out;
  };
  /** Whether any of these saved layouts (as saved, before cleaning) has the widget. */
  const hadWidget = (id, layouts) => {
    const inRow = (row) => Array.isArray(row) && row.some((col) => Array.isArray(col) && col.includes(id));
    return layouts.some((l) => Array.isArray(l) && l.some((x) => x && typeof x === 'object' && [x.items, ...(Array.isArray(x.more) ? x.more : [])].some(inRow)));
  };

  /* ---------- greeting ---------- */
  const hashStr = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  /** The same seed and key always pick the same line, so a refresh doesn't reshuffle the greeting. */
  const pick = (seed, key, list) => list[hashStr(`${seed}|${key}`) % list.length];
  /** A day label from fmtDayLabel as it reads in a sentence. A game that started yesterday and runs past midnight is still today's game. */
  HP.greetingDay = (label) => (/^(Today|Yesterday)$/.test(label) ? 'today' : label === 'Tomorrow' ? 'tomorrow' : `on ${label}`);
  HP.greetingHead = (hour, name, seed = '') => {
    const who = name ? `, ${name}` : '';
    if (hour < 5) return pick(seed, 'night', ['Up late', 'Late night', 'Night owl', 'Burning the midnight oil', 'Still up']) + who;
    return `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}${who}`;
  };
  /**
   * One short line about the main team. c: { team, opp, home, state ('in'|'pre'|'post'), day ('today',
   * 'tomorrow' or 'on Sat'), time, mine, theirs (scores), won (result of a finished game), when ('last night'),
   * streak: { won, n }, note, hour, gameKey, bare }. Plain text, no emoji. Returns '' when there is nothing to say.
   * `bare` is for a name that takes no "the" ("Arsenal have won 3 in a row").
   */
  HP.greetingLine = (c, seed = '') => {
    const line = greetingText(c, seed);
    if (!c.bare) return line;
    const name = String(c.team).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return line.replace(new RegExp(`\\b[Tt]he (?=${name}(?![\\w]| game\\b))`, 'g'), '');
  };
  const greetingText = (c, seed) => {
    // A pro team takes "the" (c.article): "lead the Pelicans", but "lead Arsenal".
    const X = c.article ? `the ${c.opp}` : c.opp, Xs = c.article ? `The ${c.opp}` : c.opp;
    const T = c.team, O = c.opp, at = c.home ? 'vs' : 'at';
    const k = (x) => `${c.gameKey || T}|${x}`;
    const big = /playoff|final|championship|semifinal|cup|bowl|rivalry|classic|elimination|game \d/i.test(c.note || '');
    const run = !c.hide && c.streak && c.streak.n >= 3 ? c.streak : null;
    const tail = run ? pick(seed, k('streak'), run.won
      ? [` The ${T} have won ${run.n} in a row.`, ` That is ${run.n} straight wins for the ${T}.`, ` The ${T} are rolling: ${run.n} wins in a row.`]
      : [` The ${T} have dropped ${run.n} straight.`, ` The ${T} are looking to snap a ${run.n}-game skid.`, ` That is ${run.n} losses in a row for the ${T}.`]) : '';
    const scored = !c.hide && Number.isFinite(c.mine) && Number.isFinite(c.theirs);
    const late = c.hour < 5;
    if (c.state === 'in') {
      if (!scored) return pick(seed, k('live'), [`The ${T} are playing right now.`, `The ${T} game is underway.`, `The ${T} are in action right now.`, `${T} ${at} ${O} is on right now.`, `Drop what you are doing: the ${T} are on.`]);
      if (c.mine > c.theirs) return pick(seed, k('lead'), [`The ${T} lead ${X} ${c.mine}-${c.theirs}.`, `The ${T} are ahead of ${X}, ${c.mine}-${c.theirs}.`, `Live: ${T} up ${c.mine}-${c.theirs}.`, `The ${T} are in front, ${c.mine}-${c.theirs}, and you are right on time.`, `Good timing: the ${T} lead ${c.mine}-${c.theirs}.`, ...(late ? [`Up late and it is paying off: ${T} lead ${c.mine}-${c.theirs}.`] : [])]);
      if (c.mine < c.theirs) return pick(seed, k('trail'), [`The ${T} trail ${X} ${c.theirs}-${c.mine}.`, `The ${T} are chasing ${X}, ${c.theirs}-${c.mine}.`, `Live: ${T} down ${c.theirs}-${c.mine}.`, `${Xs} lead ${c.theirs}-${c.mine}, but the ${T} are not done yet.`, `The ${T} are down ${c.theirs}-${c.mine}, with plenty of game left.`, `The ${T} need a rally: ${c.theirs}-${c.mine}.`]);
      return pick(seed, k('tied'), [`The ${T} and ${X} are tied ${c.mine}-${c.theirs}.`, `All square, ${c.mine}-${c.theirs}, ${T} and ${O}.`, `Nobody is giving an inch: ${T} and ${O}, ${c.mine}-${c.theirs}.`, `${T} and ${O} are level at ${c.mine}-${c.theirs}. Good game to walk in on.`]);
    }
    if (c.state === 'pre') {
      if (c.day === 'today') {
        const opts = big ? [`Big one today: ${T} ${at} ${O} at ${c.time}.`, `${T} ${at} ${O} at ${c.time}, with plenty on the line.`, `Circle ${c.time} today: ${T} ${at} ${O}, and it matters.`, `Today's the day: ${T} ${at} ${O}, ${c.time}. Cancel your plans.`]
          : late ? [`${T} ${at} ${O} at ${c.time} today. Get some sleep first.`, `${T} ${at} ${O} at ${c.time}, which is a while from now.`]
            : c.hour < 12 ? [`Game day: the ${T} play ${at} ${O} at ${c.time}.`, `Coffee first, then the ${T} ${at} ${O} at ${c.time}.`, `${T} ${at} ${O} today at ${c.time}.`, `Today's plan: ${T} ${at} ${O}, ${c.time}.`]
              : c.hour >= 17 ? [`Game night: ${T} ${at} ${O} at ${c.time}.`, `Almost game time: ${T} ${at} ${O} at ${c.time}.`, `The ${T} play ${at} ${O} tonight at ${c.time}.`, `Snacks ready? ${T} ${at} ${O} at ${c.time}.`, `Settle in: ${T} ${at} ${O} at ${c.time}.`]
                : [`Game day: the ${T} play ${at} ${O} at ${c.time}.`, `${T} ${at} ${O} today at ${c.time}.`, `Today's plan: ${T} ${at} ${O}, ${c.time}.`, `The ${T} play ${at} ${O} at ${c.time}.`, `Not long now: ${T} ${at} ${O} at ${c.time}.`];
        return pick(seed, k('today'), opts) + tail;
      }
      if (c.day === 'tomorrow') return pick(seed, k('tmrw'), [`Next up tomorrow: ${T} ${at} ${O} at ${c.time}.`, `The ${T} play tomorrow ${at} ${O} at ${c.time}.`, `Tomorrow at ${c.time}: ${T} ${at} ${O}.`, `Rest up: ${T} ${at} ${O} tomorrow at ${c.time}.`, `Tomorrow is game day: ${T} ${at} ${O}, ${c.time}.`]) + tail;
      const d = c.day.replace(/^on /, '');
      return pick(seed, k('later'), [`Next up: ${T} ${at} ${O} ${c.day} at ${c.time}.`, `No game until ${d}: ${T} ${at} ${O} at ${c.time}.`, `Mark ${d}: ${T} ${at} ${O} at ${c.time}.`, `The ${T} are off until ${d}, then ${at} ${O} at ${c.time}.`, `Quiet stretch. Next is ${d}: ${T} ${at} ${O}, ${c.time}.`]) + tail;
    }
    if (c.state === 'post' && c.hide) {
      const w = c.when || 'recently';
      return pick(seed, k('post-hide'), [`The ${T} played ${X} ${w}.`, `${T} ${at} ${O} finished ${w}.`]);
    }
    if (c.state === 'post' && typeof c.won === 'boolean') {
      const sc = scored ? `, ${Math.max(c.mine, c.theirs)}-${Math.min(c.mine, c.theirs)}` : '';
      const w = c.when || 'recently';
      const one = scored && Math.abs(c.mine - c.theirs) === 1;
      return pick(seed, k(c.won ? 'won' : 'lost'), c.won
        ? [`The ${T} beat ${X} ${w}${sc}.`, `The ${T} got the win ${w}${sc}.`, `A win for the ${T} ${w}${sc}.`, `The ${T} took care of ${X} ${w}${sc}.`, `Winning feels good: the ${T} beat ${X} ${w}${sc}.`, ...(one ? [`A nail-biter: the ${T} edged ${X} ${w}${sc}.`, `The ${T} survived ${X} ${w}${sc}.`] : [])]
        : [`The ${T} fell to ${X} ${w}${sc}.`, `The ${T} came up short ${w}${sc}.`, `A tough one for the ${T} ${w}${sc}.`, `${Xs} got the better of the ${T} ${w}${sc}.`, `Not the result the ${T} wanted ${w}${sc}.`, ...(one ? [`A heartbreaker: the ${T} lost to ${X} ${w}${sc}.`, `So close: the ${T} fell to ${X} ${w}${sc}.`] : [])]) + tail;
    }
    return '';
  };

  /** True when the date is the nth given weekday of its month (Thanksgiving is the 4th Thursday). */
  const nthWeekday = (d, wd, n) => d.getDay() === wd && Math.ceil(d.getDate() / 7) === n;
  /**
   * The line shown when there is no main-team game to talk about. c: { hour, date (Date), name, teams: ['Blue Jackets', ...], sport (the tab's sport, if a league tab is open), sports (sports of the followed teams), recent (lines to avoid) }.
   * Draws on the time of day, day of the week, season, followed teams and the odd holiday or name easter egg. Plain
   * text, no emoji. The same seed and context pick the same line, so it stays put while a page is open; the app passes a new seed on each page load (and the lines shown recently as `recent`), so a reload shows something different.
   */
  HP.greetingIdle = (c = {}, seed = '') => {
    const date = c.date instanceof Date && !isNaN(c.date) ? c.date : new Date();
    const hour = Number.isFinite(c.hour) ? c.hour : date.getHours();
    const m = date.getMonth() + 1, dom = date.getDate(), wd = date.getDay();
    const teams = Array.isArray(c.teams) ? c.teams.filter(Boolean) : [];
    const name = String(c.name || '').trim().toLowerCase();

    // Easter eggs: a holiday or the right name gets its line about half the time.
    const eggs = [];
    const want = typeof c.sport === 'string' && c.sport ? [c.sport] : Array.isArray(c.sports) ? c.sports : [];
    const sportEgg = (sports, t) => { if (sports.some((x) => want.includes(x))) eggs.push(t); };
    if (m === 1 && dom === 1) eggs.push('Happy New Year. The resolution is simple: watch more games.', 'New year, new standings. Everyone is undefeated again.');
    if (m === 2 && dom === 29) eggs.push('A leap day: one extra day of sports. Use it wisely.');
    if (m === 3 && dom === 14) sportEgg(['soccer', 'hockey'], 'Happy Pi Day. 3.14 goals a game would be a fine season.');
    if (m === 4 && dom === 1) eggs.push('Every score here is real, even the ones that look like a prank.');
    if (m === 5 && dom === 4) eggs.push('May the Fourth be with you. The Force is strong with the home team.');
    if (m === 7 && dom === 4) eggs.push('Happy Fourth: hot dogs, fireworks and a game on, as the founders intended.');
    if (m === 10 && dom === 31) eggs.push('Trick or treat: the scoreboard has a little of both.');
    if (m === 11 && nthWeekday(date, 4, 4)) eggs.push('Happy Thanksgiving. Turkey, games, nap, repeat.');
    if (m === 12 && dom === 24) eggs.push('Christmas Eve: the holiday slate starts tomorrow.');
    if (m === 12 && dom === 25) eggs.push('Merry Christmas. Yes, there are games on today. There always are.');
    if (m === 12 && dom === 31) eggs.push('Last day of the year. One more standings check before the ball drops.');
    if (wd === 5 && dom === 13) eggs.push('Friday the 13th: the only thing unlucky today is the other team.');
    if (name === 'ted') eggs.push('Believe.', 'Be a goldfish: the last play is already forgotten.');
    if (name === 'rocky') eggs.push('Go the distance. The standings can wait a round.');
    if (name === 'maverick') eggs.push('Feel the need? The need for scores. Below.');
    if (name === 'jerry') eggs.push('Show me the scoreboard.');
    if (eggs.length && hashStr(`${seed}|egg`) % 2 === 0) return pick(seed, 'egg', eggs);

    // Lines about one sport carry tags and only show on a matching tab (or, on My Sports, when a followed team plays that sport).
    // Untagged lines are generic and always fit. Matching sport lines are listed twice, so they come up more often.
    const generic = [], tagged = [];
    const add = (sports, ...lines) => lines.forEach((t) => (sports ? tagged.push({ t, sports }) : generic.push(t)));
    add(null,
      'Here is what is happening around your leagues.', 'Scores, schedules and standings, all in one place.', 'Everything you follow, one tab away.',
      'No sign-up, no tracking, just sports.', 'Your teams, your layout, your page.', 'The scoreboard never takes a day off.',
      'Check the standings, then argue with someone about them.', 'Every game starts level.',
      'It ain\'t about how hard you hit. It is about the box score.', 'Plot twist: the underdog wins. It happens more than you think.',
      'Home field advantage starts with a good home page.', 'Trust the process. Then check the standings.',
      'Rivalries are made in the standings.', 'Somebody is on a hot streak. Let us find out who.',
      'Underdogs welcome.', 'The final score is the only opinion that counts.', 'Bookmark this and the scores come to you.');
    add(['baseball'], 'Is this heaven? No, it is your home page.', 'If you build it, they will come. If you open the tab, the scores will too.', 'Hope springs eternal, and so does the refresh button.', 'Do you believe in miracles? Check the standings.', 'There is no crying in baseball.', 'It is hard not to be romantic about baseball.', 'Baseball is the only sport where a long game is a feature.',
      'Nine innings, infinite arguments.', 'Down to the last out, as the poets intended.');
    add(['hockey'], 'You miss 100% of the shots you don\'t take. Wayne Gretzky.', 'Old-time hockey. Eddie Shore. Do you know what I mean?', 'Sudden death is the best two words in hockey.', 'Hockey weather: grab the good seat.',
      'Drop the puck already.', 'Hockey: where the third period is all that matters.');
    add(['lacrosse'], 'The fastest game on two feet, or so they say.', 'Keep your stick up and your tabs open.', 'Four quarters, plenty of goals.');
    add(['football'], 'Any given Sunday, any given tab.', 'Any given Sunday is a real thing.', 'Football is a game of inches, and so is the standings race.', 'Four downs, one scoreboard.',
      'Tailgate optional, scores mandatory.');
    add(['basketball'], 'Defense wins championships, but highlights win the tab.', 'Buzzer-beaters are why we keep the tab open.', 'The best shot is the open one.',
      'Bracket season comes for everyone eventually.');
    add(['soccer'], 'The beautiful game, in a very small window.', 'Ninety minutes plus stoppage time, and nobody agrees on the stoppage.', 'A goal is worth waiting ninety minutes for.',
      'Matchday is a state of mind.');
    if (hour < 5) { add(null, 'Highlights beat sleep, apparently.', 'The overnight shift: you, the scores, and a quiet room.'); add(['hockey', 'basketball', 'baseball'], 'The West Coast games are still going, or you could sleep. Your call.', 'Somewhere a late game is going to overtime. Probably.'); }
    else if (hour < 12) add(null, 'Coffee first, box scores second.', 'Fresh coffee, fresh scores.', 'Early bird gets the best seat.', 'The overnight results are in.', 'A good morning starts with good standings.');
    else if (hour < 18) add(null, 'Quick break? Scores are below.', 'The afternoon slate is warming up.', 'Lunch break standings check, a time-honored tradition.', 'Stretch, hydrate, check the scores.');
    else add(null, 'Prime time for sports.', 'Settle in, the evening slate is below.', 'The couch is calling and so is the scoreboard.', 'Dinner, then the late games. The best order.', 'The night slate is where the good stuff lives.');
    if (wd === 1) add(null, 'New week, fresh standings.', 'Monday is easier with a game on tonight.');
    if (wd === 2) add(null, 'Tuesday: quiet on the calendar, loud in the standings.');
    if (wd === 3) add(null, 'Midweek check-in: who is hot and who is not.');
    if (wd === 4) add(null, 'Almost Friday. Check who is hot.');
    if (wd === 5) add(null, 'Friday: the weekend slate starts here.', 'It is Friday. Clear the schedule, check the schedule.');
    if (wd === 6) { add(null, 'A whole Saturday of games ahead. Pace yourself.'); if (m >= 9 || m <= 1) add(['football'], 'Saturday in the fall means college football from sunrise on.'); else add(null, 'Saturday: the best day on the sports calendar, no argument.'); }
    if (wd === 0) { add(null, 'Sunday scaries? Not with this slate.'); if (m >= 9 || m <= 1) add(['football'], 'Sunday in the fall: football, snacks and no plans.'); else add(null, 'Sunday: lazy day, full slate.'); }
    if (m === 1) add(['football', 'hockey'], 'Playoff football and hockey in the dead of winter. Not bad.');
    if (m === 2) add(null, 'Midseason grind: trade rumors, hot streaks and playoff dreams.');
    if (m === 3) { add(['basketball'], 'March means brackets and bad predictions.'); add(['baseball'], 'Baseball is almost back, and so is optimism.'); }
    if (m === 4) { add(['baseball'], 'Opening-day optimism: every team still has a chance.'); add(['hockey', 'basketball'], 'Playoff hockey and basketball are about to get serious.'); }
    if (m === 5) add(null, 'Playoff season: the games matter more now.');
    if (m === 6) { add(['hockey', 'basketball'], 'June: the Stanley Cup and NBA Finals are the main event.'); add(null, 'The summer slate has begun.'); }
    if (m === 7) { add(['baseball'], 'Dog days of summer: baseball and sunscreen.', 'The All-Star break is near, if it is not already here.'); add(null, 'Summer sports: long days, longer slates.'); }
    if (m === 8) { add(null, 'Preseason: everyone is undefeated and everyone has a plan.'); add(['football'], 'Football is almost back. You can feel it.'); }
    if (m === 9) { add(['football'], 'Football is back, and so is hope.'); add(['baseball'], 'The pennant race heats up as the leaves turn.'); }
    if (m === 10) add(null, 'October: fresh seasons and big games everywhere. The best month.');
    if (m === 11) add(null, 'Rivalry season: bragging rights are on the line.', 'Cold outside, hot on the scoreboard.');
    if (m === 12) { add(null, 'The holiday slate is here: more games than leftovers.'); add(['football'], 'Bowl season is on the horizon.'); }
    if (teams.length === 1) add(null, `Keeping an eye on ${teams[0]}?`, `${teams[0]} is one tab away.`);
    else if (teams.length > 1) add(null, `Keeping an eye on ${teams[0]} and ${teams[1]}?`, `Following ${teams.length} teams is a lot of feelings. Here they are.`, `${teams[0]}, ${teams[1]} and the rest, all in one place.`);

    // A sport line needs every sport in view to be one of its sports: with a hockey team and a football team selected, a football-only line stays out.
    const fits = want.length ? tagged.filter((x) => want.every((s) => x.sports.includes(s))).map((x) => x.t) : [];
    let pool = [...generic, ...fits, ...fits];
    // A tab whose league is between seasons has nobody on a streak.
    if (c.offSeason) pool = pool.filter((t) => !/who is hot|hot streak/i.test(t));
    // Skip lines shown on recent visits, unless that would leave too few to choose from.
    const recent = Array.isArray(c.recent) ? c.recent : [];
    const fresh = pool.filter((t) => !recent.includes(t));
    if (new Set(fresh).size >= 5) pool = fresh;
    return pick(seed, 'idle', pool);
  };

  /** Share codes: "HP1." + base64url of { n: name, l: layout, h: card heights }. Nothing leaves the browser. */
  const b64 = (str) => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = (str) => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
  HP.layoutCode = (name, layout, heights) => `HP1.${b64(JSON.stringify({ n: cut(String(name || '').trim(), 40), l: HP.cleanLayout(layout), h: HP.cleanHeights(heights) }))}`;
  /** { name, layout, heights? } from a share code, or null if it isn't one. */
  HP.readLayoutCode = (code) => {
    const m = /^HP1\.([A-Za-z0-9_-]{4,8000})$/.exec(String(code || '').replace(/\s+/g, ''));
    if (!m) return null;
    try {
      const o = JSON.parse(unb64(m[1]));
      if (!o || typeof o !== 'object' || !Array.isArray(o.l)) return null;
      const layout = HP.cleanLayout(o.l);
      if (!layout.some((x) => [x.items, ...(x.more || [])].some((row) => row.some((c) => c.length)))) return null;
      const heights = HP.cleanHeights(o.h);
      return Object.assign({ name: cut(typeof o.n === 'string' ? o.n.trim() : '', 40), layout }, heights && { heights });
    } catch (e) { return null; }
  };

  /** Older saves: [{ id, on, place: full|main|side }]. Full-width widgets sat above a main + sidebar grid. */
  function fromWidgets(list, version) {
    const OLD = ['myteams', 'games', 'schedule', 'standings', 'players', 'news'];
    const def = { myteams: 'full', games: 'main' };
    const seen = new Set();
    const ws = list.filter((w) => w && OLD.includes(w.id) && !seen.has(w.id) && seen.add(w.id))
      .map((w) => ({ id: w.id, on: w.on !== false, place: ['full', 'main', 'side'].includes(w.place) ? w.place : (def[w.id] || 'side') }));
    OLD.forEach((id) => { if (!seen.has(id)) ws.push({ id, on: true, place: def[id] || 'side' }); });
    if (version !== 2) { const mt = ws.find((w) => w.id === 'myteams'); if (mt.place === 'main') mt.place = 'full'; } // layout v2 moved My Sports to full width
    const on = ws.filter((w) => w.on);
    const out = on.filter((w) => w.place === 'full').map((w) => ({ cols: '1', items: [[w.id]] }));
    const main = on.filter((w) => w.place === 'main').map((w) => w.id);
    const side = on.filter((w) => w.place === 'side').map((w) => w.id);
    if (main.length || side.length) out.push({ cols: '2-1', items: [main, side] });
    return out;
  }

  function merge(base, saved) {
    const src = isPlainObj(saved) ? saved : {};
    const out = clone(base);
    Object.keys(base).forEach((k) => { if (Object.prototype.hasOwnProperty.call(src, k) && !BAD_KEY.has(k)) out[k] = src[k]; });
    // Layout: older versions saved a flat widget list; turn it into sections once.
    if (!Array.isArray(src.layout)) out.layout = Array.isArray(src.widgets) ? fromWidgets(src.widgets, src.layoutVersion) : clone(base.layout);
    delete out.widgets; delete out.layoutVersion;
    // Older saves showed the greeting above the page. It is a widget now: keep it on top of every layout that
    // had it (unless it was switched off), then remember that this has been done so removing it sticks.
    if (src.greetingWidget !== true) {
      if (src.showGreeting !== false) {
        const add = (L) => (Array.isArray(L) && !JSON.stringify(L).includes('"greeting"') ? [{ cols: '1', items: [['greeting']] }, ...L] : L);
        out.layout = add(out.layout);
        if (isPlainObj(out.tabLayouts)) Object.keys(out.tabLayouts).forEach((k) => { if (!BAD_KEY.has(k)) out.tabLayouts[k] = add(out.tabLayouts[k]); });
      }
      out.greetingWidget = true;
    }
    delete out.showGreeting;
    const favOut = clone(base.favorites);
    if (isPlainObj(src.favorites)) Object.keys(src.favorites).forEach((k) => { if (!BAD_KEY.has(k)) favOut[k] = src.favorites[k]; });
    out.favorites = favOut;
    const old = typeof src.theme === 'string' && Object.prototype.hasOwnProperty.call(OLD_THEMES, src.theme) ? OLD_THEMES[src.theme] : null;
    if (old) [out.theme, out.mode] = old;
    else if (src.theme === 'contrast' && !src.mode) out.mode = 'light'; // High Contrast used to be light only
    return out;
  }

  let firstVisit = false; // nothing was saved yet when the page loaded: this browser has never opened HomePlate
  try {
    const raw = localStorage.getItem(KEY);
    firstVisit = raw === null;
    if (raw) state = merge(DEFAULTS, JSON.parse(raw));
  } catch (e) { /* corrupted settings: use defaults */ }

  // Characters that cannot be seen and reorder or pad the text around them. The joiners that hold emoji together stay.
  const UNSEEN = /[\u00AD\u061C\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g;
  /** A quick link's name as it is kept and shown, '' if nothing is left: so a name can't make the address beside it
      read as another one. */
  // Nothing but characters that draw as blank leaves a name nobody can see.
  const BLANK = /^[\s\p{Default_Ignorable_Code_Point}\u2800]*$/u;
  /** At most `n` long, without leaving half an emoji at the end. */
  const cut = (v, n) => v.slice(0, n).replace(/[\uD800-\uDBFF]$/, '');
  HP.linkName = (name) => {
    const v = typeof name === 'string' ? name.replace(UNSEEN, '').trim() : '';
    return BLANK.test(v) ? '' : cut(v, 40);
  };

  /** The "league:team" keys of a spoiler-free list as they are kept. */
  HP.spoilerKeys = (list) => (Array.isArray(list) ? [...new Set(list.filter((k) => typeof k === 'string' && /^[a-z0-9]{2,20}:[A-Za-z0-9-]{1,20}$/.test(k) && Object.prototype.hasOwnProperty.call(HP.leagues, k.split(':')[0])))].slice(0, 100) : []);

  HP.settings = {
    get: () => state,
    /** True only for the page load that finds no saved settings at all (see the welcome step in app.js). */
    firstVisit: () => firstVisit,
    set(patch) {
      Object.assign(state, patch);
      HP.settings.save();
      emit(patch);
    },
    /** Settings come first: if storage is full, saved feed data makes room for them. */
    save() {
      const write = () => localStorage.setItem(KEY, JSON.stringify(state));
      try { write(); return; } catch (e) { /* storage full or blocked */ }
      try { HP.cache.dropOptional(); write(); return; } catch (e) { /* still full */ }
      try { HP.cache.clear(); write(); } catch (e) { /* blocked */ }
    },
    onChange: (fn) => listeners.push(fn),
    /** A fresh copy of the default widget layout: a sport tab's own if `tab` is one, else My Sports'. */
    defaultLayout: (tab) => (tab && tab !== 'home' ? sportLayout(tab) : clone(NEW_LAYOUT)),
    reset() { state = fresh(); HP.settings.save(); emit({ reset: true }); },
    /** Takes up what another tab has saved. Without this, the next change here would write this tab's older settings back
        over theirs. The tab on screen stays this one's own, and nothing is emitted if nothing else differs. */
    refresh() {
      const shown = (x) => JSON.stringify(Object.assign({}, x, { view: '' }));
      const hidden = (x) => JSON.stringify([x.hideScores, x.spoilerTeams]);
      const was = shown(state), hid = hidden(state), view = state.view, city = state.weather ? `${state.weather.lat},${state.weather.lon}` : '';
      try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return;
        state = merge(DEFAULTS, JSON.parse(raw));
      } catch (e) { return; } // unreadable: keep what is here
      state.view = view;
      // Before the leagues are here, cleaning would empty the followed teams: the page's own first cleaning does it.
      if (!Object.keys(HP.leagues).length) return;
      HP.settings.sanitize(false); // not saved back: two tabs must never keep answering each other
      if (shown(state) !== was) emit({ external: true, city, spoilers: hidden(state) !== hid });
    },
    /** Coerce every value to a known-good shape. Runs at boot (after leagues
        register) and after an import, so a bad file can't break the page. */
    sanitize(save = true) {
      const s = state, d = DEFAULTS;
      const oneOf = (k, list) => { if (!list.includes(s[k])) s[k] = d[k]; };
      const bool = (k) => { if (typeof s[k] !== 'boolean') s[k] = d[k]; };
      oneOf('theme', HP.THEMES.map((t) => t.id));
      oneOf('mode', HP.THEME_MODES);
      oneOf('density', ['comfortable', 'compact']);
      oneOf('radius', ['sharp', 'round', 'pill']);
      oneOf('font', ['system', 'rounded', 'serif', 'mono']);
      oneOf('timeFormat', ['12', '24']);
      oneOf('gamesFilter', ['', 'all', 'top25', 'favorites']);
      oneOf('background', ['glow', 'plain', 'grid']);
      if (s.daysBack === 7) s.daysBack = 6; // the date strip is now one week
      oneOf('daysBack', [0, 1, 2, 3, 4, 5, 6]);
      oneOf('celebrateTeams', ['all', 'mine', 'off']);
      oneOf('celebrateMine', ['full', 'banner']);
      oneOf('celebrateOthers', ['banner', 'full']);
      delete s.daysAhead; // older versions
      const known = Object.keys(HP.leagues);
      s.leagues = Array.isArray(s.leagues) ? known.filter((id) => s.leagues.includes(id)) : d.leagues.slice();
      // Formula 1 was also a widget once. Anyone who had it on a dashboard gets the F1 tab instead (cleanLayout then drops the widget).
      if (known.includes('f1') && !s.leagues.includes('f1') && hadWidget('f1', [s.layout, ...Object.values(isPlainObj(s.tabLayouts) ? s.tabLayouts : {}), ...[].concat(s.layoutPresets || []).map((p) => p && p.layout)])) s.leagues = known.filter((id) => id === 'f1' || s.leagues.includes(id));
      if (s.view !== 'home' && !s.leagues.includes(s.view)) s.view = 'home';
      delete s.streamDelay; // older versions: a game is now synced on its own page
      s.tabOrder = Array.isArray(s.tabOrder) ? [...new Set(s.tabOrder.filter((id) => known.includes(id)))] : [];
      s.spoilerTeams = HP.spoilerKeys(s.spoilerTeams);
      const sg = {};
      if (s.standingsGroup && typeof s.standingsGroup === 'object') known.forEach((id) => { if (typeof s.standingsGroup[id] === 'string') sg[id] = s.standingsGroup[id].slice(0, 80); });
      s.standingsGroup = sg;
      delete s.league; delete s.standingsView; // older versions
      ['showClock', 'greetingWidget', 'hideScores', 'sinceVisit', 'tabSeason', 'alertStart', 'alertFinal', 'alertLead', 'alertBrowser', 'celebrate', 'celebrateFavsOnly', 'liveTitle', 'favoritesFirst', 'gamesLive', 'autoRefresh', 'venueWeather', 'showLogos', 'newsEspn', 'newsCbs'].forEach(bool);
      if (typeof s.accent !== 'string' || (s.accent && !/^#[0-9a-f]{6}$/i.test(s.accent))) s.accent = '';
      s.userName = typeof s.userName === 'string' ? cut(s.userName, 30) : '';
      s.layout = HP.cleanLayout(Array.isArray(s.layout) ? s.layout : clone(d.layout));
      const tl = {};
      if (s.tabLayouts && typeof s.tabLayouts === 'object' && !Array.isArray(s.tabLayouts)) ['home', ...known].forEach((v) => { if (Array.isArray(s.tabLayouts[v])) tl[v] = HP.cleanLayout(s.tabLayouts[v]); });
      s.tabLayouts = tl;
      // A new dashboard's sport tabs start with layouts of their own. Each is given once, so a tab switched back to
      // the shared layout stays there, and a league added to the app later still gets one.
      if (Array.isArray(s.seededTabs)) {
        const given = new Set(s.seededTabs.filter((id) => known.includes(id)));
        if (!isPlainObj(s.widgetPrefs)) s.widgetPrefs = {};
        known.forEach((id) => {
          if (HP.leagues[id].special || given.has(id)) return;
          given.add(id);
          if (s.tabLayouts[id]) return;
          s.tabLayouts[id] = HP.cleanLayout(sportLayout(id));
          Object.entries(HP.NEW_HEIGHTS).forEach(([w, v]) => { s.widgetPrefs[`${w}.height:${id}`] = v; });
        });
        s.seededTabs = [...given];
      } else s.seededTabs = null;
      s.layoutPresets = (Array.isArray(s.layoutPresets) ? s.layoutPresets : [])
        .filter((p) => p && typeof p === 'object' && typeof p.name === 'string' && p.name.trim() && Array.isArray(p.layout))
        .slice(0, HP.MAX_PRESETS)
        .map((p) => { const heights = HP.cleanHeights(p.heights); return Object.assign({ name: cut(p.name.trim(), 40), layout: HP.cleanLayout(p.layout) }, heights && { heights }); });
      s.pageLayouts = HP.cleanPageLayouts(s.pageLayouts);
      const wp = {};
      // Choices of a copy that is in no layout any more are dropped, before the limit is counted.
      const placed = new Set([s.layout, ...Object.values(s.tabLayouts), ...s.layoutPresets.map((p) => p.layout)].flatMap((l) => l.flatMap((x) => [x.items, ...(x.more || [])].flat(2))));
      const kept = (k) => { const id = k.split('.')[0]; return !BAD_KEY.has(k) && (!id.includes('~') || placed.has(id)); };
      if (isPlainObj(s.widgetPrefs)) Object.keys(s.widgetPrefs).filter(kept).slice(0, HP.MAX_WIDGET_PREFS).forEach((k) => { if (typeof s.widgetPrefs[k] === 'string') wp[k.slice(0, 60)] = s.widgetPrefs[k].slice(0, /\.fitAt(:|$)/.test(k) ? 600 : 200); });
      Object.keys(wp).forEach((k) => { // placement choices: anything else falls back to the widget's own default
        if (/\.align$/.test(k) && !['auto', 'left', 'center', 'right'].includes(wp[k])) delete wp[k];
        if (/\.valign$/.test(k) && !['top', 'bottom'].includes(wp[k])) delete wp[k];
        if (/\.header$/.test(k) && !['show', 'hide'].includes(wp[k])) delete wp[k];
        if (/\.pad$/.test(k) && !['normal', 'small', 'none'].includes(wp[k])) delete wp[k];
        if (/\.fitAt(:|$)/.test(k) && !HP.isPlace(wp[k])) delete wp[k];
        if (/\.height(:|$)/.test(k) && wp[k] !== 'row' && !(/^\d{3,4}$/.test(wp[k]) && +wp[k] >= HP.MIN_HEIGHT && +wp[k] <= HP.MAX_HEIGHT)) delete wp[k];
        if (/\.(float|fwidth)$/.test(k)) delete wp[k]; // floats are gone: widgets always fill the width of their column
        if (/^clock(~\d+)?\.colorHex$/.test(k) && !/^#[0-9a-f]{6}$/i.test(wp[k])) delete wp[k];
      });
      s.widgetPrefs = wp;
      oneOf('heroStyle', ['cards', 'list']);
      oneOf('heroTicket', ['off', 'stub', 'vintage', 'side']);
      s.links = (Array.isArray(s.links) ? s.links : [])
        .map((l) => {
          if (!isPlainObj(l) || typeof l.url !== 'string') return null;
          const url = HP.linkUrl(l.url);
          if (!url || url.length > 2000) return null;
          return { name: HP.linkName(l.name) || url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0].slice(0, 40), url };
        })
        .filter(Boolean)
        .slice(0, 24);
      s.weather = HP.weather ? HP.weather.cleanPlace(s.weather) : null;
      Object.keys(s.widgetPrefs).forEach((k) => { // web search choices: a known engine, a known tab choice
        if (k === 'search.engine' && !HP.searchEngine(s.widgetPrefs[k])) delete s.widgetPrefs[k];
        if (k === 'search.target' && !['same', 'new'].includes(s.widgetPrefs[k])) delete s.widgetPrefs[k];
      });
      Object.keys(s.widgetPrefs).forEach((k) => { if (k === 'weather.unit' && !['f', 'c'].includes(s.widgetPrefs[k])) delete s.widgetPrefs[k]; if (k === 'f1.view') delete s.widgetPrefs[k]; if (/\.bg$/.test(k) && !['card', 'clear', 'auto'].includes(s.widgetPrefs[k])) delete s.widgetPrefs[k]; if (/^war(~\d+)?\.group$/.test(k) && !['hitting', 'pitching'].includes(s.widgetPrefs[k])) delete s.widgetPrefs[k]; });
      Object.keys(s.widgetPrefs).forEach((k) => { if (/^tonight(~\d+)?\.stripe$/.test(k) && !['true', 'false'].includes(s.widgetPrefs[k])) delete s.widgetPrefs[k]; });
      const favs = (s.favorites && typeof s.favorites === 'object' && !Array.isArray(s.favorites)) ? s.favorites : {};
      const cleanShot = (u) => { const x = HP.safeUrl(u); if (!x || x.length > 500) return ''; try { return ESPN_IMG_HOST.test(new URL(x).hostname) ? x : ''; } catch (e) { return ''; } };
      const clean = {};
      Object.keys(HP.leagues).forEach((id) => {
        const L = HP.leagues[id];
        const f = favs[id] && typeof favs[id] === 'object' ? favs[id] : {};
        const isId = (v) => typeof v === 'string' || typeof v === 'number'; // an object here could throw when turned into text
        const teams = Array.isArray(f.teams) ? f.teams.filter(isId).map(String).filter((t, i, a) => L.teamById(t) && a.indexOf(t) === i) : [];
        const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
        const seenP = new Set();
        const players = !HP.followable(L) ? [] : (Array.isArray(f.players) ? f.players : [])
          .filter((p) => p && typeof p === 'object' && isId(p.id) && /^\d{1,24}$/.test(String(p.id)) && !seenP.has(String(p.id)) && seenP.add(String(p.id)))
          .slice(0, 500) // far above real use: following has no limit of its own, so this must never drop someone's players
          .map((p) => ({ id: String(p.id), name: str(p.name) || 'Player', teamId: str(p.teamId, 12), pos: str(p.pos, 4), jersey: str(p.jersey, 4), headshot: cleanShot(p.headshot) }));
        clean[id] = { teams, players };
      });
      s.favorites = clean;
      s.sports = Array.isArray(s.sports) ? known.filter((id) => !HP.leagues[id].special && s.sports.includes(id)) : [];
      const all = HP.favs.all();
      if (!all.some((f) => `${f.lg}:${f.id}` === s.mainTeam)) s.mainTeam = all[0] ? `${all[0].lg}:${all[0].id}` : '';
      if (save) HP.settings.save();
    },
    export: () => JSON.stringify(state, null, 2),
    import(text) {
      const parsed = JSON.parse(text);
      if (!isPlainObj(parsed)) throw new Error('Not a settings file');
      const before = state;
      try {
        state = merge(DEFAULTS, parsed);
        if (Object.keys(HP.leagues).length) HP.settings.sanitize(); else HP.settings.save();
      } catch (e) { state = before; throw e; } // a half-read file must never be what gets saved next
      emit({ imported: true });
    },
  };

  // Settings saved by another tab. A page brought back by Back or Forward may have missed that, so it looks too.
  window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue !== null) HP.settings.refresh(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) HP.settings.refresh(); });

  /* ---------- favorites ---------- */
  /** Whether a league's players can be followed: any that has them, and golf, tennis, UFC and NASCAR (`events`),
      whose athletes have no teams. */
  HP.followable = (L) => !!L && !L.noPlayers && (!L.special || !!L.events);
  const favs = (lg) => {
    const f = state.favorites;
    // A name that is not a league (say "__proto__") gets a list that is thrown away, so nothing shared can be written to.
    if (lg === '__proto__' || !Object.prototype.hasOwnProperty.call(HP.leagues, lg)) return { teams: [], players: [] };
    if (!f[lg]) f[lg] = { teams: [], players: [] };
    return f[lg];
  };
  HP.favs = {
    teams: (lg) => favs(lg).teams,
    players: (lg) => favs(lg).players,
    /** Every favorite team across leagues, main team first. */
    all() {
      const out = [];
      Object.keys(HP.leagues).forEach((lg) => (state.favorites[lg] && Array.isArray(state.favorites[lg].teams) ? state.favorites[lg].teams : []).forEach((id) => out.push({ lg, id })));
      const m = state.mainTeam;
      out.sort((a, b) => (`${b.lg}:${b.id}` === m) - (`${a.lg}:${a.id}` === m));
      return out;
    },
    main() { const a = HP.favs.all(); return a[0] || null; },
    isMain: (lg, id) => state.mainTeam === `${lg}:${id}`,
    isTeam: (lg, id) => favs(lg).teams.includes(String(id)),
    isPlayer: (lg, id) => favs(lg).players.some((p) => String(p.id) === String(id)),
    toggleTeam(lg, id) {
      if (!Object.prototype.hasOwnProperty.call(HP.leagues, lg) || HP.leagues[lg].special) return;
      const f = favs(lg); id = String(id);
      const adding = !f.teams.includes(id);
      f.teams = adding ? [...f.teams, id] : f.teams.filter((x) => x !== id);
      if (adding && !state.leagues.includes(lg)) state.leagues = Object.keys(HP.leagues).filter((x) => x === lg || state.leagues.includes(x));
      if (adding && !state.mainTeam) state.mainTeam = `${lg}:${id}`;
      if (!adding && state.mainTeam === `${lg}:${id}`) { const a = HP.favs.all(); state.mainTeam = a[0] ? `${a[0].lg}:${a[0].id}` : ''; }
      // A team you stop following can't stay spoiler-free: the switch for it is only listed beside teams you follow.
      const spoilerTeams = adding ? state.spoilerTeams : state.spoilerTeams.filter((k) => k !== `${lg}:${id}`);
      HP.settings.set({ favorites: state.favorites, leagues: state.leagues, mainTeam: state.mainTeam, spoilerTeams });
    },
    togglePlayer(lg, p) {
      if (!Object.prototype.hasOwnProperty.call(HP.leagues, lg) || !HP.followable(HP.leagues[lg])) return;
      const f = favs(lg);
      const adding = !f.players.some((x) => String(x.id) === String(p.id));
      f.players = adding ? [...f.players, { id: String(p.id), name: p.name, teamId: p.teamId, pos: p.pos, jersey: p.jersey, headshot: p.headshot }] : f.players.filter((x) => String(x.id) !== String(p.id));
      if (adding && !state.leagues.includes(lg)) state.leagues = Object.keys(HP.leagues).filter((x) => x === lg || state.leagues.includes(x)); // as following a team does
      HP.settings.set({ favorites: state.favorites, leagues: state.leagues });
    },
    /** A followed player changed teams; true if that is news. It is noticed in the background, perhaps in a tab left open
        for days, so only this player is changed in what is stored: saving everything could undo another tab's changes. */
    movePlayer(lg, id, to) {
      const p = favs(lg).players.find((x) => String(x.id) === String(id));
      if (!p || !to || typeof to.teamId !== 'string' || to.teamId === p.teamId) return false;
      const patch = { teamId: to.teamId.slice(0, 12), jersey: String(to.jersey || '').slice(0, 4) };
      Object.assign(p, patch);
      try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        const theirs = saved.favorites[lg].players.find((x) => String(x.id) === String(id));
        if (theirs) { Object.assign(theirs, patch); localStorage.setItem(KEY, JSON.stringify(saved)); }
      } catch (e) { /* storage blocked or full: it is noticed again next time */ }
      return true;
    },
    setMain(lg, id) {
      if (!Object.prototype.hasOwnProperty.call(HP.leagues, lg) || HP.leagues[lg].special || !HP.favs.isTeam(lg, id)) return; // only a followed team
      HP.settings.set({ mainTeam: `${lg}:${id}` });
    },
    /** Does this game involve a favorite team? Returns the favorite's team id or null. */
    gameFav(lg, g) {
      const t = favs(lg).teams;
      if (t.includes(g.home.id)) return g.home.id;
      if (t.includes(g.away.id)) return g.away.id;
      return null;
    },
  };

  /* ---------- followed sports ---------- */
  /** Sports are followed by name, or by following a team in one. */
  HP.sports = {
    /** Followed because of a team there, so it stays followed while that team is. */
    fromFavs: (lg) => favs(lg).teams.length > 0,
    isFollowed: (lg) => state.sports.includes(lg) || HP.sports.fromFavs(lg),
    all: () => Object.keys(HP.leagues).filter(HP.sports.isFollowed),
    /** Follow or unfollow a sport by name. Following one also turns its tab on. */
    toggle(lg) {
      if (!Object.prototype.hasOwnProperty.call(HP.leagues, lg) || HP.leagues[lg].special) return;
      const adding = !state.sports.includes(lg);
      const sports = adding ? [...state.sports, lg] : state.sports.filter((x) => x !== lg);
      const leagues = adding && !state.leagues.includes(lg) ? Object.keys(HP.leagues).filter((x) => x === lg || state.leagues.includes(x)) : state.leagues;
      HP.settings.set({ sports, leagues });
    },
  };

  /* ---------- season progress ---------- */
  const KNOCKOUT = /play-?off|round of|quarter|semi|final|\bcup\b|\bplace\b|\bseed\b|eliminator/i;
  const span = (kind, list) => (list.length ? { kind, start: Math.min(...list.map((t) => t.start)), end: Math.max(...list.map((t) => t.end)) } : null);
  /** The season to show, from the `seasons` list of ESPN's standings feed (its parts and their dates): { label, name, phases:
      [{ kind: 'regular'|'playoffs', start, end }], next }, times in milliseconds, or null. `days` are the game days ESPN's
      scoreboard calendar lists (soccer only), used where a season's own dates cover the whole year around it. */
  HP.readSeason = (feed, sport, days = [], now = Date.now()) => {
    const ms = (v) => Date.parse(v);
    const seasons = (feed && Array.isArray(feed.seasons) ? feed.seasons : [])
      .filter((s) => s && ms(s.startDate) < ms(s.endDate)).sort((a, b) => ms(a.startDate) - ms(b.startDate));
    const season = seasons.filter((s) => ms(s.startDate) <= now).pop() || seasons[0];
    if (!season) return null;
    const types = (Array.isArray(season.types) ? season.types : [])
      .map((t) => ({ id: String(t && t.id), name: String((t && t.name) || ''), start: ms(t && t.startDate), end: ms(t && t.endDate) }))
      .filter((t) => t.start < t.end && t.start < ms(season.endDate)).sort((a, b) => a.start - b.start); // ESPN has listed playoffs dated after the season itself
    let regular, playoffs, name = '', next = null;
    if (sport === 'soccer') {
      // A year can hold two tournaments (Apertura and Clausura): a league stage after a knockout one starts the next.
      const runs = [];
      types.filter((t) => !/combined|all-?star/i.test(t.name)).forEach((t) => {
        const ko = KNOCKOUT.test(t.name), last = runs[runs.length - 1];
        if (!last || (!ko && last.playoffs.length)) runs.push({ regular: [], playoffs: [] });
        runs[runs.length - 1][ko ? 'playoffs' : 'regular'].push(t);
      });
      const end = (r) => Math.max(...[...r.regular, ...r.playoffs].map((t) => t.end));
      const run = runs.find((r) => end(r) > now) || runs[runs.length - 1];
      if (!run) return null;
      regular = span('regular', run.regular); playoffs = span('playoffs', run.playoffs);
      if (runs.length > 1 && run.regular[0]) name = run.regular[0].name.replace(/^torneo\s+/i, '');
      const played = days.map(ms).filter(Number.isFinite);
      if (regular && played.length) {
        const first = Math.min(...played), last = Math.max(...played) + 86400e3;
        if (first > regular.start && first < regular.end) regular.start = first;
        if (runs.length === 1 && !playoffs && last > regular.start && last < regular.end) regular.end = last;
      }
    } else {
      // ESPN's parts: 1 preseason, 2 regular season, 3 postseason, 4 off season, 5 the NBA's play-in.
      const of = (...ids) => types.filter((t) => ids.includes(t.id));
      regular = span('regular', of('2')); playoffs = span('playoffs', of('3', '5'));
      const off = of('4')[0]; if (off) next = off.end;
    }
    const phases = [regular, playoffs].filter(Boolean);
    return phases.length ? { label: String(season.displayName || season.year || '').slice(0, 60), name: name.slice(0, 40), phases, next } : null;
  };
  /** Formula 1's season runs from its first race to its last. */
  HP.raceSeason = (s) => {
    const at = ((s && s.races) || []).map((r) => Date.parse(r.start)).filter(Number.isFinite);
    return at.length > 1 ? { label: String(s.season || ''), name: '', phases: [{ kind: 'regular', start: Math.min(...at), end: Math.max(...at) + 3 * 3600e3 }], next: null } : null;
  };
  /** Where each month starts along start..end, as fractions: [{ at, month (0-11), label }]. `label` is false where the
      name would not fit (too close to the one before it, or to the end of the bar). */
  HP.monthMarks = (start, end, gap = 0.09) => {
    const out = [], d = new Date(start);
    if (!(end > start)) return out;
    out.push({ at: 0, month: d.getMonth(), label: true });
    for (let m = new Date(d.getFullYear(), d.getMonth() + 1, 1); m.getTime() < end; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
      out.push({ at: (m.getTime() - start) / (end - start), month: m.getMonth(), label: true });
    }
    // A first month only a few days long gives up its name to the next one.
    if (out[1] && out[1].at < gap) out[0].label = false;
    let shown = out[0].label ? 0 : -1;
    out.slice(1).forEach((x) => { x.label = (shown < 0 || x.at - shown >= gap) && x.at <= 1 - gap; if (x.label) shown = x.at; });
    return out;
  };

  /* ---------- Watch tonight: which games are worth turning on ---------- */
  /** How close counts as "close", by sport: points (or goals, runs) between the teams. */
  const CLOSE = { basketball: 5, football: 8, hockey: 1, baseball: 2, soccer: 1, lacrosse: 2 };
  const BIG_GAME = /\b(playoffs?|finals?|semifinals?|quarterfinals?|championship|rivalry|clinch(es|ed)?|elimination|bowl game)\b/i;
  /** Score one game for the Watch tonight list. `c` says what is known about it: `fav` (a followed team is playing),
      `main` (it is the main team), `sport`, `periods` (the last regulation period) and `hide` (spoiler-free mode, where
      the score is never used, so the list can't give anything away). Returns { score, reasons } or null for a game
      that is over, postponed or has nothing going for it. Reasons are plain phrases, in the order they matter. */
  function watchScore(g, c = {}) {
    if (!g || (g.state !== 'in' && g.state !== 'pre')) return null;
    let score = 0; const reasons = [];
    if (c.fav) { score += 100; reasons.push(c.main ? 'Your main team' : 'Your team'); if (c.main) score += 20; }
    const ra = g.away.rank, rh = g.home.rank;
    if (ra && rh) { score += 25 + (ra <= 10 && rh <= 10 ? 15 : 0); reasons.push(ra <= 10 && rh <= 10 ? 'Top 10 matchup' : 'Ranked matchup'); }
    else if (ra || rh) { score += 10; reasons.push('Ranked team'); }
    if (g.note && BIG_GAME.test(g.note)) { score += 20; const n = HP.roundNote(g.note, HP.hidesGame(g)) || 'Big game'; reasons.push(n.length > 48 ? n.slice(0, 47) + '…' : n); }
    if (g.state === 'in') {
      const a = g.away.score ?? 0, h = g.home.score ?? 0;
      // Close only counts once the game is past its early going: the second half, the last two quarters or innings.
      // One goal apart is ordinary in hockey and soccer, so there it takes the last period (or half).
      const from = c.periods > 2 && c.sport !== 'hockey' ? c.periods - 1 : c.periods;
      if (!c.hide && c.periods && g.period >= from) {
        const margin = Math.abs(a - h);
        if (margin <= (CLOSE[c.sport] ?? 1)) {
          score += 40; reasons.push(margin === 0 ? 'Tied' : 'Close game');
          if (g.period >= c.periods) { score += 20; reasons.push('Late'); }
        }
      }
      if (reasons.length) { score += 15; reasons.unshift('Live'); }
    }
    return reasons.length ? { score, reasons } : null;
  }
  /** The best games from a list of { g, ctx }: live and upcoming ones that start within `hours`, highest score first
      (a tie goes to the game that starts first), at most `n`. */
  function watchPicks(items, { now = Date.now(), n = 5, hours = 14 } = {}) {
    return items
      .map(({ g, ctx }) => {
        const ms = new Date(g.date).getTime();
        if (g.state === 'pre' && !g.tbd && (ms < now - 3 * 3600e3 || ms > now + hours * 3600e3)) return null;
        const r = watchScore(g, ctx);
        return r && { g, score: r.score, reasons: r.reasons, ms };
      })
      .filter(Boolean)
      .sort((x, y) => (y.score - x.score) || (x.ms - y.ms))
      .slice(0, Math.max(1, n));
  }
  HP.watchScore = watchScore; HP.watchPicks = watchPicks;

  /* ---------- spoilers for particular teams ---------- */
  /** Whether this team's results are hidden: spoiler-free mode, or spoiler-free for the team. */
  HP.hidesTeam = (lg, id) => !!state.hideScores || state.spoilerTeams.includes(`${lg}:${id}`);
  /** Whether a game's score is hidden (before any "Reveal"): either side being hidden hides it. */
  HP.hidesGame = (g) => HP.hidesTeam(g.league, g.home && g.home.id) || HP.hidesTeam(g.league, g.away && g.away.id);

  /* ---------- league tab order ---------- */
  /** The months (1 to 12) in which each league usually plays, playoffs included. A rough calendar, only used to order tabs. */
  const SEASON_MONTHS = (HP.SEASON_MONTHS = {
    nfl: [9, 10, 11, 12, 1, 2], nba: [10, 11, 12, 1, 2, 3, 4, 5, 6], wnba: [5, 6, 7, 8, 9, 10], mlb: [3, 4, 5, 6, 7, 8, 9, 10], nhl: [10, 11, 12, 1, 2, 3, 4, 5, 6],
    ncaaf: [8, 9, 10, 11, 12, 1], ncaam: [11, 12, 1, 2, 3, 4], ncaaw: [11, 12, 1, 2, 3, 4], ncaamh: [10, 11, 12, 1, 2, 3, 4], ncaawh: [9, 10, 11, 12, 1, 2, 3], pll: [5, 6, 7, 8, 9], nll: [11, 12, 1, 2, 3, 4, 5], ncaaml: [1, 2, 3, 4, 5], ncaawl: [2, 3, 4, 5], mls: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nwsl: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    ligamx: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12], lib: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], arg: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    wc: [6, 7], f1: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    golf: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], tennis: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ufc: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nascar: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  });
  const CLUB_SOCCER = [8, 9, 10, 11, 12, 1, 2, 3, 4, 5]; // the European season, for the leagues not listed above
  HP.inSeason = (id, date = new Date()) => (SEASON_MONTHS[id] || CLUB_SOCCER).includes(date.getMonth() + 1);
  /** The header's league tabs in the visitor's own order (leagues they haven't placed keep the usual order, after those). */
  HP.leagueOrder = () => {
    const at = (id) => { const i = state.tabOrder.indexOf(id); return i < 0 ? state.tabOrder.length : i; };
    return state.leagues.slice().sort((a, b) => at(a) - at(b));
  };
  /** The tabs as shown: that order, with in-season leagues first if asked for. */
  HP.tabLeagues = (date = new Date()) => {
    const list = HP.leagueOrder();
    return state.tabSeason ? list.filter((id) => HP.inSeason(id, date)).concat(list.filter((id) => !HP.inSeason(id, date))) : list;
  };

  /* ---------- theme application ---------- */
  const lightQuery = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  const deviceIsLight = () => !!(lightQuery && lightQuery.matches);
  /** Whether the page is light right now: the chosen mode, or on auto the device's. */
  HP.isLight = () => state.mode === 'light' || (state.mode === 'auto' && deviceIsLight());
  HP.isDark = () => !HP.isLight();
  /** Calls fn when the device switches between light and dark while the mode is auto. */
  HP.onDeviceTheme = (fn) => { if (lightQuery && lightQuery.addEventListener) lightQuery.addEventListener('change', () => { if (state.mode === 'auto') fn(); }); };
  HP.applyTheme = function () {
    const s = state;
    const root = document.documentElement;
    const theme = HP.THEMES.find((t) => t.id === s.theme) || HP.THEMES[0];
    const light = HP.isLight();
    root.dataset.theme = HP.themeCss(theme, light);
    root.dataset.density = s.density;
    root.dataset.radius = s.radius;
    root.dataset.font = s.font;
    root.dataset.bg = s.background;
    root.style.colorScheme = light ? 'light' : 'dark';

    // Reset dynamic overrides
    ['--accent', '--accent-ink', '--bg', '--surface', '--surface2', '--border', '--glow'].forEach((v) => root.style.removeProperty(v));

    // High Contrast keeps its own accent: a custom one could drop below the contrast the theme promises.
    let accent = theme.fixedAccent ? '' : s.accent || '';
    if (theme.team) {
      const fav = HP.favs.main();
      const t = fav && HP.leagues[fav.lg] && HP.leagues[fav.lg].teamById(fav.id);
      if (t && light) {
        const tint = (n) => HP.mix('#ffffff', t.color, n);
        const bg = tint(0.07), surface2 = tint(0.09);
        root.style.setProperty('--bg', bg);
        root.style.setProperty('--surface', '#ffffff');
        root.style.setProperty('--surface2', surface2);
        root.style.setProperty('--border', tint(0.2));
        root.style.setProperty('--glow', tint(0.22));
        if (!accent) {
          const candidates = [t.color, t.color2, HP.mix(t.color, '#000000', 0.35), HP.mix(t.color2, '#000000', 0.5)];
          accent = candidates.find((c) => HP.contrast(c, bg) >= 4.5 && HP.contrast(c, surface2) >= 4.5) || '#141a26';
        }
      } else if (t) {
        const dark = HP.luminance(t.color) < 0.03;
        const bright = HP.luminance(t.color) > 0.35;
        let base = HP.mix(t.color, '#000000', dark ? 0.35 : bright ? 0.88 : 0.72);
        for (let i = 0; i < 6 && HP.contrast('#97a2b8', HP.mix(base, '#ffffff', 0.1)) < 4.6; i++) base = HP.mix(base, '#000000', 0.2);
        const bg = HP.mix(base, '#05070b', dark ? 0.25 : 0.3);
        const surface = HP.mix(base, '#ffffff', 0.05);
        const surface2 = HP.mix(base, '#ffffff', 0.1);
        root.style.setProperty('--bg', bg);
        root.style.setProperty('--surface', surface);
        root.style.setProperty('--surface2', surface2);
        root.style.setProperty('--border', HP.mix(base, '#ffffff', 0.18));
        root.style.setProperty('--glow', HP.mix(t.color, '#ffffff', dark ? 0.12 : 0));
        if (!accent) {
          const candidates = [t.color2, t.color, HP.mix(t.color2, '#ffffff', 0.35), HP.mix(t.color, '#ffffff', 0.5)];
          accent = candidates.find((c) => HP.contrast(c, bg) >= 4.5 && HP.contrast(c, surface2) >= 4.5)
            || candidates.find((c) => HP.contrast(c, bg) >= 3 && HP.contrast(c, surface2) >= 3)
            || '#ffffff';
        }
      }
    }
    if (accent) {
      root.style.setProperty('--accent', accent);
      root.style.setProperty('--accent-ink', HP.contrast('#0b0f17', accent) >= HP.contrast('#ffffff', accent) ? '#0b0f17' : '#ffffff');
    }
    const metaTheme = typeof document !== 'undefined' && document.querySelector('meta[name="theme-color"]');
    if (metaTheme && typeof getComputedStyle === 'function') {
      const bgVal = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (bgVal) metaTheme.setAttribute('content', bgVal);
    }
  };
  /* ---------- calendar export ---------- */
  /** An iCalendar (.ics) file for a list of games ({ id, league, date, away, home, venue, hours }), made here from data
      already on the page; nothing is sent anywhere. Lines are folded at 75 bytes and text is escaped as RFC 5545 asks.
      Games without a usable start time are left out. `hours` is the length of the event (3 if missing). `stamp` is the creation time (a Date; tests pass a fixed one). */
  HP.icsFile = (games, stamp = new Date()) => {
    const esc = (v) => String(v == null ? '' : v).split('').map((c) => (c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127 ? ' ' : c)).join('').replace(/([\\;,])/g, '\\$1').trim();
    const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const fold = (line) => {
      const enc = new TextEncoder(), out = []; let cur = '', n = 0;
      for (const ch of line) {
        const b = enc.encode(ch).length;
        if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0; }
        cur += ch; n += b;
      }
      out.push(cur);
      return out.join('\r\n ');
    };
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HomePlate//Schedule//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:HomePlate schedule'];
    const seen = new Set();
    (Array.isArray(games) ? games : []).forEach((g) => {
      const start = g && g.date ? new Date(g.date) : null;
      const uid = g && `${g.league}-${g.id}@homeplate.page`;
      if (!start || !isFinite(start.getTime()) || !g.away || !g.home || seen.has(uid)) return;
      seen.add(uid);
      const end = new Date(start.getTime() + (g.hours > 0 && g.hours <= 8 ? g.hours : 3) * 3600 * 1000);
      lines.push('BEGIN:VEVENT', `UID:${esc(uid)}`, `DTSTAMP:${utc(stamp)}`, `DTSTART:${utc(start)}`, `DTEND:${utc(end)}`,
        `SUMMARY:${esc(`${g.away.name || g.away.abbr} ${HP.vsAt(g)} ${g.home.name || g.home.abbr}`)}`);
      if (g.venue) lines.push(`LOCATION:${esc(g.venue)}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  };

  /* ---------- playoff math ---------- */
  /** Magic and elimination numbers worked out from one conference's standings already on the page, nothing more.
      rows: { teamId, rec: { w, l, t, gp, pts } } for every team in the conference; `total` is the games in a season; `spots` is
      how many teams make the playoffs from it by record; `kind` is 'wins' or 'points' (hockey: two points a win).
      The teams in the top `spots` places by wins (or points) are "in"; the rest are "out". The number for a team that is in
      counts any mix of its own wins and the best-placed team out losing that ends the chase, so it ignores tiebreakers,
      division winners and the other rivals: a guide, not a guarantee. A team that is out is eliminated when it can no
      longer reach what the last team in has now. Returns Map teamId -> { magic, rival } (0 or less means clinched) or
      { out: true, eliminated }, or null when the numbers are missing or the season is over. */
  HP.playoffMath = (rows, total, kind = 'wins', spots = 0) => {
    if (!Array.isArray(rows) || !(total > 0) || !(spots > 0) || rows.length <= spots) return null;
    const ok = (x) => typeof x === 'number' && Number.isFinite(x);
    if (!rows.every((r) => r && r.rec && ok(kind === 'points' ? r.rec.pts : r.rec.w) && ok(kind === 'points' ? r.rec.gp : r.rec.l))) return null;
    // Football ties count as half a win.
    const val = (r) => (kind === 'points' ? r.rec.pts : r.rec.w + 0.5 * (r.rec.t || 0));
    const max = (r) => (kind === 'points' ? r.rec.pts + 2 * (total - r.rec.gp) : val(r) + total - (r.rec.w + r.rec.l + (r.rec.t || 0)));
    const played = (r) => (kind === 'points' ? r.rec.gp : r.rec.w + r.rec.l + (r.rec.t || 0));
    if (Math.max(...rows.map(played)) < total * 0.1) return null; // too early in the season for the numbers to mean anything
    const ranked = rows.slice().sort((a, b) => val(b) - val(a));
    if (ranked.every((r) => max(r) <= val(r))) return null; // nobody has a game left
    const inn = ranked.slice(0, spots), outs = ranked.slice(spots);
    const threat = outs.reduce((best, r) => (max(r) > max(best) ? r : best), outs[0]);
    const out = new Map();
    inn.forEach((r) => out.set(r.teamId, { magic: max(threat) + 1 - val(r), rival: threat.teamId }));
    outs.forEach((r) => out.set(r.teamId, { out: true, eliminated: max(r) < val(inn[spots - 1]) }));
    return out;
  };
})(window.HP);
