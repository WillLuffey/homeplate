/* A fake copy of the ESPN feeds HomePlate reads, so tests never touch the
   network and always see the same games.

   The "world" is frozen at NOW (8:30 PM Eastern on Thu Jan 15 2026). Run the
   browser in America/New_York so local days match ESPN's Eastern days.

   Three leagues have data: NHL (the default favorite, Columbus), NBA (a pro
   league with line scores) and men's college basketball (rankings and the
   Top 25 filter). Every other league answers with empty feeds.

   espnRespond(url) returns { status, body } for any ESPN URL. Unit tests use
   it to stub fetch(); Playwright uses it in page.route(). */
import { f1Scoreboard, f1Standings } from './f1.mjs';
import { eventsRespond } from './events.mjs';

export const NOW = new Date('2026-01-15T20:30:00-05:00');
export const TIMEZONE = 'America/New_York';

/* ---------- the fake season ---------- */
// Team rows: abbr -> [ESPN id, display name, short name, record]. Ids match js/data/teams.js.
// Games: times are Eastern; score and lines are [away, home].
export const WORLD = {
  nhl: {
    path: 'hockey/nhl', web: 'nhl',
    teams: {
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
    },
    games: [
      { id: '9001', day: '2026-01-10', time: '19:00', away: 'CBJ', home: 'NJ', state: 'post', score: [3, 2], lines: [[1, 1, 0, 1], [0, 2, 0, 0]], status: 'Final/OT' },
      { id: '9002', day: '2026-01-12', time: '19:00', away: 'WSH', home: 'CBJ', state: 'post', score: [1, 4], lines: [[0, 1, 0], [2, 1, 1]], status: 'Final' },
      { id: '9003', day: '2026-01-14', time: '19:00', away: 'CBJ', home: 'NYR', state: 'post', score: [4, 1], lines: [[1, 2, 1], [0, 1, 0]], status: 'Final' },
      { id: '9004', day: '2026-01-15', time: '13:00', away: 'BOS', home: 'TOR', state: 'post', score: [2, 3], lines: [[1, 1, 0, 0, 0], [0, 1, 1, 0, 1]], status: 'Final/SO' },
      { id: '9005', day: '2026-01-15', time: '19:00', away: 'PIT', home: 'CBJ', state: 'in', score: [1, 2], lines: [[1, 0], [1, 1]], status: '08:12 - 2nd', period: 2, clock: '08:12' },
      { id: '9006', day: '2026-01-15', time: '19:30', away: 'PHI', home: 'NYI', state: 'post', status: 'Postponed', name: 'STATUS_POSTPONED' },
      { id: '9007', day: '2026-01-15', time: '21:00', away: 'NYR', home: 'EDM', state: 'pre', status: '1/15 - 9:00 PM EST', odds: { details: 'EDM -150', overUnder: 6.5 } },
      { id: '9008', day: '2026-01-16', time: '19:00', away: 'EDM', home: 'CBJ', state: 'pre', status: '1/16 - 7:00 PM EST' },
      { id: '9009', day: '2026-01-18', time: '15:00', away: 'CBJ', home: 'BOS', state: 'pre', status: '1/18 - 3:00 PM EST' },
      { id: '9010', day: '2026-01-19', time: '19:00', away: 'NYR', home: 'PIT', state: 'pre', status: '1/19 - 7:00 PM EST' },
    ],
    // conference -> division -> [abbr, sort-ish numbers]
    standings: {
      'Eastern Conference': {
        'Metropolitan Division': ['CAR', 'WSH', 'NYR', 'CBJ', 'NJ', 'PIT', 'NYI', 'PHI'],
        'Atlantic Division': ['TOR', 'BOS'],
      },
      'Western Conference': { 'Pacific Division': ['EDM'] },
    },
  },
  nba: {
    path: 'basketball/nba', web: 'nba',
    teams: {
      BOS: ['2', 'Boston Celtics', 'Celtics', '28-12'],
      NY: ['18', 'New York Knicks', 'Knicks', '26-14'],
      LAL: ['13', 'Los Angeles Lakers', 'Lakers', '22-18'],
      GS: ['9', 'Golden State Warriors', 'Warriors', '21-19'],
    },
    games: [
      { id: '9102', day: '2026-01-14', time: '22:30', away: 'LAL', home: 'GS', state: 'post', score: [110, 115], lines: [[25, 30, 27, 28], [31, 26, 29, 29]], status: 'Final' },
      { id: '9101', day: '2026-01-15', time: '19:30', away: 'BOS', home: 'NY', state: 'in', score: [78, 81], lines: [[28, 25, 25], [30, 24, 27]], status: '4:12 - 3rd', period: 3, clock: '4:12' },
      { id: '9103', day: '2026-01-16', time: '19:30', away: 'GS', home: 'BOS', state: 'pre', status: '1/16 - 7:30 PM EST' },
    ],
    standings: {
      'Eastern Conference': { 'Atlantic Division': ['BOS', 'NY'] },
      'Western Conference': { 'Pacific Division': ['GS', 'LAL'] },
    },
  },
  mlb: { // one finished game far outside the days the tests look at, so only the page that opens it by address sees it
    path: 'baseball/mlb', web: 'mlb',
    teams: {
      NYY: ['10', 'New York Yankees', 'Yankees', '90-72'],
      BOS: ['2', 'Boston Red Sox', 'Red Sox', '88-74'],
    },
    games: [
      { id: '9301', day: '2026-02-20', time: '19:05', away: 'BOS', home: 'NYY', state: 'post', score: [3, 5], lines: [[0, 1, 0, 2, 0, 0, 0, 0, 0], [2, 0, 0, 0, 3, 0, 0, 0, 0]], status: 'Final' },
    ],
    standings: {},
  },
  ncaam: {
    path: 'basketball/mens-college-basketball', web: 'mens-college-basketball', college: true,
    teams: {
      DUKE: ['150', 'Duke Blue Devils', 'Duke', '15-2', 3],
      UNC: ['153', 'North Carolina Tar Heels', 'North Carolina', '13-4', 12],
      KU: ['2305', 'Kansas Jayhawks', 'Kansas', '14-3', 7],
      HOU: ['248', 'Houston Cougars', 'Houston', '15-2', 5],
      ARMY: ['349', 'Army Black Knights', 'Army', '8-9'],
      NAVY: ['2426', 'Navy Midshipmen', 'Navy', '9-8'],
    },
    games: [
      { id: '9201', day: '2026-01-15', time: '19:00', away: 'UNC', home: 'DUKE', state: 'post', score: [70, 78], lines: [[33, 37], [40, 38]], status: 'Final' },
      { id: '9203', day: '2026-01-15', time: '20:00', away: 'ARMY', home: 'NAVY', state: 'pre', status: '1/15 - 8:00 PM EST' },
      { id: '9202', day: '2026-01-15', time: '21:00', away: 'KU', home: 'HOU', state: 'pre', status: '1/15 - 9:00 PM EST' },
    ],
    standings: {
      '': { 'Atlantic Coast Conference': ['DUKE', 'UNC'], 'Big 12 Conference': ['HOU', 'KU'], 'Patriot League': ['NAVY', 'ARMY'] },
    },
  },
  eredivisie: {
    path: 'soccer/ned.1', web: 'soccer',
    teams: {
      AJA: ['139', 'Ajax Amsterdam', 'Ajax', '10-3-2'],
      PSV: ['148', 'PSV Eindhoven', 'PSV', '12-1-2'],
      FEY: ['142', 'Feyenoord Rotterdam', 'Feyenoord', '9-4-2'],
    },
    games: [
      { id: '9301', day: '2026-01-15', time: '14:30', away: 'AJA', home: 'PSV', state: 'post', score: [1, 2], lines: [[0, 1], [1, 1]], status: 'FT' },
      { id: '9302', day: '2026-01-17', time: '15:00', away: 'AJA', home: 'FEY', state: 'pre', status: '1/17 - 3:00 PM EST' },
    ],
    standings: {
      '': { Eredivisie: ['PSV', 'AJA', 'FEY'] },
    },
  },
};
const LEAGUE_BY_PATH = Object.fromEntries(Object.entries(WORLD).map(([id, w]) => [w.path, id]));

/** NHL games (kept for convenience: most tests are about the default league). */
export const GAMES = WORLD.nhl.games;

const isoOf = (g) => new Date(`${g.day}T${g.time}:00-05:00`).toISOString();

function competitor(lg, abbr, homeAway, g, idx) {
  const [id, displayName, short, record, rank] = WORLD[lg].teams[abbr];
  const c = {
    id, homeAway,
    team: { id, abbreviation: abbr, displayName, shortDisplayName: short },
    records: [{ type: 'total', name: 'overall', summary: record }],
    curatedRank: { current: rank || 99 },
  };
  if (g.score && g.state !== 'pre') {
    c.score = String(g.score[idx]);
    c.winner = g.state === 'post' && g.score[idx] > g.score[1 - idx];
    c.linescores = (g.lines ? g.lines[idx] : []).map((v) => ({ value: v, displayValue: String(v) }));
    c.leaders = [{ shortDisplayName: 'PTS', leaders: [{ displayValue: '2', athlete: { id: `${id}01`, shortName: `${abbr} Leader` } }] }];
  }
  if (g.state === 'pre') c.probables = [{ shortDisplayName: 'Starter', athlete: { id: `${id}99`, shortName: `${abbr} Goalie` } }];
  return c;
}

export function espnEvent(g, lg = 'nhl') {
  const date = isoOf(g);
  const T = WORLD[lg].teams;
  return {
    id: g.id,
    date,
    name: `${T[g.away][1]} at ${T[g.home][1]}`,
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
      competitors: [competitor(lg, g.home, 'home', g, 1), competitor(lg, g.away, 'away', g, 0)],
      venue: { fullName: `${T[g.home][2]} Arena`, address: { city: 'Testville' } },
      broadcasts: [{ names: ['ESPN+'] }],
      odds: g.odds ? [g.odds] : undefined,
      notes: [],
      highlights: g.state === 'post' ? [{ headline: 'Game Highlights', links: { web: { href: `https://www.espn.com/video/clip/_/id/${g.id}/game-highlights` } } }] : [],
    }],
  };
}

const idOf = (lg, abbr) => WORLD[lg].teams[abbr][0];

export function scoreboard(ymd, lg = 'nhl') {
  return { events: WORLD[lg].games.filter((g) => g.day.replace(/-/g, '') === ymd).map((g) => espnEvent(g, lg)) };
}

export function teamSchedule(teamId, lg = 'nhl') {
  return { events: WORLD[lg].games.filter((g) => idOf(lg, g.away) === teamId || idOf(lg, g.home) === teamId).map((g) => espnEvent(g, lg)) };
}

/** The season and its parts, as ESPN lists them beside the standings. The frozen clock (Jan 15 2026) is mid regular season. */
function seasonsOf() {
  const part = (id, name, startDate, endDate) => ({ id, name, startDate, endDate });
  return [{
    year: 2026, displayName: '2025-26', startDate: '2025-09-15T07:00Z', endDate: '2026-09-15T06:59Z',
    types: [part('1', 'Preseason', '2025-09-15T07:00Z', '2025-10-07T06:59Z'), part('2', 'Regular Season', '2025-10-07T07:00Z', '2026-04-18T06:59Z'),
      part('3', 'Postseason', '2026-04-18T07:00Z', '2026-07-01T06:59Z'), part('4', 'Off Season', '2026-07-01T07:00Z', '2026-09-15T06:59Z')],
  }];
}

export function standings(lg = 'nhl') {
  return { ...tables(lg), seasons: seasonsOf() };
}

function tables(lg) {
  const W = WORLD[lg];
  const stat = (name, value, displayValue = String(value)) => ({ name, type: name.toLowerCase(), value, displayValue });
  const entry = (abbr, i, seedBase = 0) => {
    const [id, displayName, , record] = W.teams[abbr];
    const [w, l, o = 0] = record.split('-').map(Number);
    const gp = w + l + o;
    const stats = [
      stat('gamesPlayed', gp), stat('wins', w), stat('losses', l), stat('otLosses', o), stat('ties', 0),
      stat('points', 2 * w + o), stat('regWins', w - 2), stat('pointDifferential', 20 - 3 * i, `${20 - 3 * i > 0 ? '+' : ''}${20 - 3 * i}`),
      stat('winPercent', w / gp, (w / gp).toFixed(3).replace(/^0/, '')), stat('gamesBehind', i, i ? String(i) : '-'),
      stat('streak', 2, 'W2'), stat('playoffSeed', seedBase + i + 1),
      stat('pointsFor', 120 - i, String(120 - i)), stat('pointsAgainst', 100 + i, String(100 + i)),
      stat('Home', 0, `${w - 3}-${l - 1}`), stat('Road', 0, '3-1'), stat('Last Ten Games', 0, '6-4'),
    ];
    if (W.college) stats.push({ type: 'total', summary: record, displayValue: record }, { type: 'vsconf', summary: '5-1', displayValue: '5-1' });
    // The first three teams in each group are in a playoff spot, as ESPN marks them.
    return { team: { id, abbreviation: abbr, displayName }, stats, ...(i < 3 && !W.college ? { note: { color: '#81D6AC', description: 'Clinched Playoff Berth', rank: i + 1 } } : {}) };
  };
  const div = (name, abbrs, seedBase = 0) => ({ name, standings: { entries: abbrs.map((a, i) => entry(a, i, seedBase)) } });
  const confs = Object.entries(W.standings);
  if (confs.length === 1 && confs[0][0] === '') return { children: Object.entries(confs[0][1]).map(([n, a]) => div(n, a)) };
  return {
    children: confs.map(([conf, divs]) => ({
      name: conf, abbreviation: conf.split(' ')[0].replace('ern', ''),
      children: Object.entries(divs).map(([n, a], k, all) => div(n, a, all.slice(k + 1).reduce((t, [, x]) => t + x.length, 0))), // seeds run across the whole conference, as ESPN's do (the later divisions here hold the better seeds)
    })),
  };
}

export const PLAYERS = {
  nhl: [
    { id: '5001', name: 'Sam Skater', jersey: '11', pos: 'C', group: 'Centers' },
    { id: '5002', name: 'Wes Winger', jersey: '19', pos: 'LW', group: 'Wings' },
    { id: '5003', name: 'Dee Fender', jersey: '8', pos: 'D', group: 'Defense' },
    { id: '5004', name: 'Gil Keeper', jersey: '31', pos: 'G', group: 'Goalies' },
  ],
  other: [
    { id: '6001', name: 'Bo Baller', jersey: '0', pos: 'G', group: '' },
    { id: '6002', name: 'Fay Forward', jersey: '7', pos: 'F', group: '' },
  ],
};

// One hurt player per roster, as ESPN reports them: the roster has only the status and date, the player and game feeds say more.
const INJURED = { 5002: 'Injured Reserve', 6002: 'Day-To-Day' };
const injuries = (id) => (INJURED[id] ? [{ status: INJURED[id], date: '2026-01-14T18:00Z', shortComment: 'Hurt a knee in practice and will be re-evaluated next week.', details: { type: 'Knee', location: 'Leg', detail: 'Sprain', side: 'Left', returnDate: '2026-02-01' } }] : []);
// ESPN lists a contract per player. Only the NFL's and NBA's are current; the NHL one here stands for the old figures it sends elsewhere.
const CONTRACTS = { 5001: { salary: 500000, season: { year: 2015 }, active: true }, 6001: { salary: 12428571, yearsRemaining: 2, season: { year: 2026 }, active: true } };

export function roster(teamId, lg = 'nhl') {
  const list = PLAYERS[lg] || PLAYERS.other;
  const athlete = (p) => ({
    id: p.id, displayName: p.name, fullName: p.name, jersey: p.jersey,
    position: { abbreviation: p.pos }, headshot: { href: `https://a.espncdn.com/i/headshots/players/full/${p.id}.png` },
    injuries: injuries(p.id).map(({ status, date }) => ({ status, date })), contract: CONTRACTS[p.id],
  });
  if (lg !== 'nhl') return { season: { year: 2026 }, team: { id: teamId }, athletes: list.map(athlete) }; // flat list, like ESPN's basketball rosters
  const groups = {};
  list.forEach((p) => (groups[p.group] = groups[p.group] || []).push(athlete(p)));
  return { season: { year: 2026 }, team: { id: teamId }, athletes: Object.entries(groups).map(([position, items]) => ({ position, items })) };
}

const NAMES = { GP: 'Games Played', G: 'Goals', A: 'Assists', PTS: 'Points', S: 'Shots', 'TOI/G': 'Time On Ice Per Game' };

export function playerOverview(playerId) {
  const nhl = PLAYERS.nhl.find((p) => p.id === playerId);
  const goalie = nhl && nhl.pos === 'G';
  let labels, stats, logLabels, logStats;
  if (!nhl) {
    labels = ['GP', 'PTS', 'REB', 'AST', 'FG%']; stats = ['40', '24.1', '6.2', '5.5', '47.9'];
    logLabels = ['MIN', 'PTS', 'REB', 'AST']; logStats = ['34', '28', '7', '6'];
  } else if (goalie) {
    labels = ['GP', 'WINS', 'L', 'GAA', 'SV%']; stats = ['30', '18', '9', '2.61', '.912'];
    logLabels = ['SA', 'GA', 'SV', 'SV%']; logStats = ['30', '1', '29', '.967'];
  } else {
    labels = ['GP', 'G', 'A', 'PTS', '+/-']; stats = ['44', '18', '22', '40', '+6'];
    logLabels = ['G', 'A', 'S', 'TOI/G']; logStats = ['1', '2', '4', '18:30'];
  }
  return {
    nextGame: nhl ? { league: { events: [{ id: '9005', date: isoOf(GAMES[4]), competitors: [{ id: '29', homeAway: 'home', displayName: 'Columbus Blue Jackets' }, { id: '16', homeAway: 'away', displayName: 'Pittsburgh Penguins' }] }] } } : undefined,
    statistics: { labels, displayNames: labels.map((l) => NAMES[l] || l), splits: [{ displayName: 'Regular Season', stats }] },
    gameLog: {
      events: { 9003: { opponent: { abbreviation: 'NYR' }, atVs: '@', gameResult: 'W', score: '4-1', gameDate: isoOf(GAMES[2]) } },
      statistics: [{ labels: logLabels, displayNames: logLabels.map((l) => NAMES[l] || l), events: [{ eventId: '9003', stats: logStats }] }],
    },
  };
}

export function playerSplits() {
  const split = (displayName, stats) => ({ displayName, stats });
  return { labels: ['GP', 'PTS'], splitCategories: [{ displayName: 'split', splits: [split('All Splits', ['40', '24.1']), split('Home', ['20', '26.0']), split('Road', ['20', '22.2']), split('Wins', ['25', '27.0'])] }, { displayName: 'Day', splits: [split('Monday', ['5', '20.0'])] }] };
}

/** ESPN's list of every team's stats, with each one's place in the league. */
export function teamStats(lg) {
  const names = { offensive: ['avgPoints', 'fieldGoalPct', 'avgGoals', 'powerPlayPct'], defensive: ['avgGoalsAgainst'], general: ['avgRebounds'] };
  const cats = (i) => [
    { name: 'offensive', displayName: 'Own Offensive', values: [110 + i, 47.5, 3.25, 21.4], ranks: [String(i + 1), '12', '3', '9'] },
    { name: 'offensive', displayName: 'Opponent Offensive', values: [104 + i, 45, 2.5, 19], ranks: ['22', '7', '4', '5'] },
    { name: 'defensive', displayName: 'Own Defensive', values: [2.9], ranks: ['15'] },
    { name: 'general', displayName: 'Own General', values: [44.2], ranks: ['8'] },
  ];
  return { requestedSeason: { year: 2026 }, categories: Object.entries(names).map(([name, n]) => ({ name, names: n })), teams: Object.values(WORLD[lg].teams).map(([id], i) => ({ team: { id }, categories: cats(i) })) };
}

export function transactions(teamId) {
  return { transactions: [{ date: '2026-01-12T08:00Z', description: 'Signed F Test Signing to a one-year contract.' }, { date: '2026-01-14T08:00Z', description: `Placed F Test Winger of team ${teamId} on injured reserve.` }] };
}

export function scorers() {
  const row = (id, name, value) => ({ value, athlete: { id, displayName: name, team: { id: '359' } } });
  return { stats: [{ name: 'goalsLeaders', displayName: 'Goals', abbreviation: 'G', leaders: [row('1', 'Top Scorer', 15), row('2', 'Next Scorer', 9)] }, { name: 'assistsLeaders', displayName: 'Assists', abbreviation: 'A', leaders: [row('2', 'Next Scorer', 8)] }] };
}

export function playerBio(playerId, lg = 'nhl') {
  const p = (PLAYERS[lg] || PLAYERS.other).find((x) => x.id === playerId) || PLAYERS.nhl.find((x) => x.id === playerId);
  if (!p) return { athlete: {} };
  const team = lg === 'nhl' ? { id: '29', displayName: 'Columbus Blue Jackets' } : { id: Object.values(WORLD[lg].teams)[0][0], displayName: 'Test Team' };
  return { athlete: { statsSummary: { displayName: '2025-26 regular season stats', statistics: [{ shortDisplayName: 'PPG', displayValue: '24.1', rankDisplayValue: '17th' }, { shortDisplayName: 'GP', displayValue: '40' }] }, injuries: p.id === '6002' ? null : injuries(p.id), id: p.id, displayName: p.name, displayJersey: '#' + p.jersey, jersey: p.jersey, position: { abbreviation: p.pos, displayName: p.pos }, team, displayHeight: `6' 1"`, displayWeight: '200 lbs', age: 27, displayBirthPlace: 'Testville, USA', displayDraft: '2018: Rd 1, Pk 5', headshot: { href: `https://a.espncdn.com/i/headshots/players/full/${p.id}.png` } } };
}

export function news(teamId, lg = 'nhl') {
  const tag = `${lg} ${teamId ? `team ${teamId}` : 'league'}`;
  const base = (lg === 'nhl' ? 7000 : lg === 'nba' ? 7100 : 7200) + (teamId ? 10 * (parseInt(teamId, 10) || 0) : 0); // each team has its own stories
  return {
    articles: [
      { id: base + 1, headline: `Top story (${tag})`, published: new Date(NOW - 2 * 3600e3).toISOString(), links: { web: { href: `https://www.espn.com/story/_/id/${base + 1}` } }, images: [{ url: `https://a.espncdn.com/photo/${base + 1}.jpg` }], description: `What happened in the top story (${tag}).` },
      { id: base + 2, headline: `Second story (${tag})`, published: new Date(NOW - 26 * 3600e3).toISOString(), links: { web: { href: `https://www.espn.com/story/_/id/${base + 2}` } }, images: [{ url: `https://espnmedia-cdn.akamaized.net/espn/media/${base + 2}.jpg` }] },
      { id: base + 4, type: 'Media', headline: `Video clip (${tag})`, published: new Date(NOW - 5 * 3600e3).toISOString(), links: { web: { href: `https://www.espn.com/video/clip/_/id/${base + 4}` } }, categories: teamId ? [{ type: 'team', teamId: Number(teamId) }] : [] },
      // A hostile link: the app must drop it rather than render a javascript: URL.
      { id: base + 3, headline: 'Unsafe story', published: new Date(NOW - 3600e3).toISOString(), links: { web: { href: 'javascript:alert(1)' } } },
    ],
  };
}

/** A starting eleven in a 4-2-3-1 (listed out of order, as ESPN does), one man subbed off and one on. */
const SOCCER_SPOTS = ['G', 'CD-L', 'CD-R', 'LB', 'RB', 'AM', 'LM', 'RM', 'F', 'AM-L', 'AM-R'];
function soccerRoster(tid, abbr) {
  const man = (n, pos, starter, extra) => ({ starter, jersey: String(n), position: { abbreviation: pos }, athlete: { id: `${tid}${n}`, displayName: `${abbr} Player ${n}`, lastName: `${abbr}${n}` }, subbedIn: false, subbedOut: false, stats: [['G', n === 9 ? 1 : 0], ['A', 0], ['SHOT', n === 9 ? 3 : 0], ['SOG', n === 9 ? 2 : 0], ['SV', n === 1 ? 4 : 0], ['GA', n === 1 ? 1 : 0]].map(([abbreviation, value]) => ({ abbreviation, value, displayValue: String(value) })), ...extra });
  return { team: { id: tid }, formation: '4-2-3-1', roster: [...SOCCER_SPOTS.map((pos, i) => man(i + 1, pos, true, i === 8 ? { subbedOut: true } : {})), man(12, 'SUB', false), man(13, 'SUB', false, { subbedIn: true })] };
}
/** A batting order, with a pinch hitter in the third spot. */
function baseballRoster(tid, abbr) {
  const man = (order, n, pos, starter) => ({ starter, batOrder: order, position: { abbreviation: pos }, subbedIn: false, subbedOut: false, athlete: { id: `${tid}${n}`, displayName: `${abbr} Batter ${n}`, lastName: `Batter ${n}` } });
  return { team: { id: tid }, roster: [...['CF', 'SS', 'RF', 'DH', '1B', '3B', 'LF', '2B', 'C'].map((pos, i) => man(i + 1, i + 1, pos, true)), man(3, 10, 'PH', false)] };
}
/** Five results, listed oldest first. */
function lastFive(tid, oppId, oppAbbr) {
  return { team: { id: tid }, events: ['W', 'L', 'W', 'W', 'L'].map((result, i) => ({ id: `88${i}`, atVs: i % 2 ? '@' : 'vs', gameDate: `2026-01-0${i + 1}T00:00Z`, gameResult: result, homeTeamId: i % 2 ? oppId : tid, awayTeamId: i % 2 ? tid : oppId, homeTeamScore: String((result === 'W') === !(i % 2) ? 3 : 1), awayTeamScore: String((result === 'W') === !(i % 2) ? 1 : 3), leagueAbbreviation: 'Cup', opponent: { id: oppId, abbreviation: oppAbbr } })) };
}

export function summary(gameId, lg = 'nhl') {
  const g = WORLD[lg].games.find((x) => x.id === gameId);
  if (!g) return null;
  const [awayId, homeId] = [idOf(lg, g.away), idOf(lg, g.home)];
  const plays = [];
  if (lg === 'nhl' && g.score && g.state !== 'pre') {
    let a = 0, h = 0;
    const goals = [...Array(g.score[0]).fill('away'), ...Array(g.score[1]).fill('home')];
    goals.forEach((side, i) => {
      side === 'away' ? a++ : h++;
      plays.push({
        scoringPlay: true, period: { number: (i % 3) + 1, displayValue: `${(i % 3) + 1}${['st', 'nd', 'rd'][i % 3]} Period` }, clock: { displayValue: `${10 + i}:00` },
        text: `Goal ${i + 1} by ${side === 'away' ? g.away : g.home}`, team: { id: side === 'away' ? awayId : homeId },
        awayScore: a, homeScore: h,
      });
    });
  }
  // Charted shots (ESPN's rink coordinates; the home team attacks the other way in the 2nd period, so the page must turn them).
  if (lg === 'nhl' && g.state === 'post') {
    [['Shot', awayId, 1, 55, -10], ['Shot', awayId, 1, 70, 12], ['Missed', awayId, 2, -60, 20], ['Goal', awayId, 3, 80, 2], ['Shot', homeId, 1, -50, 5], ['Missed', homeId, 2, 65, -18], ['Shot', homeId, 3, -75, -8], ['Blocked', homeId, 3, 30, 4], ['Shot', awayId, 2, 60, 5], ['Shot', awayId, 3, 40, -20], ['Shot', homeId, 2, -70, 10], ['Shot', homeId, 3, -30, 25]].forEach(([type, tid, n, x, y], i) => {
      plays.push({ id: `s${i}`, type: { text: type }, period: { number: n, displayValue: `${n}${['st', 'nd', 'rd'][n - 1]}` }, clock: { displayValue: `${5 + i}:00` }, text: `${type} ${i}`, scoringPlay: false, team: { id: tid }, coordinate: { x, y }, participants: [{ athlete: { displayName: `Shooter ${i}` } }] });
    });
  }
  // Everyday plays between the goals, enough that the page has to cut the list (the last 25 show first).
  if (lg === 'nhl' && g.state === 'in') {
    const quiet = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}`, period: { number: 1 + (i % 2), displayValue: `${1 + (i % 2)}${['st', 'nd'][i % 2]} Period` }, clock: { displayValue: `${19 - (i % 19)}:00` }, text: `Hit number ${i + 1}`, team: { id: awayId } }));
    plays.unshift(...quiet);
  }
  const stars = lg === 'nhl' && g.state === 'post'
    ? [{ name: 'firstStar', displayName: 'First Star', athlete: { displayName: 'Star Player' }, team: { id: homeId } }]
    : [];
  // The header carries the same competitors the scoreboard does, plus a box score, leaders and venue details.
  const ev = espnEvent(g, lg).competitions[0];
  const player = (n, base) => ({ athlete: { id: `${base}0${n}`, displayName: `Player ${n}`, shortName: `P. ${n}`, position: { abbreviation: 'F' }, jersey: String(n) }, stats: ['1', '2', '3'] });
  const players = [[g.away, awayId], [g.home, homeId]].map(([abbr, tid]) => ({
    team: { id: tid, abbreviation: abbr },
    statistics: [{ name: lg === 'nhl' ? 'forwards' : '', labels: ['G', 'A', 'S'], descriptions: ['Total goals scored.', 'Total goal assists.', 'Total shots.'], totals: ['1', '2', '3'], athletes: [player(1, tid), player(2, tid)] }],
  }));
  const teams = [[g.away, awayId], [g.home, homeId]].map(([abbr, tid], i) => ({
    team: { id: tid, abbreviation: abbr },
    statistics: [{ name: 'shots', label: 'Shots', displayValue: String(20 + i) }, { name: 'hits', label: 'Hits', displayValue: String(10 + i) }],
  }));
  const ledger = [[g.away, awayId], [g.home, homeId]].map(([abbr, tid]) => ({
    team: { id: tid, abbreviation: abbr },
    leaders: [{ name: 'points', displayName: 'Points', leaders: [{ displayValue: '2', athlete: { id: `${tid}01`, displayName: `${abbr} Leader`, shortName: `${abbr} Leader`, position: { abbreviation: 'F' } } }] }],
  }));
  // A basketball game in progress carries a win-probability line (home team's chance after each play), with a big swing in the 2nd quarter.
  const winprobability = [];
  if (lg === 'nba' && g.state !== 'pre') {
    const home = [0.5, 0.52, 0.55, 0.6, 0.58, 0.25, 0.2, 0.3, 0.45, 0.55, 0.62, 0.7];
    home.forEach((p, i) => {
      const n = 1 + Math.floor(i / 4);
      plays.push({ id: `w${i}`, period: { number: n, displayValue: `${n}${['st', 'nd', 'rd'][n - 1]} Quarter` }, clock: { displayValue: `${11 - i}:00` }, text: i === 5 ? 'Big three-pointer ties it up' : `Play ${i}`, scoringPlay: false, team: { id: awayId } });
      winprobability.push({ homeWinPercentage: p, tiePercentage: 0, playId: `w${i}` });
    });
  }
  const sides = [[g.away, awayId], [g.home, homeId]];
  const lineups = g.state === 'pre' ? null : lg === 'eredivisie' ? sides.map(([abbr, tid]) => soccerRoster(tid, abbr)) : lg === 'mlb' ? sides.map(([abbr, tid]) => baseballRoster(tid, abbr)) : null;
  const preview = g.state !== 'pre' ? {} : {
    lastFiveGames: [lastFive(homeId, awayId, g.away), lastFive(awayId, homeId, g.home)],
    ...(lg === 'nba' ? { predictor: { homeTeam: { id: homeId, gameProjection: '62.4' }, awayTeam: { id: awayId, gameProjection: '37.6' } } } : {}),
  };
  return {
    ...preview,
    ...(lineups ? { rosters: lineups } : {}),
    plays,
    winprobability,
    injuries: [[awayId, lg === 'nhl' ? '5002' : '6002']].map(([team, id]) => ({ team: { id: team }, injuries: injuries(id).map((x) => ({ ...x, athlete: { id, displayName: (PLAYERS[lg] || PLAYERS.other).find((p) => p.id === id).name } })) })),
    header: { id: g.id, competitions: [{ id: g.id, date: ev.date, status: Object.assign({}, ev.status, { featuredAthletes: stars }), competitors: ev.competitors }] },
    boxscore: g.state === 'pre' ? { teams: [], players: [] } : { teams, players },
    article: g.state === 'post' ? { type: 'Recap', headline: `${g.home} finish the job`, description: '— A tidy night at home.', links: { web: { href: `http://www.espn.com/nhl/recap?gameId=${g.id}` } } } : undefined,
    leaders: g.state === 'pre' ? [] : ledger,
    gameInfo: { venue: { fullName: ev.venue.fullName, address: { city: 'Testville' } }, attendance: 12345, officials: [{ displayName: 'Ref One' }] },
    seasonseries: [{ summary: 'Series tied 1-1' }],
    videos: g.state === 'post' ? [{ headline: 'A goal by someone', links: { web: { href: `https://www.espn.com/video/clip/_/id/${g.id}1/a-goal` } } }, { headline: `${g.away} vs. ${g.home}: Game Highlights`, links: { web: { href: `https://www.espn.com/video/clip/_/id/${g.id}/game-highlights` } } }] : [],
  };
}

/** Route any ESPN URL to a fake response. Leagues without fixtures get empty
    data, so the app can add leagues without breaking these tests. */
/** College polls, built from the teams' ranks (AP) plus a second poll in reverse. */
function rankings(lg) {
  const ranked = Object.entries(WORLD[lg].teams).filter(([, t]) => t[4]).sort((a, b) => a[1][4] - b[1][4]);
  const rank = (list, prevShift) => list.map(([abbr, [id, , short, record]], i) => ({
    current: i + 1, previous: i + 1 + prevShift(i), points: 1500 - i * 40, firstPlaceVotes: i ? 0 : 40, recordSummary: record,
    team: { id, abbreviation: abbr, location: short, name: short, nickname: short },
  }));
  return {
    rankings: [
      { name: 'AP Top 25', shortName: 'AP Poll', ranks: rank(ranked, (i) => (i === 0 ? 1 : i === 1 ? -1 : 0)) },
      { name: 'Coaches Poll', shortName: 'Coaches Poll', ranks: rank(ranked.slice().reverse(), () => 0) },
    ],
  };
}

/** A hockey team's players with their season shots. */
function teamShots() {
  const skater = (id, name, shots) => ({ athlete: { id, displayName: name }, statistics: [{ name: 'offensive', stats: [{ name: 'shotsTotal', value: shots }] }] });
  return { requestedSeason: { year: 2026, type: 2 }, results: [{ name: 'team', leaders: [skater('5002', 'Quiet Skater', 41), skater('5003', 'Busy Shooter', 133)] }] };
}

/** Stat leaders: two categories from the league's fake roster. */
function leaders(lg, limit) {
  const list = PLAYERS[lg] || PLAYERS.other;
  const teamId = Object.values(WORLD[lg].teams)[0][0];
  const cat = (name, abbreviation, vals) => ({
    name: name.toLowerCase(), displayName: name, abbreviation,
    leaders: Array.from({ length: Math.min(vals.length, limit) }, (_, i) => list[i % list.length]).map((p, i) => ({ displayValue: String(vals[i]), value: vals[i], athlete: { id: p.id, displayName: p.name, shortName: p.name }, team: { id: teamId } })),
  });
  return { leaders: { categories: [cat('Goals', 'G', [31, 28, 25, 22, 20, 18, 15]), cat('Assists', 'A', [44, 40, 39, 30, 28, 25, 20])] } };
}

/** ESPN's per-athlete statistics list: 60 skaters, best first, 25 a page (the app's way past the top 10). */
function byAthlete(q) {
  const page = +q.get('page') || 1, limit = +q.get('limit') || 25;
  const goalies = q.get('category') === 'goalies';
  const ids = (q.get('position') || '').split(',').filter(Boolean);
  const names = { offensive: ['goals', 'assists'], defensive: ['saves', 'savePct'] };
  // Skaters 1 to 40 play for Columbus and the rest for Boston; every third one is a defenseman.
  const skaters = Array.from({ length: 60 }, (_, i) => ({
    athlete: { id: String(9000 + i), displayName: `Skater ${i + 1}`, shortName: `S ${i + 1}`, teamId: i < 40 ? '29' : '1', position: i % 3 === 2 ? { id: '4', abbreviation: 'D' } : { id: '1', abbreviation: 'C' } },
    categories: [{ name: 'offensive', totals: [String(60 - i), String(70 - i)] }, { name: 'defensive', totals: ['0', '.000'] }],
  }));
  const nets = ['29', '1'].map((teamId, i) => ({
    athlete: { id: String(9900 + i), displayName: `Goalie ${i + 1}`, shortName: `G ${i + 1}`, teamId, position: { id: '5', abbreviation: 'G' } },
    categories: [{ name: 'offensive', totals: ['-', '-'] }, { name: 'defensive', totals: [String(500 - i), `.9${20 - i}`] }],
  }));
  const all = (goalies ? nets : skaters).filter((x) => !ids.length || ids.includes(x.athlete.position.id));
  return {
    pagination: { count: all.length, pages: Math.ceil(all.length / limit), page, limit },
    categories: Object.entries(names).map(([name, n]) => ({ name, names: n })),
    athletes: all.slice((page - 1) * limit, page * limit),
  };
}

/** A player's seasons, and their past teams and awards. */
export function careerStats() {
  return { categories: [{ name: 'career', displayName: 'Career Totals', labels: ['GP', 'W', 'PTS'], displayNames: ['Games Played', 'Wins', 'Points'], statistics: [{ season: { displayName: '2024-25' }, teamId: '29', stats: ['70', '40', '55'] }, { season: { displayName: '2025-26' }, teamId: '29', stats: ['40', '22', '40'] }], totals: ['110', '62', '95'] }] };
}
export function careerBio() {
  return { teamHistory: [{ id: '29', displayName: 'Columbus Blue Jackets', seasons: '2024-CURRENT' }], awards: [{ name: 'Rookie of the Year', displayCount: '1x', seasons: ['2025'] }] };
}

/** ESPN's player search: a few players across leagues (one in a league HomePlate does not cover), filtered by the words. */
const SEARCH_PLAYERS = [
  { id: '1966', displayName: 'LeBron James', league: 'nba', team: '13', position: { abbreviation: 'F', displayName: 'Forward' }, jersey: '23', headshot: { href: 'https://a.espncdn.com/i/headshots/nba/players/full/1966.png' } },
  { id: '3975', displayName: 'Stephen Curry', league: 'nba', team: '99999', position: { abbreviation: 'G', displayName: 'Guard' }, jersey: '30' },
  { id: '5313200', displayName: 'LeBron Thomas', league: 'mens-college-basketball', team: '', position: { abbreviation: 'G' }, jersey: '22', isActive: false },
  { id: '253989', displayName: 'Erling Haaland', league: 'eng.1', team: '', position: { abbreviation: 'F' }, jersey: '9' },
  { id: '1000', displayName: 'LeBron Golfer', league: 'champions-tour', team: '', position: null },
  // The event sports' athletes: filed under a tour, or (MMA) under no league but a default one.
  { id: '101', displayName: 'Scottie Scheffler', league: 'pga', position: null },
  { id: '301', displayName: 'Alpha Main', league: null, defaultLeagueSlug: 'mma', position: null },
  { id: '../evil', displayName: 'LeBron Bad Id', league: 'nba', team: '' },
];
function playerSearch(query) {
  const q = query.toLowerCase();
  return {
    count: 0,
    items: SEARCH_PLAYERS.filter((a) => ` ${a.displayName.toLowerCase()}`.includes(` ${q}`)).map((a) => ({ // like ESPN: the start of a name, so a typo finds nothing
      id: a.id, displayName: a.displayName, type: 'player', league: a.league, defaultLeagueSlug: a.defaultLeagueSlug, position: a.position, jersey: a.jersey, headshot: a.headshot, isActive: a.isActive,
      teamRelationships: a.team ? [{ type: 'team', core: { id: a.team } }] : [],
    })),
  };
}

export function espnRespond(rawUrl) {
  const url = new URL(rawUrl);
  const ok = (body) => ({ status: 200, body });
  const notFound = (why) => ({ status: 404, body: { error: why } });
  const p = url.pathname;
  let m;

  if (p === '/apis/site/v2/sports/racing/f1/scoreboard') return ok(f1Scoreboard());
  if (p === '/apis/v2/sports/racing/f1/standings') return ok(f1Standings());
  const event = eventsRespond(url);
  if (event) return ok(event);

  if ((m = p.match(/^\/apis\/site\/v2\/sports\/([^/]+\/[^/]+)\/(.*)$/))) {
    const lg = LEAGUE_BY_PATH[m[1]];
    const rest = m[2];
    if (rest === 'scoreboard') return ok(lg ? scoreboard(url.searchParams.get('dates') || '', lg) : { events: [] });
    if ((m = rest.match(/^teams\/([^/]+)\/schedule$/))) {
      if (url.searchParams.get('seasontype') === '3') return ok({ events: [] }); // no postseason yet
      return ok(lg ? teamSchedule(m[1], lg) : { events: [] });
    }
    if ((m = rest.match(/^teams\/([^/]+)\/roster$/))) return ok(lg ? roster(m[1], lg) : { athletes: [] });
    if (rest === 'transactions') return ok(lg ? transactions(url.searchParams.get('team')) : { transactions: [] });
    if (rest === 'statistics') return ok(scorers());
    if (rest === 'rankings') return ok(lg && WORLD[lg].college ? rankings(lg) : { rankings: [] });
    if (rest === 'news') return ok(lg ? news(url.searchParams.get('team'), lg) : { articles: [] });
    if (rest === 'summary') {
      const s = lg && summary(url.searchParams.get('event'), lg);
      return s ? ok(s) : notFound('no such game');
    }
  }
  if (/^\/apis\/common\/v3\/sports\/[^/]+\/[^/]+\/statistics\/byathlete$/.test(p)) {
    return ok(byAthlete(url.searchParams));
  }
  if ((m = p.match(/^\/apis\/site\/v3\/sports\/([^/]+\/[^/]+)\/leaders$/))) {
    const lg = LEAGUE_BY_PATH[m[1]];
    return ok(lg ? leaders(lg, +url.searchParams.get('limit') || 5) : { leaders: { categories: [] } });
  }
  if (/^\/apis\/site\/v2\/sports\/hockey\/nhl\/teams\/[^/]+\/athletes\/statistics$/.test(p)) return ok(teamShots());
  if ((m = p.match(/^\/apis\/v2\/sports\/([^/]+\/[^/]+)\/standings$/))) {
    const lg = LEAGUE_BY_PATH[m[1]];
    return ok(lg ? standings(lg) : { children: [] });
  }
  if ((m = p.match(/^\/apis\/common\/v3\/sports\/([^/]+\/[^/]+)\/statistics\/byteam$/))) return LEAGUE_BY_PATH[m[1]] ? ok(teamStats(LEAGUE_BY_PATH[m[1]])) : notFound('no teams');
  if (/^\/apis\/common\/v3\/sports\/[^/]+\/[^/]+\/athletes\/[^/]+\/splits$/.test(p)) return ok(playerSplits());
  if (/^\/apis\/common\/v3\/sports\/[^/]+\/[^/]+\/athletes\/[^/]+\/stats$/.test(p)) return ok(careerStats());
  if (/^\/apis\/common\/v3\/sports\/[^/]+\/[^/]+\/athletes\/[^/]+\/bio$/.test(p)) return ok(careerBio());
  if (p === '/apis/common/v3/search') return ok(playerSearch(url.searchParams.get('query') || ''));
  if ((m = p.match(/^\/apis\/common\/v3\/sports\/[^/]+\/[^/]+\/athletes\/([^/]+)\/overview$/))) return ok(playerOverview(m[1]));
  if ((m = p.match(/^\/apis\/common\/v3\/sports\/([^/]+\/[^/]+)\/athletes\/([^/]+)$/))) return ok(playerBio(m[2], LEAGUE_BY_PATH[m[1]] || 'nhl'));
  return notFound(`no fixture for ${p}`);
}
