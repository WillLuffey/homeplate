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
    showGreeting: true,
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
    widgets: [
      // place: 'full' (spans the page, above the columns) | 'main' | 'side'
      { id: 'myteams', on: true, place: 'full' },
      { id: 'games', on: true, place: 'main' },
      { id: 'schedule', on: true, place: 'side' },
      { id: 'standings', on: true, place: 'side' },
      { id: 'players', on: true, place: 'side' },
      { id: 'news', on: true, place: 'side' },
    ],
    heroStyle: 'cards',         // My Teams: cards | list
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  let state = clone(DEFAULTS);
  const listeners = [];

  function merge(base, saved) {
    const out = Object.assign(clone(base), saved || {});
    // widgets: keep saved order, add any new widgets, drop unknown ones
    const known = base.widgets.map((w) => w.id);
    const seen = new Set();
    out.widgets = (saved && Array.isArray(saved.widgets) ? saved.widgets : []).filter((w) => known.includes(w.id) && !seen.has(w.id) && seen.add(w.id));
    base.widgets.forEach((w) => { if (!seen.has(w.id)) out.widgets.push(clone(w)); });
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
    save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ } },
    onChange: (fn) => listeners.push(fn),
    reset() { state = clone(DEFAULTS); HP.settings.save(); listeners.forEach((fn) => fn({ reset: true })); },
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
      ['showClock', 'showGreeting', 'hideScores', 'favoritesFirst', 'autoRefresh', 'showLogos'].forEach(bool);
      if (typeof s.accent !== 'string' || (s.accent && !/^#[0-9a-f]{6}$/i.test(s.accent))) s.accent = '';
      s.userName = typeof s.userName === 'string' ? s.userName.slice(0, 30) : '';
      const defPlace = Object.fromEntries(d.widgets.map((w) => [w.id, w.place]));
      s.widgets = s.widgets.map((w) => ({ id: w.id, on: w.on !== false, place: ['full', 'main', 'side'].includes(w.place) ? w.place : defPlace[w.id] }));
      oneOf('heroStyle', ['cards', 'list']);
      // Layout v2: My Teams moved to full width at the top by default. Move it once for older saved layouts.
      if (s.layoutVersion !== 2) {
        const mt = s.widgets.find((w) => w.id === 'myteams');
        if (mt && mt.place === 'main') mt.place = 'full';
        s.layoutVersion = 2;
      }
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
