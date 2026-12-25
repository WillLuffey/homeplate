/* HomePlate: the optional Formula 1 tab's data, from ESPN's racing feeds, the same hosts the rest of the site uses.

   Nothing here runs unless the visitor opens the Formula 1 tab (or the Season progress widget shows Formula 1); the requests carry no personal data (they ask for a
   season's calendar with its results, and the championship standings). Every answer is reduced to plain strings and numbers.

   Season: { season, races: [{ id, round, name, circuit, place, start: ISO | '', sessions: [{ name, start }] }],
             last: { id, season, round, name, circuit, date, results: [{ id, pos, code, name, grid }] } | null }
   Standings: { season, drivers: [{ id, pos, code, name, points, gp: { raceId: points that weekend } }], teams: [{ pos, name, points }] }

   ESPN does not say which team a driver races for, or how far behind each car finished. `grid` is the qualifying
   order, which grid penalties can change. */
(function (HP) {
  'use strict';

  const SITE = 'https://site.api.espn.com/apis';
  const MIN = 60 * 1000;
  const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
  const int = (v) => { const n = parseInt(v, 10); return isFinite(n) ? n : 0; };
  const num = (v) => Number(v) || 0;
  const list = (v) => (Array.isArray(v) ? v : []);
  const iso = (v) => { const d = new Date(str(v)); return isFinite(d.getTime()) ? d.toISOString() : ''; };
  const SESSIONS = { FP1: 'Practice 1', FP2: 'Practice 2', FP3: 'Practice 3', SS: 'Sprint qualifying', SR: 'Sprint', Qual: 'Qualifying' };
  const kind = (c) => str(c && c.type && c.type.abbreviation, 8);
  /** A session's finishing order: [{ id, pos, code, name }]. */
  const order = (c) => list(c && c.competitors).map((x) => {
    const a = (x && x.athlete) || {}, name = str(a.displayName || a.fullName, 60);
    const base = name.replace(/\s+(jr\.?|sr\.?|ii|iii|iv)$/i, '');
    return { id: str(x && x.id, 20), pos: int(x && x.order), code: base.split(' ').pop().slice(0, 3).toUpperCase(), name };
  }).filter((x) => x.pos && x.name).sort((a, b) => a.pos - b.pos);

  /** The season's calendar, and the result of the latest race that has finished. Called-off races are left out. */
  function normalizeSeason(j) {
    const events = list(j && j.events).filter((e) => e && !/CANCEL/.test(str(e.status && e.status.type && e.status.type.name)))
      .sort((a, b) => (Date.parse(a.date) || Infinity) - (Date.parse(b.date) || Infinity));
    const season = int(j && j.leagues && j.leagues[0] && j.leagues[0].season && j.leagues[0].season.year) || int(events[0] && events[0].season && events[0].season.year);
    let last = null;
    const races = events.map((e, i) => {
      const comps = list(e.competitions), race = comps.find((c) => kind(c) === 'Race'), c = e.circuit || {}, at = c.address || {};
      const sessions = comps.filter((x) => SESSIONS[kind(x)]).map((x) => ({ name: SESSIONS[kind(x)], start: iso(x.date) })).filter((x) => x.start);
      sessions.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
      const out = { id: str(e.id, 20), round: i + 1, name: str(e.name), circuit: str(c.fullName), place: [str(at.city, 40), str(at.country, 40)].filter(Boolean).join(', '), start: iso((race && race.date) || e.endDate), sessions };
      if (race && race.status && race.status.type && race.status.type.state === 'post') {
        const grid = new Map(order(comps.find((x) => kind(x) === 'Qual')).map((x) => [x.id, x.pos]));
        const results = order(race).map((x) => Object.assign(x, { grid: grid.get(x.id) || 0 }));
        if (results.length) last = { id: out.id, season, round: out.round, name: out.name, circuit: out.circuit, date: out.start, results };
      }
      return out;
    }).filter((r) => r.id && r.name);
    return { season, races, last };
  }
  /** Both championships, with what each driver scored at each race weekend (sprint included). */
  function normalizeStandings(j) {
    const tables = list(j && j.children).map((c) => list(c && c.standings && c.standings.entries));
    const stat = (e, names) => list(e && e.stats).find((s) => s && names.includes(s.name));
    const value = (e, names) => num((stat(e, names) || {}).value);
    const drivers = list(tables.find((t) => t[0] && t[0].athlete)).map((e) => {
      const a = e.athlete || {}, gp = {};
      list(e.stats).forEach((s) => { if (s && s.played === true && /^\d+$/.test(str(s.id))) gp[s.id] = num(s.value); });
      return { id: str(a.id, 20), pos: value(e, ['rank']), code: str(a.abbreviation, 4), name: str(a.displayName || a.name, 60), points: value(e, ['championshipPts', 'points']), gp };
    }).filter((x) => x.pos && x.name).sort((a, b) => a.pos - b.pos);
    const teams = list(tables.find((t) => t[0] && t[0].team)).map((e) => ({ pos: value(e, ['rank']), name: str(e.team && (e.team.displayName || e.team.name), 40), points: value(e, ['points', 'championshipPts']) }))
      .filter((x) => x.pos && x.name).sort((a, b) => a.pos - b.pos);
    return { season: int(j && j.seasons && j.seasons[0] && j.seasons[0].year), drivers, teams };
  }
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /** Running points after each race weekend: { rounds: [{ round, name }], drivers: [{ id, code, name, total, cum }] }. */
  function buildPointsRace(season, standings) {
    const rounds = season.races.filter((r) => standings.drivers.some((d) => has(d.gp, r.id)));
    const drivers = standings.drivers.map((d) => { let sum = 0; const cum = rounds.map((r) => (sum += has(d.gp, r.id) ? d.gp[r.id] : 0)); return { id: d.id, pos: d.pos, code: d.code, name: d.name, total: sum, cum }; });
    drivers.sort((a, b) => b.total - a.total || a.pos - b.pos);
    return { rounds: rounds.map((r) => ({ round: r.round, name: r.name })), drivers };
  }

  /** Constructor colors for the bars (decorative: names and points are always written out). Matched on a lowercase name; anything else gets the theme accent. */
  const TEAM_COLORS = [['mercedes', '#27c7a8'], ['ferrari', '#e80020'], ['red bull', '#3671c6'], ['mclaren', '#ff8000'], ['aston', '#229971'], ['alpine', '#ff87bc'], ['williams', '#64c4ff'], ['racing bulls', '#6692ff'], ['rb f1', '#6692ff'], ['haas', '#9ca3af'], ['audi', '#c0392b'], ['sauber', '#52e252'], ['cadillac', '#b8a24a']];
  const teamColor = (name) => { const n = String(name || '').toLowerCase(); const hit = TEAM_COLORS.find(([k]) => n.includes(k)); return hit ? hit[1] : ''; };

  /** The Formula 1 tab. It sits in the league registry (js/leagues/espn.js adds it after core.js is loaded) so it shares the top bar,
      the address (/f1) and the Customize toggle, but it has no teams, games or players: `special` tells the rest of the app to skip it. */
  const TAB = { id: 'f1', name: 'Formula 1', short: 'F1', sport: 'racing', special: true, teams: [], teamById: () => null, playerById: () => null };

  const liveTtl = () => {
    const s = HP.cache.stale('f1:espn:season');
    const now = Date.now();
    return s && list(s.races).some((r) => r.start && Math.abs(Date.parse(r.start) - now) <= 4 * 3600 * 1000) ? 5 * MIN : 30 * MIN;
  };
  const get = (key, url, norm, run) => HP.cache.wrap(`f1:espn:${key}`, liveTtl(), async () => norm(await HP.fetchJSON(url)), true, run);
  const season = (run) => get('season', `${SITE}/site/v2/sports/racing/f1/scoreboard?dates=${new Date().getUTCFullYear()}`, normalizeSeason, run);
  const standings = (run) => get('standings', `${SITE}/v2/sports/racing/f1/standings`, normalizeStandings, run);
  HP.f1 = {
    season,
    drivers: async (run) => (await standings(run)).drivers,
    teams: async (run) => (await standings(run)).teams,
    /** The latest finished race, with what each driver scored that weekend (null where the standings don't say). */
    async last(run) {
      const [s, table] = await Promise.all([season(run), standings(run).catch(() => null)]);
      if (!s.last) return null;
      const drivers = (table && table.drivers) || [], counted = drivers.some((d) => has(d.gp, s.last.id)); // the standings can lag the result
      const scored = new Map(counted ? drivers.filter((d) => has(d.gp, s.last.id)).map((d) => [d.id, d.gp[s.last.id]]) : []);
      return Object.assign({}, s.last, { results: s.last.results.map((r) => Object.assign({}, r, { points: scored.has(r.id) ? scored.get(r.id) : null })) });
    },
    pointsRace: async (run) => buildPointsRace(...await Promise.all([season(run), standings(run)])),
    /** The first race that has not finished (a race is over about three hours after it starts), or null. */
    nextRace(season, now = Date.now()) {
      return (season && season.races || []).find((r) => r.start && Date.parse(r.start) + 3 * 3600 * 1000 > now) || null;
    },
    tab: TAB, teamColor,
    normalizeSeason, normalizeStandings, buildPointsRace,
  };
})(window.HP);
