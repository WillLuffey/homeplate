/* A fake copy of the ESPN feeds HomePlate reads, so tests never touch the
   network and always see the same games.

   The "world" is frozen at NOW (8:30 PM Eastern on Thu Jan 15 2026). Run the
   browser in America/New_York so local days match ESPN's Eastern days.

   espnRespond(url) returns { status, body } for any ESPN URL. Unit tests use
   it to stub fetch(); Playwright uses it in page.route(). */

export const NOW = new Date('2026-01-15T20:30:00-05:00');
export const TIMEZONE = 'America/New_York';

// abbr -> [ESPN id, display name, short name, record]
export const TEAMS = {
  CBJ: ['29', 'Columbus Blue Jackets', 'Blue Jackets', '24-15-5'],
  PIT: ['16', 'Pittsburgh Penguins', 'Penguins', '22-17-6'],
  NYR: ['13', 'New York Rangers', 'Rangers', '25-16-3'],
  NJ: ['11', 'New Jersey Devils', 'Devils', '23-18-4'],
  WSH: ['23', 'Washington Capitals', 'Capitals', '27-12-5'],
  CAR: ['7', 'Carolina Hurricanes', 'Hurricanes', '28-13-3'],
  PHI: ['15', 'Philadelphia Flyers', 'Flyers', '19-20-5'],
  NYI: ['12', 'New York Islanders', 'Islanders', '20-19-6'],
  BOS: ['1', 'Boston Bruins', 'Bruins', '26-14-4'],
  TOR: ['21', 'Toronto Maple Leafs', 'Maple Leafs', '27-14-3'],
  EDM: ['6', 'Edmonton Oilers', 'Oilers', '29-12-3'],
};
const idOf = (abbr) => TEAMS[abbr][0];

/* Every game in the fake season. Times are Eastern. score is [away, home]. */
export const GAMES = [
  { id: '9001', day: '2026-01-10', time: '19:00', away: 'CBJ', home: 'NJ', state: 'post', score: [3, 2], status: 'Final/OT' },
  { id: '9002', day: '2026-01-12', time: '19:00', away: 'WSH', home: 'CBJ', state: 'post', score: [1, 4], status: 'Final' },
  { id: '9003', day: '2026-01-14', time: '19:00', away: 'CBJ', home: 'NYR', state: 'post', score: [4, 1], status: 'Final' },
  { id: '9004', day: '2026-01-15', time: '13:00', away: 'BOS', home: 'TOR', state: 'post', score: [2, 3], status: 'Final/SO' },
  { id: '9005', day: '2026-01-15', time: '19:00', away: 'PIT', home: 'CBJ', state: 'in', score: [1, 2], status: '08:12 - 2nd', period: 2, clock: '08:12' },
  { id: '9006', day: '2026-01-15', time: '19:30', away: 'PHI', home: 'NYI', state: 'post', status: 'Postponed', name: 'STATUS_POSTPONED' },
  { id: '9007', day: '2026-01-15', time: '21:00', away: 'NYR', home: 'EDM', state: 'pre', status: '1/15 - 9:00 PM EST', odds: { details: 'EDM -150', overUnder: 6.5 } },
  { id: '9008', day: '2026-01-16', time: '19:00', away: 'EDM', home: 'CBJ', state: 'pre', status: '1/16 - 7:00 PM EST' },
  { id: '9009', day: '2026-01-18', time: '15:00', away: 'CBJ', home: 'BOS', state: 'pre', status: '1/18 - 3:00 PM EST' },
  { id: '9010', day: '2026-01-19', time: '19:00', away: 'NYR', home: 'PIT', state: 'pre', status: '1/19 - 7:00 PM EST' },
];

const isoOf = (g) => new Date(`${g.day}T${g.time}:00-05:00`).toISOString();

function competitor(abbr, homeAway, g, idx) {
  const [id, displayName, short, record] = TEAMS[abbr];
  const c = {
    id, homeAway,
    team: { id, abbreviation: abbr, displayName, shortDisplayName: short },
    records: [{ type: 'ytd', name: 'overall', summary: record }],
  };
  if (g.score && g.state !== 'pre') {
    c.score = String(g.score[idx]);
    c.winner = g.state === 'post' && g.score[idx] > g.score[1 - idx];
    c.leaders = [{ shortDisplayName: 'PTS', leaders: [{ displayValue: '2', athlete: { id: `${id}01`, shortName: `${abbr} Leader` } }] }];
  }
  if (g.state === 'pre') c.probables = [{ athlete: { id: `${id}99`, shortName: `${abbr} Goalie` } }];
  return c;
}

export function espnEvent(g) {
  const date = isoOf(g);
  return {
    id: g.id,
    date,
    name: `${TEAMS[g.away][1]} at ${TEAMS[g.home][1]}`,
    competitions: [{
      id: g.id,
      date,
      status: {
        period: g.period || (g.state === 'post' ? 3 : 0),
        displayClock: g.clock || '0:00',
        type: {
          state: g.state,
          name: g.name || (g.state === 'post' ? 'STATUS_FINAL' : g.state === 'in' ? 'STATUS_IN_PROGRESS' : 'STATUS_SCHEDULED'),
          shortDetail: g.status,
          detail: g.status,
          description: g.status,
        },
      },
      competitors: [competitor(g.home, 'home', g, 1), competitor(g.away, 'away', g, 0)],
      venue: { fullName: `${TEAMS[g.home][2]} Arena`, address: { city: 'Testville' } },
      broadcasts: [{ names: ['ESPN+'] }],
      odds: g.odds ? [g.odds] : undefined,
      notes: [],
    }],
  };
}

const ymdOfDay = (day) => day.replace(/-/g, '');

export function scoreboard(ymd) {
  return { events: GAMES.filter((g) => ymdOfDay(g.day) === ymd).map(espnEvent) };
}

export function teamSchedule(teamId) {
  return { events: GAMES.filter((g) => idOf(g.away) === teamId || idOf(g.home) === teamId).map(espnEvent) };
}

const STANDINGS = {
  Metropolitan: [['CAR', 59, 28], ['WSH', 59, 27], ['NYR', 53, 25], ['CBJ', 53, 24], ['NJ', 50, 23], ['PIT', 50, 22], ['NYI', 46, 20], ['PHI', 43, 19]],
  Atlantic: [['TOR', 57, 27], ['BOS', 56, 26]],
  Pacific: [['EDM', 61, 29]],
};

export function standings() {
  const div = (name) => ({
    name: `${name} Division`,
    standings: {
      entries: STANDINGS[name].map(([abbr, pts, w], i) => {
        const [id, displayName] = TEAMS[abbr];
        const stat = (n, v, d = String(v)) => ({ name: n, value: v, displayValue: d });
        return {
          team: { id, abbreviation: abbr, displayName },
          stats: [
            stat('gamesPlayed', 44), stat('wins', w), stat('losses', 44 - w - (pts - 2 * w)), stat('otLosses', pts - 2 * w),
            stat('points', pts), stat('regWins', w - 2), stat('pointsFor', 140), stat('pointsAgainst', 130 - i),
            stat('pointDifferential', 10 + i, `+${10 + i}`), stat('streak', 0, 'W2'), stat('playoffSeed', i + 1),
          ],
        };
      }),
    },
  });
  return {
    children: [
      { abbreviation: 'East', name: 'Eastern Conference', children: [div('Metropolitan'), div('Atlantic')] },
      { abbreviation: 'West', name: 'Western Conference', children: [div('Pacific')] },
    ],
  };
}

export const PLAYERS = [
  { id: '5001', name: 'Sam Skater', short: 'S. Skater', jersey: '11', pos: 'C', group: 'Centers' },
  { id: '5002', name: 'Wes Winger', short: 'W. Winger', jersey: '19', pos: 'LW', group: 'Wings' },
  { id: '5003', name: 'Dee Fender', short: 'D. Fender', jersey: '8', pos: 'D', group: 'Defense' },
  { id: '5004', name: 'Gil Keeper', short: 'G. Keeper', jersey: '31', pos: 'G', group: 'Goalies' },
];

export function roster(teamId) {
  const groups = {};
  PLAYERS.forEach((p) => {
    (groups[p.group] = groups[p.group] || []).push({
      id: p.id, displayName: p.name, fullName: p.name, shortName: p.short, jersey: p.jersey,
      position: { abbreviation: p.pos }, headshot: { href: `https://a.espncdn.com/i/headshots/nhl/players/full/${p.id}.png` },
      age: 24, displayHeight: "6' 1\"", displayWeight: '195 lbs', hand: { abbreviation: 'L' },
    });
  });
  return { team: { id: teamId }, athletes: Object.entries(groups).map(([position, items]) => ({ position, items })) };
}

export function playerOverview(playerId) {
  const goalie = PLAYERS.find((p) => p.id === playerId)?.pos === 'G';
  const labels = goalie ? ['GP', 'WINS', 'L', 'GAA', 'SV%'] : ['GP', 'G', 'A', 'PTS', '+/-'];
  const stats = goalie ? ['30', '18', '9', '2.61', '.912'] : ['44', '18', '22', '40', '+6'];
  const logLabels = goalie ? ['SA', 'GA', 'SV', 'SV%'] : ['G', 'A', 'S', 'TOI/G'];
  const logStats = goalie ? ['30', '1', '29', '.967'] : ['1', '2', '4', '18:30'];
  return {
    statistics: { labels, displayNames: labels, splits: [{ displayName: 'Regular Season', stats }] },
    gameLog: {
      labels: logLabels,
      events: { 9003: { opponent: { abbreviation: 'NYR' }, atVs: '@', gameResult: 'W', score: '4-1', gameDate: isoOf(GAMES[2]) } },
      statistics: [{ events: [{ eventId: '9003', stats: logStats }] }],
    },
  };
}

export function news(teamId) {
  const tag = teamId ? `team ${teamId}` : 'league';
  return {
    articles: [
      { id: 7001, headline: `Top story (${tag})`, description: 'A test article.', published: new Date(NOW - 2 * 3600e3).toISOString(), links: { web: { href: 'https://www.espn.com/nhl/story/_/id/7001' } }, images: [{ url: 'https://a.espncdn.com/photo/7001.jpg' }] },
      { id: 7002, headline: `Second story (${tag})`, description: 'Another test article.', published: new Date(NOW - 26 * 3600e3).toISOString(), links: { web: { href: 'https://www.espn.com/nhl/story/_/id/7002' } } },
      // A hostile link: the app must drop it rather than render a javascript: URL.
      { id: 7003, headline: 'Unsafe story', published: new Date(NOW - 3600e3).toISOString(), links: { web: { href: 'javascript:alert(1)' } } },
    ],
  };
}

export function summary(gameId) {
  const g = GAMES.find((x) => x.id === gameId);
  if (!g) return null;
  const [awayId, homeId] = [idOf(g.away), idOf(g.home)];
  const plays = [];
  if (g.score && g.state !== 'pre') {
    let a = 0, h = 0;
    const goals = [...Array(g.score[0]).fill('away'), ...Array(g.score[1]).fill('home')];
    goals.forEach((side, i) => {
      side === 'away' ? a++ : h++;
      plays.push({
        scoringPlay: true, period: { displayValue: `${(i % 3) + 1}${['st', 'nd', 'rd'][i % 3]}` }, clock: { displayValue: `${10 + i}:00` },
        text: `Goal ${i + 1} by ${side === 'away' ? g.away : g.home}`, team: { id: side === 'away' ? awayId : homeId },
        awayScore: a, homeScore: h, strength: { text: i === 0 ? 'Power Play' : 'Even Strength' },
      });
    });
  }
  const stars = g.state === 'post'
    ? [{ name: 'firstStar', displayName: 'First Star', athlete: { displayName: 'Star Player' }, team: { id: homeId } }]
    : [];
  return {
    plays,
    header: { competitions: [{ status: { featuredAthletes: stars } }] },
    seasonseries: [{ summary: 'Series tied 1-1' }],
    injuries: [],
  };
}

/** Route any ESPN URL to a fake response. Unknown leagues get empty data, so
    the app can add leagues without breaking these tests. */
export function espnRespond(rawUrl) {
  const url = new URL(rawUrl);
  const ok = (body) => ({ status: 200, body });
  const p = url.pathname;
  let m;

  if ((m = p.match(/\/apis\/site\/v2\/sports\/([^/]+)\/([^/]+)\/(.*)$/))) {
    const [, , league, rest] = m;
    const nhl = league === 'nhl';
    if (rest === 'scoreboard') return ok(nhl ? scoreboard(url.searchParams.get('dates') || '') : { events: [] });
    if ((m = rest.match(/^teams\/([^/]+)\/schedule$/))) return ok(nhl ? teamSchedule(m[1]) : { events: [] });
    if ((m = rest.match(/^teams\/([^/]+)\/roster$/))) return ok(nhl ? roster(m[1]) : { athletes: [] });
    if (rest === 'news') return ok(nhl ? news(url.searchParams.get('team')) : { articles: [] });
    if (rest === 'summary') {
      const s = nhl && summary(url.searchParams.get('event'));
      return s ? ok(s) : { status: 404, body: { error: 'not found' } };
    }
  }
  if ((m = p.match(/\/apis\/v2\/sports\/([^/]+)\/([^/]+)\/standings$/))) return ok(m[2] === 'nhl' ? standings() : { children: [] });
  if ((m = p.match(/\/apis\/common\/v3\/sports\/([^/]+)\/([^/]+)\/athletes\/([^/]+)\/overview$/))) return ok(playerOverview(m[3]));
  return { status: 404, body: { error: `no fixture for ${p}` } };
}
