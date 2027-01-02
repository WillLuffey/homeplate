// Regenerates js/data/teams.js from ESPN's public feeds.
// Run with Node 18+:  node tools/build-teams.mjs
// The browser can't call ESPN's /teams endpoint (no CORS header), so team names,
// colors, logos and conference/division groups are bundled with the page.
import { writeFile } from 'node:fs/promises';
import { betweenEditions } from './editions.mjs';

const LEAGUES = {
  nfl: 'football/nfl',
  ncaaf: 'football/college-football',
  nba: 'basketball/nba',
  wnba: 'basketball/wnba',
  ncaam: 'basketball/mens-college-basketball',
  ncaaw: 'basketball/womens-college-basketball',
  mlb: 'baseball/mlb',
  nhl: 'hockey/nhl',
  ncaamh: 'hockey/mens-college-hockey',
  ncaawh: 'hockey/womens-college-hockey',
  pll: 'lacrosse/pll',
  nll: 'lacrosse/nll',
  ncaaml: 'lacrosse/mens-college-lacrosse',
  ncaawl: 'lacrosse/womens-college-lacrosse',
  mls: 'soccer/usa.1',
  epl: 'soccer/eng.1',
  laliga: 'soccer/esp.1',
  bundesliga: 'soccer/ger.1',
  seriea: 'soccer/ita.1',
  ligue1: 'soccer/fra.1',
  ucl: 'soccer/uefa.champions',
  nwsl: 'soccer/usa.nwsl',
  ligamx: 'soccer/mex.1',
  eredivisie: 'soccer/ned.1',
  uel: 'soccer/uefa.europa',
  efl: 'soccer/eng.2',
  wc: 'soccer/fifa.world',
  arg: 'soccer/arg.1',
  por: 'soccer/por.1',
  lib: 'soccer/conmebol.libertadores',
};
const SINGLE_TABLE = { ncaawh: 'NCAA', nll: 'NLL', epl: 'Premier League', laliga: 'La Liga', bundesliga: 'Bundesliga', seriea: 'Serie A', ligue1: 'Ligue 1', ucl: 'League phase', nwsl: 'NWSL', ligamx: 'Liga MX', eredivisie: 'Eredivisie', arg: 'Liga Profesional', uel: 'League phase', efl: 'Championship', por: 'Liga Portugal' };
// Leagues made of fixed franchises (an expansion team can be active before ESPN's standings list it).
const FRANCHISE_LEAGUES = ['nfl', 'nba', 'wnba', 'mlb', 'nhl', 'nll', 'mls', 'nwsl'];
// Lists are limited to teams in ESPN's current standings (FBS / Division I for college).
const LOGO_BASE = 'https://a.espncdn.com/i/teamlogos/';

const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};

const shortGroup = (s) => String(s || '')
  .replace(/^American League /, 'AL ').replace(/^National League /, 'NL ')
  .replace(/ Conference$/, '').replace(/ Division$/, '');

// ESPN lists no teams and no tables for college lacrosse, so its schools are the ones in last season's games.
const COLLEGE_LACROSSE = ['ncaaml', 'ncaawl'];
const MIN_GAMES = 5; // a school outside Division I shows up once or twice

async function playedTeams(path) {
  const season = new Date().getFullYear() - (new Date().getMonth() < 5 ? 1 : 0); // the season is over by June
  const found = new Map();
  for (const month of ['01', '02', '03', '04', '05']) {
    const j = await get(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${season}${month}&limit=1000`);
    for (const e of j.events || []) {
      for (const { team: t } of e.competitions[0].competitors) {
        const row = found.get(String(t.id)) || { games: 0, team: t };
        row.games++;
        found.set(String(t.id), row);
      }
    }
  }
  return [...found.values()].filter((x) => x.games >= MIN_GAMES).map(({ team: t }) => ({ team: { ...t, isActive: true, logos: [{ href: t.logo }] } }));
}

// ESPN's lacrosse feed misspells a nickname.
const LACROSSE_NAMES = { ncaaml: { 113: 'Minutemen' }, ncaawl: { 113: 'Minutewomen' } };

// The list bundled now, for a cup between editions (the file sets window.HP).
globalThis.window = globalThis;
await import('../site/js/data/teams.js');
const bundled = globalThis.HP.TEAMDATA;

const out = {};
for (const [id, path] of Object.entries(LEAGUES)) {
  const college = COLLEGE_LACROSSE.includes(id);
  const [teamsJ, standJ] = college ? [{ sports: [{ leagues: [{ teams: await playedTeams(path) }] }] }, {}] : await Promise.all([
    get(`https://site.api.espn.com/apis/site/v2/sports/${path}/teams?limit=1000`),
    get(`https://site.api.espn.com/apis/v2/sports/${path}/standings?level=3`),
  ]);
  if (betweenEditions(id, teamsJ, standJ)) {
    out[id] = bundled[id];
    console.log(id, out[id].length, 'teams (kept: between editions)');
    continue;
  }
  const groupOf = new Map();
  const walk = (n) => {
    (n.standings?.entries || []).forEach((e) => groupOf.set(String(e.team.id), shortGroup(n.name)));
    (n.children || []).forEach(walk);
  };
  walk(standJ);
  const rows = [];
  for (const { team: t } of teamsJ.sports[0].leagues[0].teams) {
    const tid = String(t.id);
    if (!college && !groupOf.has(tid) && !(t.isActive === true && FRANCHISE_LEAGUES.includes(id))) continue; // teams in current standings, plus franchises in a closed league that ESPN marks active but has not put in a table yet (drops defunct franchises)
    if (t.isActive === false) continue;
    const logo = (t.logos?.[0]?.href || '').replace(LOGO_BASE, '');
    rows.push([tid, t.abbreviation || '', t.location || '', LACROSSE_NAMES[id]?.[tid] || t.name || t.shortDisplayName || '',
      (t.color || '').toLowerCase(), (t.alternateColor || '').toLowerCase(), logo, groupOf.get(tid) || (college ? 'Division I' : '')]);
  }
  // ESPN can answer 200 with an empty or half-filled table: never write that over good data.
  const old = (bundled[id] || []).filter(Boolean), had = old.length;
  if (!rows.length || rows.length < had * 0.75) throw new Error(`${id}: only ${rows.length} teams (there were ${had}); nothing was written`);
  if (!college && old.some((r) => r[7]) && !rows.some((r) => r[7])) throw new Error(`${id}: no team has a division or group any more; nothing was written`);
  // A league with one table names its group after the league: ESPN's own label is the season ("2026-27 English Premier League") and goes stale.
  if (SINGLE_TABLE[id] && new Set(rows.map((r) => r[7]).filter(Boolean)).size === 1) rows.forEach((r) => { r[7] = SINGLE_TABLE[id]; }); // teams not in a table yet (empty group) join the one table
  rows.sort((a, b) => `${a[2]} ${a[3]}`.localeCompare(`${b[2]} ${b[3]}`));
  out[id] = rows;
  console.log(id, rows.length, 'teams');
}

// ESPN sends no colors for college hockey, and not all of them for college lacrosse: a school takes the ones it has in the other college sports.
for (const id of ['ncaamh', 'ncaawh', ...COLLEGE_LACROSSE]) {
  for (const row of out[id]) {
    const other = ['ncaaf', 'ncaam', 'ncaaw'].flatMap((x) => out[x]).find((r) => r[0] === row[0] && r[4] && r[4] !== 'null');
    if (other) [row[4], row[5]] = [other[4], row[5] && row[5] !== 'null' ? row[5] : other[5]];
    else if (!row[4] || row[4] === 'null') [row[4], row[5]] = ['', ''];
  }
}

const body = `/* Generated by tools/build-teams.mjs on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand.
   Row: [espnId, abbr, location, name, color, altColor, logoPath, group] */
window.HP = window.HP || {};
HP.TEAMDATA = {
${Object.entries(out).map(([k, rows]) => `  ${k}: [\n${rows.map((r) => '    ' + JSON.stringify(r)).join(',\n')},\n  ]`).join(',\n')},
};
`;
await writeFile(new URL('../site/js/data/teams.js', import.meta.url), body);
console.log('wrote site/js/data/teams.js');
