/* Checks today's real ESPN feeds against what HomePlate expects, so a change
   in ESPN's data format shows up here before visitors see empty widgets.

   Every other test uses the fake feed in tests/fixtures/espn.mjs, and the
   browser tests can't reach ESPN (it refuses headless browsers), so this
   suite calls ESPN from Node through the app's own league code.

   Run: npm run test:espn (needs the network). GitHub Actions runs it daily. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadHP } from '../unit/load.mjs';
import { describeShape } from '../contract/shapes.mjs';
import { betweenEditions } from '../../tools/editions.mjs';

const STATES = ['pre', 'in', 'post', 'postponed'];
let HP;
beforeAll(() => { HP = loadHP(); });

/** What's wrong with a normalized game, as a list of short problems. */
function gameProblems(g, L) {
  const out = [];
  if (!g.id) out.push('no id');
  if (Number.isNaN(Date.parse(g.date))) out.push(`bad date ${g.date}`);
  if (!STATES.includes(g.state)) out.push(`unknown state ${g.state}`);
  if (L.noPlayers ? g.link !== '' : !g.link.startsWith('https://www.espn.com/')) out.push(`bad link ${g.link}`);
  if (!Array.isArray(g.broadcasts)) out.push('no broadcasts list');
  for (const side of ['home', 'away']) {
    const t = g[side];
    if (!t || !t.id || !t.name || !t.abbr) { out.push(`${side} team missing id, name or abbreviation`); continue; }
    if (!Array.isArray(t.linescores)) out.push(`${side} has no line score list`);
    if (g.state === 'post' && t.score == null) out.push(`${side} has no final score`);
    // Pro leagues: every team playing should be one we know, so it can be
    // picked as a favorite (catches new and relocated teams).
    // The PLL's feed also has national teams and all-star sides: ESPN gives them no color, and they are not clubs to follow.
    const visitor = L.id === 'pll' && t.color === '#5b6472';
    if (!L.college && !visitor && !L.teamById(t.id)) out.push(`unknown ${side} team ${t.id} ${t.name}`);
  }
  return out.map((p) => `${L.id} game ${g.id}: ${p}`);
}

/** The raw feed, before the app touches it, against the fields the adapters need (tests/contract/shapes.mjs).
    A failure names the field ESPN changed. The same check runs offline on recorded feeds on every pull request. */
const PATHS = { uel: 'soccer/uefa.europa', efl: 'soccer/eng.2', wc: 'soccer/fifa.world', arg: 'soccer/arg.1', por: 'soccer/por.1', lib: 'soccer/conmebol.libertadores', nfl: 'football/nfl', nba: 'basketball/nba', mlb: 'baseball/mlb', nhl: 'hockey/nhl', wnba: 'basketball/wnba', mls: 'soccer/usa.1', epl: 'soccer/eng.1', laliga: 'soccer/esp.1', bundesliga: 'soccer/ger.1', seriea: 'soccer/ita.1', ligue1: 'soccer/fra.1', ucl: 'soccer/uefa.champions', nwsl: 'soccer/usa.nwsl', ligamx: 'soccer/mex.1', eredivisie: 'soccer/ned.1', ncaaf: 'football/college-football', ncaam: 'basketball/mens-college-basketball', ncaaw: 'basketball/womens-college-basketball', ncaamh: 'hockey/mens-college-hockey', ncaawh: 'hockey/womens-college-hockey', pll: 'lacrosse/pll', nll: 'lacrosse/nll', ncaaml: 'lacrosse/mens-college-lacrosse', ncaawl: 'lacrosse/womens-college-lacrosse' };
const SITE = 'https://site.api.espn.com/apis';
const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

const days = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + from + i); return d; });

describe.each(['nfl', 'nba', 'mlb', 'nhl', 'wnba', 'mls', 'epl', 'laliga', 'bundesliga', 'seriea', 'ligue1', 'ucl', 'nwsl', 'ligamx', 'eredivisie', 'uel', 'efl', 'wc', 'arg', 'por', 'lib', 'ncaaf', 'ncaam', 'ncaaw', 'ncaamh', 'ncaawh', 'pll', 'nll', 'ncaaml', 'ncaawl'])('%s', (id) => {
  const L = () => HP.leagues[id];
  let games = [];

  beforeAll(async () => {
    // A week around today: enough to find finished and upcoming games in season.
    const lists = await Promise.all(days(-3, 3).map((d) => L().scoreboard(d)));
    games = lists.flat();
  });

  it('scoreboard games have the fields the app uses', () => {
    expect(games.flatMap((g) => gameProblems(g, L()))).toEqual([]);
  });

  it('standings fill every column', async () => {
    if (L().noStandings) return; // college lacrosse: ESPN has no tables
    const { groups } = await L().standings();
    expect(groups.length, 'standings groups').toBeGreaterThan(0);
    const rows = groups.flatMap((g) => g.rows);
    expect(rows.every((r) => r.teamId && r.name && r.cells.length === L().standingCols.length)).toBe(true);
    // A column that's empty for every team means ESPN renamed or dropped that
    // stat. Before a season's first game some columns (streak, games behind)
    // are legitimately blank, so only check once some team has a result.
    const started = rows.some((r) => r.cells.some((c) => c !== '' && !/^[-\s.0]*$|^0-0$/.test(c)));
    const empty = L().standingCols.filter((c, i) => rows.every((r) => r.cells[i] === '')).map(([label]) => label);
    if (started) expect(empty, 'standings columns with no data').toEqual([]);
  });

  it('season progress: the season and its dates load', async () => {
    const s = await L().season();
    if (L().sport === 'lacrosse') { // dates come from the days with games: the PLL gives none
      if (s) for (const p of s.phases) expect(p.end, p.kind).toBeGreaterThan(p.start);
      return;
    }
    expect(s && s.phases.length, 'phases').toBeGreaterThan(0);
    for (const p of s.phases) expect(p.end, p.kind).toBeGreaterThan(p.start);
    // Between seasons nothing is running, but a finished season must not be years old.
    expect(Math.max(...s.phases.map((p) => p.end))).toBeGreaterThan(Date.now() - 400 * 86400e3);
  });

  it('news has headlines and links', async () => {
    const news = await L().news();
    expect(news.length).toBeGreaterThan(0);
    for (const a of news) expect(a.url).toMatch(/^https:\/\//);
  });

  it('a team schedule, roster and player load', async () => {
    const team = L().teams.find((t) => games.some((g) => g.home.id === t.id || g.away.id === t.id)) || L().teams[0];
    const sched = await L().teamSchedule(team.id);
    expect(sched.flatMap((g) => gameProblems(g, L())).filter((p) => !/unknown (home|away) team/.test(p))).toEqual([]);
    const roster = await L().roster(team.id);
    if (L().noPlayers) return; // college hockey: no player profiles, and ESPN lists no women's rosters
    expect(roster.length, `${team.name} roster`).toBeGreaterThan(0);
    expect(roster.every((p) => p.id && p.name)).toBe(true);
    const player = await L().player(roster[0].id);
    expect(Array.isArray(player.stats) && Array.isArray(player.games)).toBe(true);
    // How a trade is noticed: ESPN names the team a player on this roster is on.
    if (L().sport !== 'lacrosse' && !['wc', 'ucl', 'uel', 'lib'].includes(id)) expect((await L().playerTeam(roster[0].id)).teamId, `${roster[0].name}'s team`).toBeTruthy();
  });

  it('game details load for a finished game', async () => {
    const done = games.find((g) => g.state === 'post');
    if (!done) return; // off season
    const d = await L().gameDetail(done.id, false);
    expect(Array.isArray(d.goals) && Array.isArray(d.stars)).toBe(true);
  });

  it('rankings and leaders load', async () => {
    const polls = await L().rankings();
    if (L().college) for (const p of polls) expect(p.rows.every((r) => r.rank > 0 && r.teamId && r.name)).toBe(true);
    const leaders = await L().leaders();
    for (const c of leaders) expect(c.rows.every((r) => r.name)).toBe(true);
  });
});

it.each(['nhl', 'nba', 'wnba', 'nfl', 'mlb', 'ncaam', 'ncaaw', 'ncaaf'])('%s stat tables load sorted by the column each tab starts with', async (id) => {
  const L = HP.leagues[id];
  const tables = await Promise.all(Object.keys(L.statGroups).map((g) => L.statTable(g, L.statStart(g), false, 1).then((t) => [g, t])));
  for (const [g, t] of tables) expect(t.cols.map((c) => c.key), `${g} columns`).toContain(L.statStart(g));
});

it.each(['nhl', 'nba', 'wnba', 'nfl', 'mlb', 'ncaam', 'ncaaf'])('%s stat tables narrow to a team and to each position', async (id) => {
  const L = HP.leagues[id];
  const g = Object.keys(L.statGroups).find((x) => L.statPositions(x).all && L.statPositions(x).list.length);
  const start = L.statStart(g);
  const everyone = await L.statTable(g, start, false, 1);
  if (!everyone.rows.length) return; // before a season's first game
  const team = everyone.rows.find((r) => L.teamById(r.teamId)).teamId;
  const mine = await L.statTable(g, start, false, 1, undefined, { team });
  expect(mine.rows.length, 'players on the team').toBeGreaterThan(0);
  expect(mine.rows.every((r) => r.teamId === team)).toBe(true);
  if (L.positionNeedsTeam) return;
  for (const p of L.statPositions(g).list.filter((x) => x.group === g)) {
    const t = await L.statTable(g, start, false, 1, undefined, { pos: p.key });
    expect(t.rows.length, `${p.label} in ${g}`).toBeGreaterThan(0);
  }
});

describe.each(Object.keys(PATHS))('%s raw feeds', (id) => {
  const base = `${SITE}/site/v2/sports/${PATHS[id]}`;
  const L = () => HP.leagues[id];
  const feeds = {
    scoreboard: () => `${base}/scoreboard?dates=${ymd(new Date())}&limit=500`,
    standings: () => `${SITE}/v2/sports/${PATHS[id]}/standings?level=3`,
    news: () => `${base}/news?limit=20`,
    leaders: () => `${SITE}/site/v3/sports/${PATHS[id]}/leaders?limit=5`,
    ...(PATHS[id].startsWith('soccer/') ? { statistics: () => `${base}/statistics` } : {}),
    schedule: () => `${base}/teams/${L().teams[0].id}/schedule`,
    roster: () => `${base}/teams/${L().teams[0].id}/roster`,
  };
  // ESPN has no leaders feed for the big five European leagues (the adapter returns none without asking).
  const NO_LEADERS_FEED = ['epl', 'laliga', 'bundesliga', 'seriea', 'ligue1', 'wc', 'por']; // and these two, where the feed answers 404
  // College hockey has no leaders feed, and a team's roster there is often empty. Lacrosse has neither, and no college tables.
  const notServed = (k) => (k === 'leaders' && NO_LEADERS_FEED.includes(id)) || ((k === 'leaders' || k === 'roster') && ['ncaamh', 'ncaawh', 'pll', 'nll', 'ncaaml', 'ncaawl'].includes(id))
    || (k === 'standings' && ['ncaaml', 'ncaawl'].includes(id));
  it.each(Object.keys(feeds).filter((k) => !notServed(k)))('%s has the fields the app reads', async (kind) => {
    let body = await HP.fetchJSON(feeds[kind](), 30000);
    // Until a new season has results ESPN sends no `stats` at all, so last season's are checked for the fields.
    if (kind === 'statistics' && body.stats === undefined && body.season?.year) {
      body = await HP.fetchJSON(`${feeds[kind]()}?season=${body.season.year - 1}`, 30000);
    }
    expect(describeShape(id, kind, body)).toBe('');
  });
  it('rankings have the fields the app reads', async () => {
    if (!L().college) return;
    expect(describeShape(id, 'rankings', await HP.fetchJSON(`${base}/rankings`))).toBe('');
  });
});

// Many college hockey teams have an empty roster, so a handful are asked and one filled roster is enough.
it('some men\'s college hockey rosters are filled', async () => {
  const L = HP.leagues.ncaamh;
  const rosters = await Promise.all(['213', '130', '135', '103', '2294', '38'].filter((id) => L.teamById(id)).map((id) => L.roster(id)));
  const players = rosters.flat();
  expect(players.length).toBeGreaterThan(0);
  expect(players.every((p) => p.id && p.name)).toBe(true);
});

it('at least two leagues have games this week', async () => {
  const withGames = [];
  for (const id of Object.keys(HP.leagues).filter((x) => !HP.leagues[x].special)) {
    const lists = await Promise.all(days(-3, 3).map((d) => HP.leagues[id].scoreboard(d)));
    if (lists.flat().length) withGames.push(id);
  }
  // Some league is always in season; none at all means the scoreboard feed broke.
  expect(withGames.length, `leagues with games: ${withGames.join(', ')}`).toBeGreaterThanOrEqual(2);
});

// HP.fetchJSON asks site.web first for these and falls back to site.api, which would hide either one breaking, so each is checked directly.
describe.each(['site.api', 'site.web.api'])('%s', (host) => {
  it.each(['site/v2/sports/hockey/nhl/scoreboard', 'v2/sports/hockey/nhl/standings', 'site/v3/sports/hockey/nhl/leaders'])('still serves %s to web pages', async (path) => {
    const res = await fetch(`https://${host}.espn.com/apis/${path}`, { headers: { origin: 'https://homeplate.page' }, signal: AbortSignal.timeout(30000) });
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
  });
});

it('our pro team lists match ESPN', async () => {
  // New, renamed and relocated teams: each must be in js/data/teams.js to be picked as a favorite.
  const FRANCHISE = ['nfl', 'nba', 'wnba', 'mlb', 'nhl', 'nll', 'mls', 'nwsl']; // as in tools/build-teams.mjs
  const diff = [];
  for (const [id, p] of Object.entries(PATHS)) {
    if (HP.leagues[id].college) continue;
    const [j, standJ] = await Promise.all([
      HP.fetchJSON(`https://site.api.espn.com/apis/site/v2/sports/${p}/teams?limit=1000`),
      HP.fetchJSON(`https://site.api.espn.com/apis/v2/sports/${p}/standings?level=3`),
    ]);
    if (betweenEditions(id, j, standJ)) continue; // the bundled list is kept until the new groups are out
    const inStandings = new Set();
    const walk = (n) => { (n.standings?.entries || []).forEach((e) => inStandings.add(String(e.team.id))); (n.children || []).forEach(walk); };
    walk(standJ);
    const espn = j.sports[0].leagues[0].teams.map((x) => x.team).filter((t) => t.isActive !== false && (inStandings.has(String(t.id)) || (t.isActive === true && FRANCHISE.includes(id))));
    const ours = new Set(HP.leagues[id].teams.map((t) => t.id));
    for (const t of espn) if (!ours.has(String(t.id))) diff.push(`${id}: missing ${t.id} ${t.displayName}`);
    const theirs = new Set(espn.map((t) => String(t.id)));
    for (const t of HP.leagues[id].teams) if (!theirs.has(t.id)) diff.push(`${id}: ESPN no longer lists ${t.id} ${t.name}`);
  }
  expect(diff).toEqual([]);
});

// The game page takes shots, plus/minus and penalty minutes leaders from the box score's columns, and before a game from the team's season numbers.
it('nhl: box scores have the S, +/- and PIM columns, and a team has leaders for all three', async () => {
  const L = HP.leagues.nhl;
  const lists = await Promise.all(days(-7, 0).map((d) => L.scoreboard(d)));
  const done = lists.flat().find((g) => g.state === 'post');
  if (done) {
    const d = await L.gameFull(done.id, false);
    // Syncing to a stream needs the time of every play.
    expect(d.timeline.length).toBeGreaterThan(50);
    const labels = d.box.flatMap((t) => t.groups.flatMap((g) => g.labels));
    expect(labels).toContain('S');
    expect(labels).toContain('+/-');
    expect(labels).toContain('PIM');
    // Season totals exist once games have been played.
    const keys = (await L.leaders(done.home.id)).map((c) => c.key);
    expect(keys).toContain('plusMinus');
    expect(keys).toContain('penaltyMinutes');
    expect((await L.shotLeaders(done.home.id))[0].rows[0].name).toBeTruthy();
  }
});

// My players shows a followed player's own numbers from these columns while their game is on (see TODAY_STATS in js/app.js).
it.each([
  ['nhl', ['G', 'A', 'S', 'TOI', 'SV', 'SA', 'GA', 'SV%']],
  ['nba', ['PTS', 'REB', 'AST', 'MIN']],
  ['epl', ['G', 'A', 'SHOT', 'SOG', 'SV', 'GA']],
])('%s: a finished game has the numbers My players shows', async (lg, wanted) => {
  const L = HP.leagues[lg];
  const lists = await Promise.all(days(-7, 0).map((d) => L.scoreboard(d)));
  const done = lists.flat().find((g) => g.state === 'post');
  if (!done) return; // off season
  const d = await L.gameFull(done.id, false);
  const got = new Set(L.sport === 'soccer'
    ? d.lineups.flatMap((t) => [...t.starters, ...t.bench]).flatMap((p) => Object.keys(p.stats))
    : d.box.flatMap((t) => t.groups.flatMap((g) => g.labels)));
  expect(wanted.filter((k) => !got.has(k))).toEqual([]);
});

// Last season's postseason is always complete, so its feeds can be checked any day of the year.
describe.each(['nba', 'nhl', 'mlb', 'wnba', 'mls'])('%s playoff series', (id) => {
  it('read back from last season, round by round', async () => {
    const L = HP.leagues[id];
    const { season } = await L.standings();
    const series = await L.playoffs(season - 1);
    expect(series.length, 'series').toBeGreaterThan(4);
    const last = series[series.length - 1];
    expect(last.games.some((g) => g.state === 'post' && (g.home.winner || g.away.winner)), 'a winner in the last round').toBe(true);
  });
});

describe.each(['ncaam', 'ncaaw'])('%s tournament', (id) => {
  it('reads back last season\'s bracket with regions and seeds', async () => {
    const L = HP.leagues[id];
    const { season } = await L.standings();
    const rounds = await L.playoffs(season - 1);
    const games = rounds.flatMap((r) => r.games);
    expect(games.length, 'tournament games').toBeGreaterThan(60);
    expect(new Set(games.map((g) => g.region).filter(Boolean)).size, 'regions').toBe(4);
    expect(rounds.every((r) => r.games.length), 'every round').toBe(true);
    expect(rounds[1].games.every((g) => g.home.rank && g.away.rank), 'seeds in the first round').toBe(true);
  });
});
