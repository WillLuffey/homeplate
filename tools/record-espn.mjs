/* Records real ESPN responses into tests/contract/recorded/ for the contract tests.

     npm run record:espn            all leagues
     npm run record:espn -- nhl nba only those leagues

   Needs the network (behind a proxy, set NODE_USE_ENV_PROXY=1). Each response is trimmed so
   the files stay small: long lists keep their first few items and fields the app never
   reads (calendars, link tables) are dropped, but everything the adapters read is kept
   exactly as ESPN sent it. Re-record when ESPN changes a feed on purpose, review the diff
   (it is the format change), and update tests/contract/shapes.mjs to match. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../tests/contract/recorded');
const LEAGUES = {
  nfl: { path: 'football/nfl' }, nba: { path: 'basketball/nba' }, mlb: { path: 'baseball/mlb' }, nhl: { path: 'hockey/nhl' },
  wnba: { path: 'basketball/wnba' }, mls: { path: 'soccer/usa.1' },
  epl: { path: 'soccer/eng.1' }, laliga: { path: 'soccer/esp.1' }, bundesliga: { path: 'soccer/ger.1' }, seriea: { path: 'soccer/ita.1' },
  ligue1: { path: 'soccer/fra.1' }, ucl: { path: 'soccer/uefa.champions' }, nwsl: { path: 'soccer/usa.nwsl' }, ligamx: { path: 'soccer/mex.1' }, eredivisie: { path: 'soccer/ned.1' },
  uel: { path: 'soccer/uefa.europa' }, efl: { path: 'soccer/eng.2' }, wc: { path: 'soccer/fifa.world' }, arg: { path: 'soccer/arg.1' }, por: { path: 'soccer/por.1' }, lib: { path: 'soccer/conmebol.libertadores' },
  ncaaf: { path: 'football/college-football', college: true, groups: 80 },
  ncaam: { path: 'basketball/mens-college-basketball', college: true, groups: 50 },
  ncaaw: { path: 'basketball/womens-college-basketball', college: true, groups: 50 },
  ncaamh: { path: 'hockey/mens-college-hockey', college: true },
  ncaawh: { path: 'hockey/womens-college-hockey', college: true },
  // The PLL's scoreboard also has national teams and all-star sides, which have no colors: a club game is wanted.
  pll: { path: 'lacrosse/pll', only: (e) => e.competitions[0].competitors.every((c) => c.team.color) },
  nll: { path: 'lacrosse/nll' },
  ncaaml: { path: 'lacrosse/mens-college-lacrosse', college: true },
  ncaawl: { path: 'lacrosse/womens-college-lacrosse', college: true },
};
const SITE = 'https://site.api.espn.com/apis';
const WEB = 'https://site.web.api.espn.com/apis';

/** How many items of a list to keep, by the name of the key that holds it. Lists not named here are kept whole. */
const CAPS = { events: 2, entries: 3, children: 2, articles: 3, ranks: 5, rankings: 2, categories: 4, leaders: 3, athletes: 3, items: 3, scoringPlays: 6, keyEvents: 6, winprobability: 6, videos: 2, statistics: 4, teams: 2, previous: 3, splits: 2, odds: 1, notes: 1, broadcasts: 2, geoBroadcasts: 2, records: 3, probables: 2, seasonseries: 1 };
const DROP = new Set(['calendar', 'leagues', 'headlines', 'tickets', 'alternateIds', 'format', 'franchise', 'logos', 'uid', 'guid', '$ref', 'highlights', 'news', 'rotowire', 'fantasy', 'nextGame', 'seasons']);

function trim(v, key = '', inArticle = false) {
  if (Array.isArray(v)) return v.slice(0, CAPS[key] || Infinity).map((x) => trim(x, key, inArticle || key === 'articles'));
  if (!v || typeof v !== 'object') return typeof v === 'string' && v.length > 400 ? v.slice(0, 400) : v;
  const o = {};
  // A standings stat: only the fields the adapters read.
  if (key === 'stats' && 'displayValue' in v && 'name' in v) return Object.fromEntries(['name', 'type', 'displayValue', 'summary', 'value'].filter((k) => k in v).map((k) => [k, v[k]]));
  for (const [k, x] of Object.entries(v)) {
    if (DROP.has(k) || (typeof x === 'string' && x.includes('.espn.pvt'))) continue; // ESPN's private reference links
    if (k === 'links' && !inArticle) continue; // event and team link tables; news keeps its links
    o[k] = trim(x, k, inArticle);
  }
  return o;
}

async function get(url, tries = 6) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw new Error(`${url}: ${e.message}`, { cause: e });
      await new Promise((ok) => setTimeout(ok, 1500 * i));
    }
  }
}

const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; // local day, as the app and the daily check ask for it
let target = OUT; // the folder being written: a league's temporary folder until all its feeds are in
const save = (lg, kind, body) => {
  const file = path.join(target, lg, `${kind}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(trim(body), null, 1) + '\n');
};

/** The most recent day with a finished game (ESPN answers one day per request, so look back in small batches). Returns the raw scoreboard. */
async function findScoreboard(L) {
  const day = (back) => get(`${SITE}/site/v2/sports/${L.path}/scoreboard?dates=${ymd(new Date(Date.now() - back * 864e5))}&limit=500${L.groups ? `&groups=${L.groups}` : ''}`);
  const rank = (e) => ({ post: 0, in: 1, pre: 2 }[e.status && e.status.type && e.status.type.state] ?? 3);
  for (let back = 0; back <= 330; back += 6) {
    const days = await Promise.all(Array.from({ length: 6 }, (_, i) => day(back + i)));
    // Several days of the batch may have games: take the newest day that has a finished one.
    const wanted = (j) => (j && j.events || []).filter(L.only || (() => true));
    const hit = days.find((j) => wanted(j).some((e) => rank(e) === 0));
    if (hit) { hit.events = wanted(hit); hit.events = hit.events.slice().sort((a, b) => rank(a) - rank(b)); return hit; }
  }
  return null;
}

const wanted = process.argv.slice(2);
const ids = wanted.length ? wanted : Object.keys(LEAGUES);
fs.mkdirSync(OUT, { recursive: true });
const manifest = fs.existsSync(path.join(OUT, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8')) : { leagues: {} };

for (const lg of ids) {
  const L = LEAGUES[lg];
  if (!L) throw new Error(`unknown league ${lg}`);
  const info = {};
  // Write into a scratch folder and swap it in when every feed of the league succeeded, so a failure
  // halfway never leaves a mix of old and new files (or a manifest that names a different team).
  target = path.join(OUT, '.tmp');
  fs.rmSync(target, { recursive: true, force: true });
  const sb = await findScoreboard(L);
  if (!sb) { console.log(`${lg}: no games found, skipped`); continue; }
  const first = sb.events[0], home = first.competitions[0].competitors.find((c) => c.homeAway === 'home') || first.competitions[0].competitors[0];
  const teamId = String(home.team.id);
  info.teamId = teamId;
  info.gameId = String(first.id);
  save(lg, 'scoreboard', sb);

  const sched = await get(`${SITE}/site/v2/sports/${L.path}/teams/${teamId}/schedule`);
  if (sched) save(lg, 'schedule', sched);
  const st = await get(`${SITE}/v2/sports/${L.path}/standings?level=3`);
  if (st) save(lg, 'standings', st);
  const news = await get(`${SITE}/site/v2/sports/${L.path}/news?limit=20`);
  if (news) save(lg, 'news', news);
  const lacrosse = L.path.startsWith('lacrosse/'); // no leaders (ESPN answers 400), rosters or players
  const leaders = lacrosse ? null : await get(`${SITE}/site/v3/sports/${L.path}/leaders?limit=5`);
  save(lg, 'leaders', leaders || {}); // a league whose feed answers 404 has no leaders: recorded as an empty answer, which the app treats as none
  if (L.path.startsWith('soccer/')) { const s = await get(`${SITE}/site/v2/sports/${L.path}/statistics`); if (s) save(lg, 'statistics', s); } // the top scorers
  if (L.college) { const r = await get(`${SITE}/site/v2/sports/${L.path}/rankings`); if (r) save(lg, 'rankings', r); }
  const roster = lacrosse ? null : await get(`${SITE}/site/v2/sports/${L.path}/teams/${teamId}/roster`);
  if (roster) {
    save(lg, 'roster', roster);
    // The first player with a season stat line (rookies and injured players may have none).
    const players = roster.athletes.flatMap((g) => g.items || [g]).slice(0, 15);
    for (const a of players) {
      const p = await get(`${WEB}/common/v3/sports/${L.path}/athletes/${a.id}/overview`);
      if (!p || !p.statistics || !(p.statistics.splits || []).length) continue;
      const log = p.gameLog;
      if (log && log.events) { const keep = ((log.statistics && log.statistics[0] && log.statistics[0].events) || []).slice(0, 2).map((e) => e.eventId); log.events = Object.fromEntries(keep.map((k) => [k, log.events[k]]).filter(([, v]) => v)); }
      info.playerId = String(a.id);
      save(lg, 'player', { statistics: p.statistics, gameLog: log });
      break;
    }
  }
  const sum = await get(`${SITE}/site/v2/sports/${L.path}/summary?event=${info.gameId}`);
  if (sum) {
    const plays = Array.isArray(sum.plays)
      ? [...sum.plays.filter((p) => p.scoringPlay).slice(0, 6), ...sum.plays.filter((p) => !p.scoringPlay && p.coordinate).slice(0, 4)]
      : undefined;
    const keep = { header: sum.header, seasonseries: sum.seasonseries, scoringPlays: sum.scoringPlays, keyEvents: sum.keyEvents, winprobability: sum.winprobability, boxscore: sum.boxscore, gameInfo: sum.gameInfo, predictor: sum.predictor, lastFiveGames: sum.lastFiveGames,
      // Lineups carry a long stat line for every player, which the app does not read.
      rosters: sum.rosters && sum.rosters.map((r) => ({ ...r, roster: (r.roster || []).map(({ stats, plays, ...p }) => p) })), videos: sum.videos, drives: sum.drives, plays: plays && plays.length ? plays : undefined };
    save(lg, 'summary', keep);
  }
  fs.rmSync(path.join(OUT, lg), { recursive: true, force: true });
  fs.renameSync(path.join(target, lg), path.join(OUT, lg));
  fs.rmSync(target, { recursive: true, force: true });
  manifest.leagues[lg] = info;
  manifest.recordedAt = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
  console.log(`${lg}: team ${teamId}, game ${info.gameId} (${first.status.type.state}), player ${info.playerId || '-'}`);
}
