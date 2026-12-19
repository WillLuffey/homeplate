/* HomePlate: league registry + settings store (all data stays in localStorage). */
(function (HP) {
  'use strict';

  /* ---------- league registry ---------- */
  HP.leagues = {};
  HP.registerLeague = (lg) => { HP.leagues[lg.id] = lg; };

  /* ---------- themes ---------- */
  HP.THEMES = [
    { id: 'midnight', name: 'Midnight', dark: true, sw: ['#0d1117', '#58a6ff'] },
    { id: 'rink', name: 'Rink', dark: true, sw: ['#07161f', '#2dd4bf'] },
    { id: 'arena', name: 'Arena', dark: true, sw: ['#14110f', '#ff8a3d'] },
    { id: 'violet', name: 'Violet Night', dark: true, sw: ['#13111c', '#a78bfa'] },
    { id: 'forest', name: 'Forest', dark: true, sw: ['#0e1512', '#4ade80'] },
    { id: 'daylight', name: 'Daylight', dark: false, sw: ['#f4f6fa', '#2563eb'] },
    { id: 'ice', name: 'Ice', dark: false, sw: ['#eaf4fb', '#0ea5e9'] },
    { id: 'paper', name: 'Paper', dark: false, sw: ['#f6f1e7', '#b45309'] },
    { id: 'mono', name: 'Mono', dark: true, sw: ['#000000', '#ffffff'] },
    { id: 'team', name: 'Team Colors', dark: true, sw: ['#0b0f17', '#ce1126'], team: true },
  ];

  /* ---------- settings ---------- */
  const KEY = 'hp:settings:v1';
  const DEFAULTS = {
    theme: 'midnight',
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
    favoritesFirst: true,
    gamesFilter: 'all',         // all | favorites
    daysBack: 3,
    daysAhead: 7,
    view: 'home',               // 'home' or a league id (header tabs)
    leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam'], // tabs shown in the header
    mainTeam: 'nhl:29',         // "league:teamId" that drives Team Colors and Home standings
    standingsGroup: {},         // league id -> chosen standings group name
    autoRefresh: true,
    showLogos: true,
    background: 'glow',         // glow | plain | grid
    favorites: { nhl: { teams: ['29'], players: [] } },
    // Page sections, top to bottom. cols: '1' | '2-1' | '1-2' | '1-1' | '1-1-1'; items: widget ids per column (the first row);
    // more: optional extra rows, each an array of columns like items, which share the section's column layout.
    // Widgets that aren't in any section are hidden.
    layout: [
      { cols: '1-2', items: [['greeting'], ['clock']] },
      { cols: '1', items: [['myteams']] },
      { cols: '2-1', items: [['games'], ['schedule', 'standings', 'leaders']] },
      { cols: '1', items: [['news']] },
    ],
    tabLayouts: {},             // view id -> its own layout; tabs not listed use `layout`
    layoutPresets: [],          // saved layouts: [{ name, layout }]
    widgetPrefs: {},            // small per-widget choices, e.g. { 'rankings.poll:ncaaf': 'AP Top 25' }
    links: [],                  // Quick links widget: [{ name, url }]
    heroStyle: 'cards',         // My Teams: cards | list
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  /** How a new clock looks: a Scoreboard clock, with no card behind it on dark themes. A clock someone
      already had keeps the older look (Stadium on a card), because only new dashboards and newly added clocks get these. */
  HP.NEW_CLOCK = { 'clock.style': 'scoreboard', 'clock.bg': 'auto' };
  const fresh = () => Object.assign(clone(DEFAULTS), { widgetPrefs: clone(HP.NEW_CLOCK) });
  let state = fresh();
  const listeners = [];

  HP.WIDGETS = ['myteams', 'games', 'schedule', 'standings', 'players', 'news', 'greeting', 'clock', 'upcoming', 'countdown', 'rankings', 'leaders', 'links'];
  HP.LAYOUTS = ['1', '2-1', '1-2', '1-1', '1-1-1'];
  HP.MAX_PRESETS = 12;
  HP.MAX_ROWS = 6; // rows in one section

  /** A layout from anywhere (saved settings, an import, a shared code) in a known-good shape:
      at most 20 sections, known column choices, known widget ids, each widget once. */
  HP.cleanLayout = (list) => {
    const seen = new Set();
    const ok = (id) => typeof id === 'string' && HP.WIDGETS.includes(id) && !seen.has(id) && seen.add(id);
    return (Array.isArray(list) ? list : []).filter((x) => x && typeof x === 'object').slice(0, 20).map((x) => {
      const cols = HP.LAYOUTS.includes(x.cols) ? x.cols : '2-1';
      const n = cols.split('-').length;
      const fit = (rawRow) => {
        const raw = Array.isArray(rawRow) ? rawRow : [];
        const row = Array.from({ length: n }, (_, i) => (Array.isArray(raw[i]) ? raw[i] : []).filter(ok));
        raw.slice(n).forEach((c) => { if (Array.isArray(c)) c.filter(ok).forEach((id) => row[n - 1].push(id)); });
        return row;
      };
      const items = fit(x.items);
      // `more` holds the section's extra rows. Each row has the section's columns. A one-column section has no use for rows.
      const more = (Array.isArray(x.more) ? x.more : []).slice(0, HP.MAX_ROWS - 1).map(fit);
      if (n === 1) { more.forEach((r) => items[0].push(...r[0])); return { cols, items }; }
      return more.length ? { cols, items, more } : { cols, items };
    });
  };

  /* ---------- greeting ---------- */
  const hashStr = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  /** The same seed and key always pick the same line, so a refresh doesn't reshuffle the greeting. */
  const pick = (seed, key, list) => list[hashStr(`${seed}|${key}`) % list.length];
  /** A day label from fmtDayLabel as it reads in a sentence. A game that started yesterday and runs past midnight is still today's game. */
  HP.greetingDay = (label) => (/^(Today|Yesterday)$/.test(label) ? 'today' : label === 'Tomorrow' ? 'tomorrow' : `on ${label}`);
  HP.greetingHead = (hour, name, seed = '') => {
    const who = name ? `, ${name}` : '';
    if (hour < 5) return pick(seed, 'night', ['Up late', 'Late night', 'Night owl']) + who;
    return `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}${who}`;
  };
  /**
   * One short line about the main team. c: { team, opp, home, state ('in'|'pre'|'post'), day ('today',
   * 'tomorrow' or 'on Sat'), time, mine, theirs (scores), won (result of a finished game), when ('last night'),
   * streak: { won, n }, note, hour, gameKey }. Plain text, no emoji. Returns '' when there is nothing to say.
   */
  HP.greetingLine = (c, seed = '') => {
    const T = c.team, O = c.opp, at = c.home ? 'vs' : 'at';
    const k = (x) => `${c.gameKey || T}|${x}`;
    const big = /playoff|final|championship|semifinal|cup|bowl|rivalry|classic|elimination|game \d/i.test(c.note || '');
    const run = c.streak && c.streak.n >= 3 ? c.streak : null;
    const tail = run ? (run.won ? ` The ${T} have won ${run.n} in a row.` : ` The ${T} have dropped ${run.n} straight.`) : '';
    const scored = Number.isFinite(c.mine) && Number.isFinite(c.theirs);
    if (c.state === 'in') {
      if (!scored) return pick(seed, k('live'), [`The ${T} are playing right now.`, `The ${T} game is underway.`, `The ${T} are in action right now.`]);
      if (c.mine > c.theirs) return pick(seed, k('lead'), [`The ${T} lead ${O} ${c.mine}-${c.theirs}.`, `The ${T} are ahead of ${O}, ${c.mine}-${c.theirs}.`, `Live: ${T} up ${c.mine}-${c.theirs}.`]);
      if (c.mine < c.theirs) return pick(seed, k('trail'), [`The ${T} trail ${O} ${c.theirs}-${c.mine}.`, `The ${T} are chasing ${O}, ${c.theirs}-${c.mine}.`, `Live: ${T} down ${c.theirs}-${c.mine}.`]);
      return pick(seed, k('tied'), [`The ${T} and ${O} are tied ${c.mine}-${c.theirs}.`, `All square, ${c.mine}-${c.theirs}, ${T} and ${O}.`]);
    }
    if (c.state === 'pre') {
      if (c.day === 'today') {
        const opts = big ? [`Big one today: ${T} ${at} ${O} at ${c.time}.`, `${T} ${at} ${O} at ${c.time}, with plenty on the line.`]
          : c.hour >= 17 ? [`Game night: ${T} ${at} ${O} at ${c.time}.`, `Almost game time: ${T} ${at} ${O} at ${c.time}.`, `The ${T} play ${at} ${O} tonight at ${c.time}.`]
            : [`Game day: the ${T} play ${at} ${O} at ${c.time}.`, `${T} ${at} ${O} today at ${c.time}.`, `Today's plan: ${T} ${at} ${O}, ${c.time}.`, `The ${T} play ${at} ${O} at ${c.time}.`];
        return pick(seed, k('today'), opts) + tail;
      }
      if (c.day === 'tomorrow') return pick(seed, k('tmrw'), [`Next up tomorrow: ${T} ${at} ${O} at ${c.time}.`, `The ${T} play tomorrow ${at} ${O} at ${c.time}.`, `Tomorrow at ${c.time}: ${T} ${at} ${O}.`]) + tail;
      return pick(seed, k('later'), [`Next up: ${T} ${at} ${O} ${c.day} at ${c.time}.`, `No game until ${c.day.replace(/^on /, '')}: ${T} ${at} ${O} at ${c.time}.`, `Mark ${c.day.replace(/^on /, '')}: ${T} ${at} ${O} at ${c.time}.`]) + tail;
    }
    if (c.state === 'post' && typeof c.won === 'boolean') {
      const sc = scored ? `, ${Math.max(c.mine, c.theirs)}-${Math.min(c.mine, c.theirs)}` : '';
      const w = c.when || 'recently';
      return pick(seed, k(c.won ? 'won' : 'lost'), c.won
        ? [`The ${T} beat ${O} ${w}${sc}.`, `The ${T} got the win ${w}${sc}.`, `A win for the ${T} ${w}${sc}.`]
        : [`The ${T} fell to ${O} ${w}${sc}.`, `The ${T} came up short ${w}${sc}.`, `A tough one for the ${T} ${w}${sc}.`]) + tail;
    }
    return '';
  };

  /** Share codes: "HP1." + base64url of { n: name, l: layout }. Nothing leaves the browser. */
  const b64 = (str) => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = (str) => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
  HP.layoutCode = (name, layout) => `HP1.${b64(JSON.stringify({ n: String(name || '').slice(0, 40), l: HP.cleanLayout(layout) }))}`;
  /** { name, layout } from a share code, or null if it isn't one. */
  HP.readLayoutCode = (code) => {
    const m = /^HP1\.([A-Za-z0-9_-]{4,8000})$/.exec(String(code || '').replace(/\s+/g, ''));
    if (!m) return null;
    try {
      const o = JSON.parse(unb64(m[1]));
      if (!o || typeof o !== 'object' || !Array.isArray(o.l)) return null;
      const layout = HP.cleanLayout(o.l);
      if (!layout.some((x) => [x.items, ...(x.more || [])].some((row) => row.some((c) => c.length)))) return null;
      return { name: (typeof o.n === 'string' ? o.n.trim() : '').slice(0, 40), layout };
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
    if (version !== 2) { const mt = ws.find((w) => w.id === 'myteams'); if (mt.place === 'main') mt.place = 'full'; } // layout v2 moved My Teams to full width
    const on = ws.filter((w) => w.on);
    const out = on.filter((w) => w.place === 'full').map((w) => ({ cols: '1', items: [[w.id]] }));
    const main = on.filter((w) => w.place === 'main').map((w) => w.id);
    const side = on.filter((w) => w.place === 'side').map((w) => w.id);
    if (main.length || side.length) out.push({ cols: '2-1', items: [main, side] });
    return out;
  }

  function merge(base, saved) {
    const out = Object.assign(clone(base), saved || {});
    // Layout: older versions saved a flat widget list; turn it into sections once.
    if (!(saved && Array.isArray(saved.layout))) out.layout = saved && Array.isArray(saved.widgets) ? fromWidgets(saved.widgets, saved.layoutVersion) : clone(base.layout);
    delete out.widgets; delete out.layoutVersion;
    // Older saves showed the greeting above the page. It is a widget now: keep it on top of every layout that
    // had it (unless it was switched off), then remember that this has been done so removing it sticks.
    if (!(saved && saved.greetingWidget === true)) {
      if (!saved || saved.showGreeting !== false) {
        const add = (L) => (Array.isArray(L) && !JSON.stringify(L).includes('"greeting"') ? [{ cols: '1', items: [['greeting']] }, ...L] : L);
        out.layout = add(out.layout);
        if (out.tabLayouts && typeof out.tabLayouts === 'object' && !Array.isArray(out.tabLayouts)) Object.keys(out.tabLayouts).forEach((k) => { out.tabLayouts[k] = add(out.tabLayouts[k]); });
      }
      out.greetingWidget = true;
    }
    delete out.showGreeting;
    out.favorites = Object.assign(clone(base.favorites), (saved && saved.favorites) || {});
    return out;
  }

  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = merge(DEFAULTS, JSON.parse(raw));
  } catch (e) { /* corrupted settings: use defaults */ }

  HP.settings = {
    get: () => state,
    set(patch) {
      Object.assign(state, patch);
      HP.settings.save();
      listeners.forEach((fn) => fn(patch));
    },
    /** Settings come first: if storage is full, saved feed data makes room for them. */
    save() {
      const write = () => localStorage.setItem(KEY, JSON.stringify(state));
      try { write(); return; } catch (e) { /* storage full or blocked */ }
      try { HP.cache.dropOptional(); write(); return; } catch (e) { /* still full */ }
      try { HP.cache.clear(); write(); } catch (e) { /* blocked */ }
    },
    onChange: (fn) => listeners.push(fn),
    /** A fresh copy of the default widget layout. */
    defaultLayout: () => clone(DEFAULTS.layout),
    reset() { state = fresh(); HP.settings.save(); listeners.forEach((fn) => fn({ reset: true })); },
    /** Coerce every value to a known-good shape. Runs at boot (after leagues
        register) and after an import, so a bad file can't break the page. */
    sanitize() {
      const s = state, d = DEFAULTS;
      const oneOf = (k, list) => { if (!list.includes(s[k])) s[k] = d[k]; };
      const bool = (k) => { if (typeof s[k] !== 'boolean') s[k] = d[k]; };
      oneOf('theme', HP.THEMES.map((t) => t.id));
      oneOf('density', ['comfortable', 'compact']);
      oneOf('radius', ['sharp', 'round', 'pill']);
      oneOf('font', ['system', 'rounded', 'serif', 'mono']);
      oneOf('timeFormat', ['12', '24']);
      oneOf('gamesFilter', ['all', 'top25', 'favorites']);
      oneOf('background', ['glow', 'plain', 'grid']);
      oneOf('daysBack', [0, 1, 2, 3, 5, 7]);
      oneOf('daysAhead', [1, 3, 5, 7, 10, 14]);
      const known = Object.keys(HP.leagues);
      s.leagues = Array.isArray(s.leagues) ? known.filter((id) => s.leagues.includes(id)) : d.leagues.slice();
      if (s.view !== 'home' && !s.leagues.includes(s.view)) s.view = 'home';
      const sg = {};
      if (s.standingsGroup && typeof s.standingsGroup === 'object') known.forEach((id) => { if (typeof s.standingsGroup[id] === 'string') sg[id] = s.standingsGroup[id].slice(0, 80); });
      s.standingsGroup = sg;
      delete s.league; delete s.standingsView; // older versions
      ['showClock', 'greetingWidget', 'hideScores', 'liveTitle', 'favoritesFirst', 'autoRefresh', 'showLogos'].forEach(bool);
      if (typeof s.accent !== 'string' || (s.accent && !/^#[0-9a-f]{6}$/i.test(s.accent))) s.accent = '';
      s.userName = typeof s.userName === 'string' ? s.userName.slice(0, 30) : '';
      s.layout = HP.cleanLayout(Array.isArray(s.layout) ? s.layout : clone(d.layout));
      const tl = {};
      if (s.tabLayouts && typeof s.tabLayouts === 'object' && !Array.isArray(s.tabLayouts)) ['home', ...known].forEach((v) => { if (Array.isArray(s.tabLayouts[v])) tl[v] = HP.cleanLayout(s.tabLayouts[v]); });
      s.tabLayouts = tl;
      s.layoutPresets = (Array.isArray(s.layoutPresets) ? s.layoutPresets : [])
        .filter((p) => p && typeof p === 'object' && typeof p.name === 'string' && p.name.trim() && Array.isArray(p.layout))
        .slice(0, HP.MAX_PRESETS)
        .map((p) => ({ name: p.name.trim().slice(0, 40), layout: HP.cleanLayout(p.layout) }));
      const wp = {};
      if (s.widgetPrefs && typeof s.widgetPrefs === 'object' && !Array.isArray(s.widgetPrefs)) Object.keys(s.widgetPrefs).slice(0, 60).forEach((k) => { if (typeof s.widgetPrefs[k] === 'string') wp[k.slice(0, 60)] = s.widgetPrefs[k].slice(0, 80); });
      Object.keys(wp).forEach((k) => { // placement choices: anything else falls back to the widget's own default
        if (/\.align$/.test(k) && !['auto', 'left', 'center', 'right'].includes(wp[k])) delete wp[k];
        if (/\.valign$/.test(k) && !['top', 'bottom'].includes(wp[k])) delete wp[k];
        if (/\.(float|fwidth)$/.test(k)) delete wp[k]; // floats are gone: widgets always fill the width of their column
      });
      s.widgetPrefs = wp;
      oneOf('heroStyle', ['cards', 'list']);
      s.links = (Array.isArray(s.links) ? s.links : [])
        .filter((l) => l && typeof l === 'object' && typeof l.url === 'string' && HP.linkUrl(l.url))
        .slice(0, 24)
        .map((l) => ({ name: (typeof l.name === 'string' && l.name.trim() ? l.name.trim() : HP.linkUrl(l.url).replace(/^https?:\/\/(www\.)?/, '').split('/')[0]).slice(0, 40), url: HP.linkUrl(l.url) }));
      const favs = (s.favorites && typeof s.favorites === 'object' && !Array.isArray(s.favorites)) ? s.favorites : {};
      const clean = {};
      Object.keys(HP.leagues).forEach((id) => {
        const L = HP.leagues[id];
        const f = favs[id] && typeof favs[id] === 'object' ? favs[id] : {};
        const teams = Array.isArray(f.teams) ? f.teams.map(String).filter((t, i, a) => L.teamById(t) && a.indexOf(t) === i) : [];
        const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
        const players = (Array.isArray(f.players) ? f.players : [])
          .filter((p) => p && typeof p === 'object' && /^\d+$/.test(String(p.id)))
          .map((p) => ({ id: String(p.id), name: str(p.name) || 'Player', teamId: str(p.teamId, 12), pos: str(p.pos, 4), jersey: str(p.jersey, 4), headshot: HP.safeUrl(p.headshot) }));
        clean[id] = { teams, players };
      });
      s.favorites = clean;
      const all = HP.favs.all();
      if (!all.some((f) => `${f.lg}:${f.id}` === s.mainTeam)) s.mainTeam = all[0] ? `${all[0].lg}:${all[0].id}` : '';
      HP.settings.save();
    },
    export: () => JSON.stringify(state, null, 2),
    import(text) {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') throw new Error('Not a settings file');
      state = merge(DEFAULTS, parsed);
      HP.settings.save();
      listeners.forEach((fn) => fn({ imported: true }));
    },
  };

  /* ---------- favorites ---------- */
  const favs = (lg) => {
    const f = state.favorites;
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
    isTeam: (lg, id) => favs(lg).teams.includes(String(id)),
    isPlayer: (lg, id) => favs(lg).players.some((p) => String(p.id) === String(id)),
    toggleTeam(lg, id) {
      const f = favs(lg); id = String(id);
      const adding = !f.teams.includes(id);
      f.teams = adding ? [...f.teams, id] : f.teams.filter((x) => x !== id);
      if (adding && !state.leagues.includes(lg)) state.leagues = Object.keys(HP.leagues).filter((x) => x === lg || state.leagues.includes(x));
      if (adding && !state.mainTeam) state.mainTeam = `${lg}:${id}`;
      if (!adding && state.mainTeam === `${lg}:${id}`) { const a = HP.favs.all(); state.mainTeam = a[0] ? `${a[0].lg}:${a[0].id}` : ''; }
      HP.settings.set({ favorites: state.favorites, leagues: state.leagues, mainTeam: state.mainTeam });
    },
    togglePlayer(lg, p) {
      const f = favs(lg);
      if (f.players.some((x) => String(x.id) === String(p.id))) f.players = f.players.filter((x) => String(x.id) !== String(p.id));
      else f.players = [...f.players, { id: String(p.id), name: p.name, teamId: p.teamId, pos: p.pos, jersey: p.jersey, headshot: p.headshot }];
      HP.settings.set({ favorites: state.favorites });
    },
    setMain(lg, id) { HP.settings.set({ mainTeam: `${lg}:${id}` }); },
    /** Does this game involve a favorite team? Returns the favorite's team id or null. */
    gameFav(lg, g) {
      const t = favs(lg).teams;
      if (t.includes(g.home.id)) return g.home.id;
      if (t.includes(g.away.id)) return g.away.id;
      return null;
    },
  };

  /* ---------- theme application ---------- */
  HP.applyTheme = function () {
    const s = state;
    const root = document.documentElement;
    root.dataset.theme = s.theme;
    root.dataset.density = s.density;
    root.dataset.radius = s.radius;
    root.dataset.font = s.font;
    root.dataset.bg = s.background;
    const theme = HP.THEMES.find((t) => t.id === s.theme) || HP.THEMES[0];
    root.style.colorScheme = theme.dark ? 'dark' : 'light';

    // Reset dynamic overrides
    ['--accent', '--accent-ink', '--bg', '--surface', '--surface2', '--border', '--glow'].forEach((v) => root.style.removeProperty(v));

    let accent = s.accent || '';
    if (theme.team) {
      const fav = HP.favs.main();
      const t = fav && HP.leagues[fav.lg] && HP.leagues[fav.lg].teamById(fav.id);
      if (t) {
        const dark = HP.luminance(t.color) < 0.03;
        const base = HP.mix(t.color, '#000000', dark ? 0.35 : 0.72);
        const bg = HP.mix(base, '#05070b', dark ? 0.25 : 0.3);
        root.style.setProperty('--bg', bg);
        root.style.setProperty('--surface', HP.mix(base, '#ffffff', 0.05));
        root.style.setProperty('--surface2', HP.mix(base, '#ffffff', 0.1));
        root.style.setProperty('--border', HP.mix(base, '#ffffff', 0.18));
        root.style.setProperty('--glow', HP.mix(t.color, '#ffffff', dark ? 0.12 : 0));
        if (!accent) {
          accent = [t.color2, t.color, HP.mix(t.color2, '#ffffff', 0.25), HP.mix(t.color, '#ffffff', 0.45)]
            .find((c) => HP.contrast(c, bg) >= 3 && HP.contrast(c, '#ffffff') > 1.3) || '#ffffff';
        }
      }
    }
    if (accent) {
      root.style.setProperty('--accent', accent);
      root.style.setProperty('--accent-ink', HP.luminance(accent) > 0.4 ? '#0b0f17' : '#ffffff');
    }
  };
})(window.HP);
