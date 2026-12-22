/* HomePlate: the optional Formula 1 tab's data, from the Jolpica F1 API (https://api.jolpi.ca/ergast/f1/), the
   community-run successor to the Ergast API: free, no key, no sign-in, CORS-enabled.

   Nothing here runs unless the visitor opens the Formula 1 tab; the requests carry no personal data (they ask
   for the current season's calendar, standings and last race). Every answer is reduced to plain strings and numbers.

   Season: { season, races: [{ round, name, circuit, place, start: ISO | '', sessions: [{ name, start }] }] }
   Drivers: [{ pos, code, name, team, points, wins }]   Teams: [{ pos, name, points, wins }]
   Last race: { season, round, name, circuit, date, results: [{ pos, code, name, team, time, points, grid }] } | null */
(function (HP) {
  'use strict';

  const API = 'https://api.jolpi.ca/ergast/f1/current';
  const MIN = 60 * 1000;
  const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
  const int = (v) => { const n = parseInt(v, 10); return isFinite(n) ? n : 0; };
  const list = (v) => (Array.isArray(v) ? v : []);
  /** An ISO time from Ergast's separate date ("2026-03-08") and time ("04:00:00Z"); '' when there is no date. */
  function when(date, time) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str(date))) return '';
    const t = /^\d{2}:\d{2}:\d{2}Z$/.test(str(time)) ? str(time) : '00:00:00Z';
    const d = new Date(`${date}T${t}`);
    return isFinite(d.getTime()) ? d.toISOString() : '';
  }
  const SESSIONS = [['FirstPractice', 'Practice 1'], ['SecondPractice', 'Practice 2'], ['ThirdPractice', 'Practice 3'], ['SprintQualifying', 'Sprint qualifying'], ['SprintShootout', 'Sprint qualifying'], ['Sprint', 'Sprint'], ['Qualifying', 'Qualifying']];

  /* Jolpica allows four requests a second. The Formula 1 page needs about ten, so they start a little apart, and one that
     fails (a "too many requests" answer can't even be read across sites) is tried once more. */
  const GAP = 300;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let turn = Promise.resolve();
  const inTurn = () => { const mine = turn; turn = mine.then(() => wait(GAP)); return mine; };
  async function fetchPaced(url) {
    await inTurn();
    try { return await HP.fetchJSON(url); } catch (e) {
      // a connection that hung has had its wait already, and asking again won't fix a bad request
      if (e.name === 'AbortError' || /^HTTP 4(?!29)/.test(e.message)) throw e;
      await wait(1200); await inTurn(); return HP.fetchJSON(url);
    }
  }

  /** The season's calendar. */
  function normalizeSeason(j) {
    const t = j && j.MRData && j.MRData.RaceTable;
    const races = list(t && t.Races).map((r) => {
      const c = (r && r.Circuit) || {}, loc = c.Location || {};
      const sessions = SESSIONS.map(([k, name]) => (r[k] ? { name, start: when(r[k].date, r[k].time) } : null)).filter((x) => x && x.start);
      sessions.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
      return { round: int(r.round), name: str(r.raceName), circuit: str(c.circuitName), place: [str(loc.locality, 40), str(loc.country, 40)].filter(Boolean).join(', '), start: when(r.date, r.time), sessions };
    }).filter((r) => r.round && r.name);
    return { season: int(t && t.season), races };
  }
  function normalizeDrivers(j) {
    const l = list(j && j.MRData && j.MRData.StandingsTable && j.MRData.StandingsTable.StandingsLists)[0];
    return list(l && l.DriverStandings).map((s) => {
      const d = s.Driver || {}, c = list(s.Constructors);
      return { pos: int(s.position), code: str(d.code, 4), name: [str(d.givenName, 30), str(d.familyName, 30)].filter(Boolean).join(' '), team: str(c[c.length - 1] && c[c.length - 1].name, 40), points: Number(s.points) || 0, wins: int(s.wins) };
    }).filter((x) => x.pos && x.name);
  }
  function normalizeTeams(j) {
    const l = list(j && j.MRData && j.MRData.StandingsTable && j.MRData.StandingsTable.StandingsLists)[0];
    return list(l && l.ConstructorStandings).map((s) => ({ pos: int(s.position), name: str(s.Constructor && s.Constructor.name, 40), points: Number(s.points) || 0, wins: int(s.wins) })).filter((x) => x.pos && x.name);
  }
  function normalizeLast(j) {
    const t = j && j.MRData && j.MRData.RaceTable, r = list(t && t.Races)[0];
    if (!r) return null;
    return {
      season: int(r.season), round: int(r.round), name: str(r.raceName), circuit: str(r.Circuit && r.Circuit.circuitName), date: when(r.date, r.time),
      results: list(r.Results).map((x) => {
        const d = x.Driver || {};
        return { pos: int(x.position), code: str(d.code, 4), name: [str(d.givenName, 30), str(d.familyName, 30)].filter(Boolean).join(' '), team: str(x.Constructor && x.Constructor.name, 40), time: str((x.Time && x.Time.time) || x.status, 30), points: Number(x.points) || 0, grid: int(x.grid) };
      }).filter((x) => x.pos && x.name),
    };
  }

  /** Constructor colors for the bars (decorative: names and points are always written out). Matched on a lowercase name; anything else gets the theme accent. */
  const TEAM_COLORS = [['mercedes', '#27c7a8'], ['ferrari', '#e80020'], ['red bull', '#3671c6'], ['mclaren', '#ff8000'], ['aston', '#229971'], ['alpine', '#ff87bc'], ['williams', '#64c4ff'], ['racing bulls', '#6692ff'], ['rb f1', '#6692ff'], ['haas', '#9ca3af'], ['audi', '#c0392b'], ['sauber', '#52e252'], ['cadillac', '#b8a24a']];
  const teamColor = (name) => { const n = String(name || '').toLowerCase(); const hit = TEAM_COLORS.find(([k]) => n.includes(k)); return hit ? hit[1] : ''; };

  /** The Formula 1 tab. It sits in the league registry (js/leagues/espn.js adds it after core.js is loaded) so it shares the top bar,
      the address (/f1) and the Customize toggle, but it has no teams, games or players: `special` tells the rest of the app to skip it. */
  const TAB = { id: 'f1', name: 'Formula 1', short: 'F1', sport: 'racing', special: true, teams: [], teamById: () => null, playerById: () => null };

  /** One page of the season's results (the service gives at most 100 rows a page): { total, offset, races: [{ round, name, results: [{ id, code, name, team, points }] }] }. */
  function normalizeResultsPage(j) {
    const m = (j && j.MRData) || {}, t = m.RaceTable;
    return {
      total: int(m.total), offset: int(m.offset),
      races: list(t && t.Races).map((r) => ({
        round: int(r.round), name: str(r.raceName),
        results: list(r.Results || r.SprintResults).map((x) => { const d = x.Driver || {}; return { id: str(d.driverId, 40), code: str(d.code, 4), name: [str(d.givenName, 30), str(d.familyName, 30)].filter(Boolean).join(' '), team: str(x.Constructor && x.Constructor.name, 40), points: Number(x.points) || 0 }; }).filter((x) => x.id),
      })).filter((r) => r.round),
    };
  }
  /** The points race: pages of race results (and sprints) added up round by round. Returns
      { rounds: [{ round, name }], drivers: [{ id, code, name, team, total, cum: [points after each round] }] }, drivers by total, every one of them. */
  function buildPointsRace(pages) {
    const rounds = new Map(), drivers = new Map();
    pages.forEach((page) => page.races.forEach((r) => {
      if (!rounds.has(r.round)) rounds.set(r.round, { round: r.round, name: r.name, pts: new Map() });
      const slot = rounds.get(r.round);
      r.results.forEach((x) => {
        if (!drivers.has(x.id)) drivers.set(x.id, { id: x.id, code: x.code, name: x.name, team: x.team });
        drivers.get(x.id).team = x.team || drivers.get(x.id).team;
        slot.pts.set(x.id, (slot.pts.get(x.id) || 0) + x.points);
      });
    }));
    const order = [...rounds.values()].sort((a, b) => a.round - b.round);
    const out = [...drivers.values()].map((d) => { let sum = 0; const cum = order.map((r) => (sum += r.pts.get(d.id) || 0)); return Object.assign(d, { total: sum, cum }); });
    out.sort((a, b) => b.total - a.total);
    return { rounds: order.map((r) => ({ round: r.round, name: r.name })), drivers: out };
  }
  async function loadPointsRace(run) {
    const pages = [];
    for (const kind of ['results', 'sprint']) {
      let offset = 0, total = 1;
      while (offset < total && offset < 800) { // paging is sequential and polite: a season is about five pages
        let page;
        try { page = normalizeResultsPage(await fetchPaced(`${API}/${kind}.json?limit=100&offset=${offset}`)); } catch (e) { if (kind === 'results') throw e; break; } // a missing sprint list only costs the sprint points
        pages.push(page); total = page.total; offset += 100;
      }
    }
    return buildPointsRace(pages);
  }

  const get = (key, ttl, path, norm, run) => HP.cache.wrap(`f1:${key}`, ttl, async () => norm(await fetchPaced(`${API}${path}`)), true, run);
  HP.f1 = {
    season: (run) => get('season', 6 * 60 * MIN, '.json', normalizeSeason, run),
    drivers: (run) => get('drivers', 30 * MIN, '/driverStandings.json', normalizeDrivers, run),
    teams: (run) => get('teams', 30 * MIN, '/constructorStandings.json', normalizeTeams, run),
    last: (run) => get('last', 30 * MIN, '/last/results.json', normalizeLast, run),
    /** Points after each round for every driver, from the season's race and sprint results. */
    pointsRace: (run) => HP.cache.wrap('f1:pointsrace', 30 * MIN, () => loadPointsRace(run), true, run),
    /** The first race that has not finished (a race is over about three hours after it starts), or null. */
    nextRace(season, now = Date.now()) {
      return (season && season.races || []).find((r) => r.start && Date.parse(r.start) + 3 * 3600 * 1000 > now) || null;
    },
    tab: TAB, teamColor,
    normalizeResultsPage, buildPointsRace,
    normalizeSeason, normalizeDrivers, normalizeTeams, normalizeLast,
  };
})(window.HP);
