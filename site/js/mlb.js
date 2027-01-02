/* HomePlate: optional MLB extras from MLB's own Stats API (https://statsapi.mlb.com), which is free, keyless and CORS-enabled:
   season WAR leaders (the "MLB WAR leaders" widget, only once it has been added) and a game's hit locations (the spray chart on a
   baseball game page, only after the visitor presses "Load spray chart"). The requests carry no personal data: they name a season,
   a date or a game number. Every answer is reduced to plain strings and numbers.

   War: { season, rows: [{ id, name, team, war, line }] }   line is "wRC+ 156" for hitters, "FIP 2.17" for pitchers
   Hits: { away: [Hit], home: [Hit] }   Hit: { x, y, kind: 'hr' | 'hit' | 'out', event, who, ev, la, dist }  x and y are MLB's field coordinates (home plate near 125, 203) */
(function (HP) {
  'use strict';

  const API = 'https://statsapi.mlb.com/api/v1';
  const MIN = 60 * 1000;
  const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
  const num = (v) => { const n = Number(v); return v != null && v !== '' && isFinite(n) ? n : null; };
  const list = (v) => (Array.isArray(v) ? v : []);

  function normalizeWar(j, group, max = 10) {
    const splits = list(j && j.stats && j.stats[0] && j.stats[0].splits);
    return splits.map((s) => {
      const st = s.stat || {}, p = s.player || {}, t = s.team || {};
      const war = num(st.war);
      if (war == null) return null;
      const line = group === 'pitching' ? (num(st.fip) != null ? `FIP ${num(st.fip).toFixed(2)}` : '') : (num(st.wRcPlus) != null ? `wRC+ ${Math.round(num(st.wRcPlus))}` : '');
      return { id: str(p.id, 12), name: str(p.fullName, 60), team: str(t.name, 40), war: Math.round(war * 10) / 10 || 0, line };
    }).filter((x) => x && x.id && x.name).sort((a, b) => b.war - a.war).slice(0, max);
  }
  async function loadWar(group) {
    const year = new Date().getFullYear();
    for (const season of [year, year - 1]) { // early in a year nobody has played yet, so fall back to last season
      const rows = normalizeWar(await HP.fetchJSON(`${API}/stats?stats=sabermetrics&group=${group}&gameType=R&playerPool=ALL&sortStat=war&order=desc&limit=20&season=${season}&sportIds=1`), group, 20);
      if (rows.length) return { season, rows };
    }
    return { season: year, rows: [] };
  }

  const nameMatch = (a, b) => { a = String(a || '').toLowerCase(); b = String(b || '').toLowerCase(); return !!a && !!b && (a === b || a.endsWith(b) || b.endsWith(a)); };
  /** The MLB game number for an ESPN game (matched on the two teams and the closest start time), or 0. */
  function pickGame(j, g) {
    const want = Date.parse(g.date);
    if (!isFinite(want)) return 0;
    const isBad = (x) => /postponed|cancel/i.test(str(x && x.status && x.status.detailedState));
    let best = null, gap = Infinity, badBest = null, badGap = Infinity;
    list(j && j.dates).forEach((d) => list(d.games).forEach((x) => {
      const t = x.teams || {};
      if (!nameMatch(t.home && t.home.team && t.home.team.name, g.home.name) || !nameMatch(t.away && t.away.team && t.away.team.name, g.away.name)) return;
      const d2 = Math.abs(Date.parse(x.gameDate) - want);
      if (isBad(x)) { if (d2 < badGap) { badGap = d2; badBest = x; } }
      else if (d2 < gap) { gap = d2; best = x; }
    }));
    const pick = best && gap < 6 * 3600 * 1000 ? best : badBest && badGap < 6 * 3600 * 1000 ? badBest : null;
    return pick ? int(pick.gamePk) : 0;
  }
  const int = (v) => { const n = parseInt(v, 10); return isFinite(n) ? n : 0; };

  const KIND = { single: 'hit', double: 'hit', triple: 'hit', home_run: 'hr' };
  /** Balls in play from a game feed, by the side that was batting. */
  function normalizeHits(j) {
    const out = { away: [], home: [] };
    list(j && j.liveData && j.liveData.plays && j.liveData.plays.allPlays).forEach((p) => {
      const side = p.about && p.about.isTopInning ? 'away' : 'home';
      const hit = list(p.playEvents).filter((e) => { const c = e && e.hitData && e.hitData.coordinates, x = c && num(c.coordX), y = c && num(c.coordY); return x != null && y != null && x >= 0 && x <= 250 && y >= 0 && y <= 250 && !(e.details && e.details.isInPlay === false); }).pop();
      if (!hit) return;
      const c = hit.hitData.coordinates, r = p.result || {};
      out[side].push({
        x: Math.round(num(c.coordX) * 10) / 10, y: Math.round(num(c.coordY) * 10) / 10, kind: KIND[r.eventType] || 'out', event: str(r.event, 40),
        who: str(p.matchup && p.matchup.batter && p.matchup.batter.fullName, 60), ev: num(hit.hitData.launchSpeed), la: num(hit.hitData.launchAngle), dist: num(hit.hitData.totalDistance),
      });
    });
    return out;
  }

  HP.mlb = {
    /** Season WAR leaders: group 'hitting' or 'pitching'. */
    war: (group, run) => HP.cache.wrap(`mlb:war2:${group === 'pitching' ? 'pitching' : 'hitting'}`, 60 * MIN, () => loadWar(group === 'pitching' ? 'pitching' : 'hitting'), true, run),
    /** The hit locations of an ESPN baseball game, or null when MLB's schedule has no match for it. */
    async hits(g, run) {
      return HP.cache.wrap(`mlb:hits:${g.id}:${g.state}`, g.state === 'in' ? 60 * 1000 : 30 * MIN, async () => {
        const ms = Date.parse(g.date);
        if (!isFinite(ms)) return null;
        const day = (n) => new Date(ms + n * 86400000).toISOString().slice(0, 10);
        const pk = pickGame(await HP.fetchJSON(`${API}/schedule?sportId=1&startDate=${day(-1)}&endDate=${day(1)}`), g);
        if (!pk) return null;
        return normalizeHits(await HP.fetchJSON(`https://statsapi.mlb.com/api/v1.1/game/${pk}/feed/live`, 30000, 1));
      }, false, run);
    },
    normalizeWar, normalizeHits, pickGame,
  };
})(window.HP);
