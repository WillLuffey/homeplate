/* ESPN data contract, offline: real ESPN responses, recorded by tools/record-espn.mjs, are
   replayed through HomePlate's league adapters. Two things are checked for every league and feed:

     1. the response still has the fields in shapes.mjs (this is also what the daily
        tests/espn/feeds.test.mjs checks against ESPN's live feeds), and
     2. the adapter turns it into what the widgets expect.

   When ESPN changes a feed on purpose: run `npm run record:espn`, read the diff of
   tests/contract/recorded (that diff is the format change), then fix the adapter or shapes.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadHP } from '../unit/load.mjs';
import { SHAPES, shapeProblems, describeShape } from './shapes.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'recorded');
const MANIFEST = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8'));
const LEAGUES = Object.keys(MANIFEST.leagues);
const rec = (lg, kind) => { const f = path.join(DIR, lg, `${kind}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const STATES = ['pre', 'in', 'post', 'postponed'];
/* College hockey: ESPN has no player numbers, leaders or game pages, and no women's rosters. */
const COLLEGE_HOCKEY = ['ncaamh', 'ncaawh'];
/* Lacrosse: ESPN has no rosters, player numbers, leaders or game pages, and no college tables. */
const LACROSSE = ['pll', 'nll', 'ncaaml', 'ncaawl'];
const NO_GAME_LINK = [...COLLEGE_HOCKEY, ...LACROSSE];
const COLLEGE = ['ncaaf', 'ncaam', 'ncaaw', ...COLLEGE_HOCKEY, 'ncaaml', 'ncaawl'];
const NOT_SERVED = {
  ncaamh: ['leaders', 'player'], ncaawh: ['leaders', 'player', 'roster'],
  pll: ['leaders', 'player', 'roster'], nll: ['leaders', 'player', 'roster'],
  ncaaml: ['leaders', 'player', 'roster', 'standings'], ncaawl: ['leaders', 'player', 'roster', 'standings'],
};
const served = (lg, kind) => !(NOT_SERVED[lg] || []).includes(kind);

/** Answers every ESPN URL with the recording for that feed, like ESPN would for the recorded team, player and game. */
function replayFetch(lg, over = {}) {
  const body = (kind) => (kind in over ? over[kind] : rec(lg, kind));
  const fn = vi.fn(async (url) => {
    const u = String(url);
    let b;
    if (/\/scoreboard\?/.test(u)) b = body('scoreboard');
    else if (/\/schedule(\?|$)/.test(u)) b = /seasontype=3/.test(u) ? { events: [] } : body('schedule');
    else if (/\/standings\?/.test(u)) b = body('standings');
    else if (/\/news\?/.test(u)) b = body('news');
    else if (/\/leaders\?/.test(u)) b = body('leaders');
    else if (/\/statistics$/.test(u)) b = body('statistics');
    else if (/\/rankings$/.test(u)) b = body('rankings');
    else if (/\/roster$/.test(u)) b = body('roster');
    else if (/\/overview$/.test(u)) b = body('player');
    else if (/\/summary\?/.test(u)) b = body('summary');
    if (!b) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => structuredClone(b) };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/** What is wrong with a normalized game, as short sentences. */
function gameProblems(g) {
  const linkFine = NO_GAME_LINK.includes(g.league) ? g.link === '' : /^https:\/\/www\.espn\.com\//.test(g.link);
  const out = [];
  if (!g.id) out.push('no id');
  if (Number.isNaN(Date.parse(g.date))) out.push(`bad date ${g.date}`);
  if (!STATES.includes(g.state)) out.push(`unknown state ${g.state}`);
  if (!linkFine) out.push(`bad link ${g.link}`);
  if (!Array.isArray(g.broadcasts)) out.push('no broadcasts list');
  for (const side of ['home', 'away']) {
    const t = g[side];
    if (!t || !t.id || t.id === 'undefined' || !t.name || !t.abbr) { out.push(`${side} team missing id, name or abbreviation`); continue; }
    if (!Array.isArray(t.linescores)) out.push(`${side} has no line score list`);
    if (g.state === 'post' && t.score == null) out.push(`${side} has no final score`);
  }
  return out;
}

let HP;
beforeEach(() => { HP = loadHP(); });

it('has a recording for every league, with the feeds the adapters read', () => {
  expect(LEAGUES.sort()).toEqual(Object.values(loadHP().leagues).filter((l) => !l.special).map((l) => l.id).sort()); // Formula 1 is not an ESPN league
  for (const lg of LEAGUES) {
    const need = ['scoreboard', 'schedule', 'standings', 'news', 'leaders', 'roster', 'player', 'summary', ...(HP.leagues[lg].college ? ['rankings'] : []), ...(HP.leagues[lg].sport === 'soccer' ? ['statistics'] : [])];
    for (const kind of need.filter((k) => served(lg, k))) expect(rec(lg, kind), `${lg}/${kind}.json`).not.toBeNull();
  }
});

describe.each(LEAGUES)('%s', (lg) => {
  const L = () => HP.leagues[lg];
  const M = MANIFEST.leagues[lg];

  describe('the recorded feeds still have every field the adapters need', () => {
    for (const kind of Object.keys(SHAPES)) {
      if (!served(lg, kind) || (kind === 'rankings' && !COLLEGE.includes(lg))) continue;
      if (kind === 'statistics' && loadHP().leagues[lg].sport !== 'soccer') continue;
      it(kind, () => { expect(describeShape(lg, kind, rec(lg, kind))).toBe(''); });
    }
  });

  it('scoreboard: games come out whole', async () => {
    const sb = rec(lg, 'scoreboard');
    replayFetch(lg);
    const day = new Date(sb.events[0].date);
    const games = await L().scoreboard(day);
    expect(games.length, 'games on the recorded day').toBeGreaterThan(0);
    expect(games.flatMap((g) => gameProblems(g).map((p) => `${g.id}: ${p}`))).toEqual([]);
    expect(games.some((g) => g.state === 'post' && g.home.score != null && g.away.score != null), 'a finished game with scores').toBe(true);
  });

  it('team schedule: a season of games, oldest first', async () => {
    replayFetch(lg);
    const games = await L().teamSchedule(M.teamId);
    expect(games.length).toBeGreaterThan(0);
    expect(games.flatMap((g) => gameProblems(g).map((p) => `${g.id}: ${p}`))).toEqual([]);
    expect(games.map((g) => +new Date(g.date))).toEqual(games.map((g) => +new Date(g.date)).sort((a, b) => a - b));
  });

  it.skipIf(!served(lg, 'standings'))('standings: rows for the table, every column filled', async () => {
    replayFetch(lg);
    const { groups } = await L().standings();
    expect(groups.length).toBeGreaterThan(0);
    const rows = groups.flatMap((g) => g.rows);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.teamId && r.name && r.abbr, `row ${JSON.stringify(r)}`).toBeTruthy();
      expect(r.cells).toHaveLength(L().standingCols.length);
      expect(r.more).toHaveLength(L().standingMore.length);
      expect(Array.isArray(r.sort) && r.sort.length > 0 && r.sort.every((v) => typeof v === 'number')).toBe(true);
    }
    // A column empty for every team means ESPN renamed or dropped that stat.
    const empty = L().standingCols.filter((c, i) => rows.every((r) => r.cells[i] === '')).map(([label]) => label);
    expect(empty, 'standings columns with no data').toEqual([]);
  });

  it('news: headlines with https links', async () => {
    replayFetch(lg);
    const items = await L().news(null);
    expect(items.length).toBeGreaterThan(0);
    for (const a of items) { expect(a.headline).toBeTruthy(); expect(a.url).toMatch(/^https:\/\//); expect(a.id).toBeTruthy(); }
  });

  it.skipIf(!served(lg, 'roster'))('roster: players with an id and a name', async () => {
    replayFetch(lg);
    const players = await L().roster(M.teamId);
    expect(players.length).toBeGreaterThan(0);
    for (const p of players) { expect(p.id).toBeTruthy(); expect(p.name).toBeTruthy(); }
  });

  it.skipIf(!served(lg, 'player'))('player: season stat line, and the last game when ESPN has one', async () => {
    replayFetch(lg);
    const p = await L().player(M.playerId);
    expect(p.stats.length, 'season stats').toBeGreaterThan(0);
    expect(p.stats.every((s) => s.label && s.value !== undefined)).toBe(true);
    for (const g of p.games) expect(g.stats.length).toBeGreaterThan(0);
  });

  it('game details: scoring plays and stars are lists', async () => {
    replayFetch(lg);
    const d = await L().gameDetail(M.gameId, false);
    expect(Array.isArray(d.goals) && Array.isArray(d.stars)).toBe(true);
    for (const g of d.goals) expect(g.text, 'scoring play text').toBeTruthy();
  });

  it.skipIf(!served(lg, 'leaders'))('leaders: categories with named players', async () => {
    replayFetch(lg);
    const cats = await L().leaders();
    expect(cats.length).toBeGreaterThan(0);
    for (const c of cats) { expect(c.name).toBeTruthy(); expect(c.rows.length).toBeGreaterThan(0); for (const r of c.rows) { expect(r.name).toBeTruthy(); expect(r.value).not.toBe(''); } }
  });

  if (COLLEGE.includes(lg)) {
    it('rankings: a poll with ranked teams', async () => {
      replayFetch(lg);
      const polls = await L().rankings();
      expect(polls.length).toBeGreaterThan(0);
      for (const p of polls) for (const r of p.rows) { expect(r.rank).toBeGreaterThan(0); expect(r.teamId).toBeTruthy(); expect(r.name).toBeTruthy(); }
    });
  }
});

describe('a format change fails clearly', () => {
  /** A copy of a recording with one change. */
  const edit = (lg, kind, fn) => { const b = structuredClone(rec(lg, kind)); fn(b); return b; };

  it('names the field and the feed when a team id goes missing', () => {
    const b = edit('nhl', 'scoreboard', (x) => { delete x.events[0].competitions[0].competitors[1].team.id; });
    expect(describeShape('nhl', 'scoreboard', b)).toBe("ESPN's scoreboard feed changed for nhl:\n  - events[0].competitions[0].competitors[1].team.id is missing (a team id)");
  });

  it('says once when every item is affected, and notices a changed type', () => {
    const b = edit('nba', 'news', (x) => { x.articles.forEach((a) => { delete a.headline; a.published = 123; }); });
    const p = shapeProblems('news', b);
    expect(p).toEqual([
      'articles[0].headline is missing (the headline)',
      'articles[0].published is a number, not a string (when it was published)',
    ]);
  });

  it('notices a renamed list, which the adapter alone would turn into "no games"', async () => {
    const b = edit('nhl', 'scoreboard', (x) => { x.events.forEach((e) => { e.competitions[0].competitions = e.competitions[0].competitors; delete e.competitions[0].competitors; }); });
    expect(shapeProblems('scoreboard', b).join('\n')).toContain('competitors');
    HP = loadHP();
    replayFetch('nhl', { scoreboard: b });
    expect(await HP.leagues.nhl.scoreboard(new Date(b.events[0].date))).toEqual([]); // no error, just an empty page: the reason this check exists
  });

  it('checks standings and rosters of any depth', () => {
    const st = edit('nhl', 'standings', (x) => { const first = (n) => (n.standings ? n : first(n.children[0])); delete first(x).standings.entries[0].team.displayName; });
    expect(shapeProblems('standings', st).join('\n')).toMatch(/team\.displayName is missing/);
    const ro = edit('nfl', 'roster', (x) => { delete x.athletes[0].items[0].id; });
    expect(shapeProblems('roster', ro)).toEqual(['athletes[0].items[0].id is missing (a player id)']);
    expect(shapeProblems('roster', { athletes: [] })).toEqual(['athletes is empty (the roster)']);
  });

  it('passes an off-season feed with no games', () => {
    expect(shapeProblems('scoreboard', { events: [] })).toEqual([]);
    expect(shapeProblems('scoreboard', {})).toEqual(['events is missing (the list of games)']);
    expect(shapeProblems('scoreboard', null)).toEqual(['the response is not a JSON object (null)']);
  });
});

describe('lineups and recent form from real recordings', () => {
  it.each([['epl', 11], ['mlb', 9]])('%s: both starting lineups come out', async (lg, n) => {
    replayFetch(lg);
    const d = await HP.leagues[lg].gameFull(MANIFEST.leagues[lg].gameId);
    expect(d.lineups.map((x) => x.starters.length)).toEqual([n, n]);
    if (lg === 'epl') {
      expect(d.lineups.map((x) => x.rows.flat().length)).toEqual([11, 11]);
      // My players reads a soccer player's goals and assists from the lineup.
      const keys = d.lineups.flatMap((x) => x.starters).map((p) => Object.keys(p.stats));
      expect(keys.every((k) => k.includes('G') && k.includes('A'))).toBe(true);
      expect(d.form.map((x) => x.games.length)).toEqual([2, 2]); // the recording keeps two of the five
    }
  });
});

describe('play times from real recordings, for syncing a game to a stream', () => {
  it.each([['nhl'], ['nba'], ['nfl'], ['mlb'], ['epl']])('%s: a game gives a timeline in the order it happened', async (lg) => {
    if (!MANIFEST.leagues[lg]) return;
    replayFetch(lg);
    const d = await HP.leagues[lg].gameFull(MANIFEST.leagues[lg].gameId);
    if (!d.timeline.length) return; // a recording may keep no plays
    expect(d.timeline.every((x, i, all) => x.w > 0 && x.n >= 1 && Number.isFinite(x.s) && (!i || x.w >= all[i - 1].w))).toBe(true);
    // The recordings keep only some plays, so the last one need not carry the final score.
    d.timeline.forEach((x) => { expect(x.away).toBeLessThanOrEqual(d.game.away.score); expect(x.home).toBeLessThanOrEqual(d.game.home.score); });
  });
});
