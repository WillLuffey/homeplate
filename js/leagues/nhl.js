/* HomePlate: NHL league adapter.

   Data source: ESPN's public JSON feed (no key, no sign-in, CORS-enabled).
   The official api-web.nhle.com blocks cross-origin browser requests, so it
   can't be called from a plain web page.

   ADDING A LEAGUE: copy this file, change the endpoints/teams, and call
   HP.registerLeague({...}) with the same shape. Everything the UI shows comes
   from the normalized objects returned here, so the UI needs no changes.

   Normalized game:
   { id, league, date (ISO), state: 'pre'|'in'|'post'|'postponed', status (text), period,
     clock, detail, home/away: { id, abbr, name, short, logo, score (number|null),
     record, color, color2 }, venue, broadcasts: [string], note, odds }          */
(function (HP) {
  'use strict';

  const SITE = 'https://site.api.espn.com/apis/site/v2/sports/hockey/nhl';
  const SITE_V2 = 'https://site.api.espn.com/apis/v2/sports/hockey/nhl';
  const WEB = 'https://site.web.api.espn.com/apis/common/v3/sports/hockey/nhl';

  const MIN = 60 * 1000;

  // id, abbr (ESPN), city, nickname, division, primary, secondary
  const T = [
    [25, 'ANA', 'Anaheim', 'Ducks', 'PAC', '#F47A38', '#B9975B'],
    [1, 'BOS', 'Boston', 'Bruins', 'ATL', '#FFB81C', '#111111'],
    [2, 'BUF', 'Buffalo', 'Sabres', 'ATL', '#003087', '#FFB81C'],
    [3, 'CGY', 'Calgary', 'Flames', 'PAC', '#D2001C', '#FAAF19'],
    [7, 'CAR', 'Carolina', 'Hurricanes', 'MET', '#CC0000', '#111111'],
    [4, 'CHI', 'Chicago', 'Blackhawks', 'CEN', '#CF0A2C', '#111111'],
    [17, 'COL', 'Colorado', 'Avalanche', 'CEN', '#6F263D', '#236192'],
    [29, 'CBJ', 'Columbus', 'Blue Jackets', 'MET', '#002654', '#CE1126'],
    [9, 'DAL', 'Dallas', 'Stars', 'CEN', '#006847', '#8F8F8C'],
    [5, 'DET', 'Detroit', 'Red Wings', 'ATL', '#CE1126', '#FFFFFF'],
    [6, 'EDM', 'Edmonton', 'Oilers', 'PAC', '#041E42', '#FF4C00'],
    [26, 'FLA', 'Florida', 'Panthers', 'ATL', '#C8102E', '#041E42'],
    [8, 'LA', 'Los Angeles', 'Kings', 'PAC', '#111111', '#A2AAAD'],
    [30, 'MIN', 'Minnesota', 'Wild', 'CEN', '#154734', '#A6192E'],
    [10, 'MTL', 'Montreal', 'Canadiens', 'ATL', '#AF1E2D', '#192168'],
    [27, 'NSH', 'Nashville', 'Predators', 'CEN', '#FFB81C', '#041E42'],
    [11, 'NJ', 'New Jersey', 'Devils', 'MET', '#CE1126', '#111111'],
    [12, 'NYI', 'New York', 'Islanders', 'MET', '#00539B', '#F47D30'],
    [13, 'NYR', 'New York', 'Rangers', 'MET', '#0038A8', '#CE1126'],
    [14, 'OTT', 'Ottawa', 'Senators', 'ATL', '#C52032', '#C69214'],
    [15, 'PHI', 'Philadelphia', 'Flyers', 'MET', '#F74902', '#111111'],
    [16, 'PIT', 'Pittsburgh', 'Penguins', 'MET', '#FCB514', '#111111'],
    [18, 'SJ', 'San Jose', 'Sharks', 'PAC', '#006D75', '#111111'],
    [124292, 'SEA', 'Seattle', 'Kraken', 'PAC', '#001628', '#99D9D9'],
    [19, 'STL', 'St. Louis', 'Blues', 'CEN', '#002F87', '#FCB514'],
    [20, 'TB', 'Tampa Bay', 'Lightning', 'ATL', '#002868', '#FFFFFF'],
    [21, 'TOR', 'Toronto', 'Maple Leafs', 'ATL', '#00205B', '#FFFFFF'],
    [129764, 'UTA', 'Utah', 'Mammoth', 'CEN', '#6CACE4', '#010101'],
    [22, 'VAN', 'Vancouver', 'Canucks', 'PAC', '#00205B', '#00843D'],
    [37, 'VGK', 'Vegas', 'Golden Knights', 'PAC', '#B4975A', '#333F42'],
    [23, 'WSH', 'Washington', 'Capitals', 'MET', '#C8102E', '#041E42'],
    [28, 'WPG', 'Winnipeg', 'Jets', 'CEN', '#041E42', '#004C97'],
  ];

  const DIVISIONS = { ATL: 'Atlantic', MET: 'Metropolitan', CEN: 'Central', PAC: 'Pacific' };
  const CONFERENCE = { ATL: 'East', MET: 'East', CEN: 'West', PAC: 'West' };

  const logoUrl = (abbr) => `https://a.espncdn.com/i/teamlogos/nhl/500/${String(abbr).toLowerCase()}.png`;

  const TEAMS = T.map(([id, abbr, city, nick, div, color, color2]) => ({
    id: String(id), abbr, city, nickname: nick, name: `${city} ${nick}`, short: nick,
    division: DIVISIONS[div], conference: CONFERENCE[div], color, color2, logo: logoUrl(abbr),
  }));
  const BY_ID = Object.assign(Object.create(null), Object.fromEntries(TEAMS.map((t) => [t.id, t])));

  function teamFrom(c) {
    const raw = c.team || {};
    const known = BY_ID[String(raw.id || c.id)] || {};
    const score = c.score == null ? null : (typeof c.score === 'object' ? c.score.value ?? parseFloat(c.score.displayValue) : parseFloat(c.score));
    let record = '';
    if (Array.isArray(c.records)) { const r = c.records.find((x) => x.type === 'ytd' || x.name === 'overall' || x.name === 'YTD'); record = r ? r.summary : ''; }
    else if (Array.isArray(c.record)) { const r = c.record.find((x) => x.type === 'total' || x.type === 'ytd'); record = r ? (r.displayValue || r.summary) : ''; }
    const abbr = raw.abbreviation || known.abbr || '???';
    return {
      id: String(raw.id || c.id),
      abbr,
      name: raw.displayName || known.name || abbr,
      short: raw.shortDisplayName || raw.nickname || known.short || abbr,
      logo: known.logo || logoUrl(abbr),
      score: Number.isFinite(score) ? score : null,
      record,
      color: known.color || (raw.color ? '#' + raw.color : '#555555'),
      color2: known.color2 || (raw.alternateColor ? '#' + raw.alternateColor : '#999999'),
      winner: !!c.winner,
      leaders: (Array.isArray(c.leaders) ? c.leaders : []).map((l) => {
        const top = l.leaders && l.leaders[0];
        return top ? { label: l.shortDisplayName || l.displayName, value: top.displayValue, name: top.athlete && (top.athlete.shortName || top.athlete.displayName), id: top.athlete && top.athlete.id } : null;
      }).filter(Boolean),
      goalie: (Array.isArray(c.probables) ? c.probables : []).map((p) => p.athlete && { name: p.athlete.shortName || p.athlete.displayName, id: p.athlete.id }).filter(Boolean)[0] || null,
    };
  }

  function normalizeEvent(ev) {
    const comp = (ev.competitions && ev.competitions[0]) || {};
    const st = (comp.status || ev.status || {});
    const type = st.type || {};
    const home = (comp.competitors || []).find((c) => c.homeAway === 'home');
    const away = (comp.competitors || []).find((c) => c.homeAway === 'away');
    if (!home || !away) return null;
    let state = type.state || 'pre';
    if (/POSTPONED|CANCELED|CANCELLED|SUSPENDED/.test(type.name || '')) state = 'postponed';
    const bc = (Array.isArray(comp.broadcasts) ? comp.broadcasts : []).flatMap((b) => b.names || (b.media && b.media.shortName ? [b.media.shortName] : []));
    const geo = (Array.isArray(comp.geoBroadcasts) ? comp.geoBroadcasts : []).map((g) => g.media && g.media.shortName).filter(Boolean);
    const odds = comp.odds && comp.odds[0] ? { details: comp.odds[0].details, overUnder: comp.odds[0].overUnder } : null;
    return {
      id: String(ev.id),
      league: 'nhl',
      date: ev.date || comp.date,
      state,
      status: type.shortDetail || type.description || '',
      detail: type.detail || '',
      period: st.period || 0,
      clock: st.displayClock || '',
      ended: type.name,
      home: teamFrom(home),
      away: teamFrom(away),
      venue: comp.venue ? [comp.venue.fullName, comp.venue.address && comp.venue.address.city].filter(Boolean).join(', ') : '',
      broadcasts: [...new Set(bc.length ? bc : geo)],
      note: (comp.notes && comp.notes[0] && comp.notes[0].headline) || '',
      seriesNote: (comp.series && comp.series.summary) || '',
      odds,
      link: `https://www.espn.com/nhl/game/_/gameId/${encodeURIComponent(ev.id)}`,
    };
  }

  const sortGames = (a, b) => {
    const rank = { in: 0, pre: 1, post: 2, postponed: 3 };
    return (rank[a.state] - rank[b.state]) || (new Date(a.date) - new Date(b.date));
  };

  /** One ESPN scoreboard day. Recent days (where a game can be live, even past
      midnight) refresh every 20s; others every 10 minutes. */
  function espnDay(date) {
    const key = HP.ymd(date);
    const now = new Date();
    const recent = [-1, 0, 1].some((n) => HP.ymd(HP.addDays(now, n)) === key);
    return HP.cache.wrap(`nhl:sb:${key}`, recent ? 20 * 1000 : 10 * MIN, async () => {
      const j = await HP.fetchJSON(`${SITE}/scoreboard?dates=${key}&limit=100`);
      return (j.events || []).map(normalizeEvent).filter(Boolean);
    });
  }

HP.registerLeague({
    id: 'nhl',
    name: 'NHL',
    sport: 'Hockey',
    teamsLabel: 'teams',
    teams: TEAMS,
    teamById: (id) => BY_ID[String(id)],
    liveRefreshMs: 30 * 1000,
    idleRefreshMs: 5 * MIN,

    /** All games that start on one LOCAL calendar day. ESPN groups games by
        US Eastern date, so we read the neighboring ESPN days too and filter by
        local start time (keeps the strip correct outside Eastern time). */
    async scoreboard(date) {
      const lists = await Promise.all([-1, 0, 1].map((n) => espnDay(HP.addDays(date, n)).catch((e) => (n === 0 ? Promise.reject(e) : []))));
      const seen = new Set();
      return lists.flat()
        .filter((g) => !seen.has(g.id) && seen.add(g.id) && HP.sameDay(new Date(g.date), date))
        .sort(sortGames);
    },

    /** A team's whole-season schedule. */
    async teamSchedule(teamId) {
      return HP.cache.wrap(`nhl:sched:${teamId}`, 10 * MIN, async () => {
        const j = await HP.fetchJSON(`${SITE}/teams/${teamId}/schedule`);
        return (j.events || []).map(normalizeEvent).filter(Boolean).sort((a, b) => new Date(a.date) - new Date(b.date));
      });
    },

    async standings() {
      return HP.cache.wrap('nhl:standings', 10 * MIN, async () => {
        const j = await HP.fetchJSON(`${SITE_V2}/standings?level=3`);
        const rows = [];
        (j.children || []).forEach((conf) => (conf.children || []).forEach((div) => {
          (div.standings.entries || []).forEach((e) => {
            const s = {};
            (e.stats || []).forEach((x) => { s[x.name] = x; });
            const val = (n) => (s[n] ? s[n].displayValue : '');
            const t = BY_ID[String(e.team.id)] || {};
            rows.push({
              teamId: String(e.team.id), abbr: e.team.abbreviation, name: e.team.displayName, logo: t.logo || logoUrl(e.team.abbreviation),
              conference: conf.abbreviation === 'East' || /East/.test(conf.name) ? 'East' : 'West',
              division: div.name.replace(' Division', ''),
              gp: val('gamesPlayed'), w: val('wins'), l: val('losses'), otl: val('otLosses'), pts: val('points'),
              ptsNum: s.points ? s.points.value : 0,
              rw: val('regWins'), gf: val('pointsFor'), ga: val('pointsAgainst'), diff: val('pointDifferential'),
              streak: val('streak'), l10: val('Last Ten Games') || (s['Last Ten Games'] && s['Last Ten Games'].displayValue) || '',
              seed: s.playoffSeed ? s.playoffSeed.value : 99,
            });
          });
        }));
        return rows;
      });
    },

    async roster(teamId) {
      return HP.cache.wrap(`nhl:roster:${teamId}`, 6 * 60 * MIN, async () => {
        const j = await HP.fetchJSON(`${SITE}/teams/${teamId}/roster`);
        const out = [];
        (j.athletes || []).forEach((grp) => (grp.items || []).forEach((a) => {
          out.push({
            id: String(a.id), name: a.displayName || a.fullName, short: a.shortName, jersey: a.jersey || '',
            pos: (a.position && a.position.abbreviation) || '', group: grp.position || '',
            headshot: HP.safeUrl(a.headshot && a.headshot.href), teamId: String(teamId),
            age: a.age, height: a.displayHeight, weight: a.displayWeight, hand: a.hand && a.hand.abbreviation,
            injury: a.injuries && a.injuries[0] ? (a.injuries[0].status || 'Injured') : '',
          });
        }));
        return out;
      });
    },

    /** Season stat line + recent games for one player. */
    async player(playerId) {
      return HP.cache.wrap(`nhl:player:${playerId}`, 15 * MIN, async () => {
        const j = await HP.fetchJSON(`${WEB}/athletes/${playerId}/overview`);
        const s = j.statistics || {};
        const season = (s.splits || []).find((x) => /regular|season/i.test(x.displayName)) || (s.splits || [])[0];
        const stats = season ? (s.labels || []).map((label, i) => ({ label, value: season.stats[i], name: (s.displayNames || [])[i] })) : [];
        const log = j.gameLog || {};
        const games = [];
        if (log.events && log.statistics && log.statistics[0]) {
          const labels = log.labels || (log.statistics[0].labels) || [];
          (log.statistics[0].events || []).slice(0, 5).forEach((e) => {
            const meta = log.events[e.eventId] || {};
            games.push({ opp: meta.opponent && meta.opponent.abbreviation, atVs: meta.atVs, result: meta.gameResult, score: meta.score, date: meta.gameDate, stats: labels.map((l, i) => ({ label: l, value: e.stats[i] })) });
          });
        }
        return { statsTitle: 'This season', stats, games };
      });
    },

    async news(teamId) {
      return HP.cache.wrap(`nhl:news:${teamId || 'all'}`, 10 * MIN, async () => {
        const j = await HP.fetchJSON(`${SITE}/news?limit=12${teamId ? '&team=' + teamId : ''}`);
        return (j.articles || []).map((a) => ({
          id: String(a.id), headline: a.headline, description: a.description, published: a.published,
          url: HP.safeUrl(a.links && a.links.web && a.links.web.href), image: HP.safeUrl(a.images && a.images[0] && a.images[0].url),
          type: a.type,
        })).filter((a) => a.url);
      });
    },

    /** Scoring summary + extras for a single game. */
    async gameDetail(gameId, live) {
      return HP.cache.wrap(`nhl:game:${gameId}`, live ? 15 * 1000 : 30 * MIN, async () => {
        const j = await HP.fetchJSON(`${SITE}/summary?event=${gameId}`);
        const goals = (j.plays || []).filter((p) => p.scoringPlay).map((p) => ({
          period: p.period && p.period.displayValue, clock: p.clock && p.clock.displayValue,
          text: p.text, teamId: p.team && String(p.team.id), away: Number(p.awayScore) || 0, home: Number(p.homeScore) || 0,
          strength: p.strength && p.strength.text,
        }));
        const series = j.seasonseries && j.seasonseries[0];
        const stars = ((j.header && j.header.competitions && j.header.competitions[0] && j.header.competitions[0].status && j.header.competitions[0].status.featuredAthletes) || [])
          .filter((f) => /star/i.test(f.name)).map((f) => ({ label: f.displayName, name: f.athlete && f.athlete.displayName, teamId: f.team && String(f.team.id) }));
        const inj = (j.injuries || []).map((t) => ({ teamId: t.team && String(t.team.id), list: (t.injuries || []).slice(0, 6).map((i) => ({ name: i.athlete && i.athlete.displayName, status: i.status })) }));
        return { goals, stars, seriesSummary: series ? series.summary : '', injuries: inj };
      });
    },
  });
})(window.HP);
