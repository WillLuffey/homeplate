import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadHP } from './load.mjs';

let HP, urls;
/** Answers each request with the events `pick` gives for its address. */
function feed(pick) {
  urls = [];
  vi.stubGlobal('fetch', vi.fn(async (url) => { urls.push(String(url)); return { ok: true, status: 200, json: async () => ({ events: pick(String(url)) }) }; }));
}
const side = (homeAway, id, winner, rank) => ({ homeAway, winner, score: winner ? '100' : '90', team: { id: String(id), abbreviation: `T${id}` }, ...(rank ? { curatedRank: { current: rank } } : {}) });
const game = (id, date, note, a, b, { state = 'post', type = 3, slug = 'post-season', total = 7, year = 2026 } = {}) => ({
  id: String(id), date, season: { year, type, slug },
  competitions: [{ notes: note ? [{ headline: note }] : [], series: { totalCompetitions: total }, competitors: [a, b], status: { type: { state } } }],
});

beforeEach(() => { HP = loadHP(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-07-01T12:00:00Z')); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('naming a postseason game\'s round', () => {
  it.each([
    ['East 1st Round - Game 5', '', 3, '1st Round', 'East'],
    ['West Semifinals - Game 1', '', 3, 'Conference Semifinals', 'West'],
    ['East Finals - Game 2', '', 3, 'Conference Finals', 'East'],
    ['West Final - Game 2', '', 3, 'Conference Finals', 'West'],
    ['Eastern Conference Finals - Game 1', '', 3, 'Conference Finals', 'East'],
    ['NBA Finals - Game 5', '', 3, 'NBA Finals', ''],
    ['ALWC - Game 2', '', 3, 'Wild Card Series', 'AL'],
    ['NLCS - Game 4', '', 3, 'Championship Series', 'NL'],
    ['World Series - Game 7', '', 3, 'World Series', ''],
    ['WNBA FINALS - Game 3', '', 3, 'WNBA Finals', ''],
    ['ALDS - GAME 2', '', 3, 'Division Series', 'AL'],
    ['West Semifinals – Game 1', '', 3, 'Conference Semifinals', 'West'],
    ['NBA Play-In - West - 8th Seed Game', '', 5, 'Play-In', 'West'],
    ['', 'eastern-conference-playoffs---round-one', 13128, 'Round One', 'East'],
    ['', 'western-conference-playoffs---semifinals', 13122, 'Conference Semifinals', 'West'],
    ['', 'western-conference-playoffs---final', 13120, 'Conference Finals', 'West'],
    ['', 'mls-cup', 13119, 'MLS Cup', ''],
  ])('%s %s', (note, slug, type, round, conf) => {
    expect(HP.playoffRound(note, slug, type)).toMatchObject({ round, conf });
  });

  it('leaves out games that are not playoff games', () => {
    expect(HP.playoffRound('NBA London Game 2026', 'regular-season', 2)).toBeNull();
    expect(HP.playoffRound('', 'post-season', 3)).toBeNull();
    expect(HP.playoffRound(undefined, 'regular-season', 13135)).toBeNull();
  });
});

describe('playoff series', () => {
  it('puts a series together from its games, across months, and leaves out other games', async () => {
    feed((url) => (url.includes('202604')
      ? [
        game(1, '2026-04-20T00:00Z', 'East 1st Round - Game 1', side('home', 1, true), side('away', 2, false)),
        game(2, '2026-04-10T00:00Z', 'Makeup date', side('home', 3, true), side('away', 4, false), { type: 2, slug: 'regular-season' }),
        game(3, '2026-04-25T00:00Z', 'East Semifinals - Game 1', side('home', -1, false), side('away', -2, false), { state: 'pre' }),
        game(4, '2025-04-25T00:00Z', 'East 1st Round - Game 1', side('home', 1, true), side('away', 2, false), { year: 2025 }),
      ]
      : url.includes('202605') ? [game(5, '2026-05-02T00:00Z', 'East 1st Round - Game 2', side('away', 1, true), side('home', 2, false))] : []));
    const series = await HP.leagues.nba.playoffs(2026);
    expect(series).toHaveLength(1);
    expect(series[0]).toMatchObject({ round: '1st Round', conf: 'East', total: 7 });
    expect(series[0].games.map((g) => g.id)).toEqual(['1', '5']);
    expect(urls.map((u) => /dates=(\d+)/.exec(u)[1]).sort()).toEqual(['202604', '202605', '202606']);
  });

  it('asks for nothing until the postseason\'s months are near', async () => {
    feed(() => []);
    vi.setSystemTime(new Date('2026-01-15T12:00:00Z'));
    expect(await HP.leagues.nhl.playoffs(2026)).toEqual([]);
    expect(urls).toEqual([]);
    vi.setSystemTime(new Date('2026-04-20T12:00:00Z'));
    await HP.leagues.nhl.playoffs(2026);
    expect(urls.map((u) => /dates=(\d+)/.exec(u)[1]).sort()).toEqual(['202604', '202605']);
  });
});

describe('asking for the months', () => {
  const april = (state, date) => (url) => (url.includes('202604') ? [game(1, date, 'East 1st Round - Game 1', side('home', 1, false), side('away', 2, false), { state })] : []);
  const asked = (month) => urls.filter((u) => u.includes(month)).length;

  it.each([['a game is on', 'in', '2026-04-20T11:00Z', 2], ['nothing is on', 'post', '2026-04-19T00:00Z', 1]])('after a minute, when %s', async (_, state, date, times) => {
    vi.setSystemTime(new Date('2026-04-20T12:00:00Z'));
    feed(april(state, date));
    await HP.leagues.nba.playoffs(2026);
    vi.setSystemTime(new Date('2026-04-20T12:01:00Z'));
    await HP.leagues.nba.playoffs(2026);
    expect(asked('202604')).toBe(times);
  });

  it('shows the months that loaded when one still to come cannot be read', async () => {
    vi.setSystemTime(new Date('2026-04-20T12:00:00Z'));
    const one = april('post', '2026-04-19T00:00Z');
    vi.stubGlobal('fetch', vi.fn(async (url) => (String(url).includes('202605') ? { ok: false, status: 404, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ events: one(String(url)) }) })));
    expect(await HP.leagues.nba.playoffs(2026)).toHaveLength(1);
  });

  it('includes May for MLS, whose 2027 playoffs are in it', async () => {
    feed(() => []);
    vi.setSystemTime(new Date('2027-05-20T12:00:00Z'));
    await HP.leagues.mls.playoffs(2027);
    expect(urls.map((u) => /dates=(\d+)/.exec(u)[1])).toEqual(['202705']);
  });
});

describe('a feed with less in it', () => {
  it('takes a game without a series as a single game, and skips events without one', async () => {
    const bare = game(1, '2026-04-20T00:00Z', 'East 1st Round - Game 1', side('home', 1, true), side('away', 2, false));
    delete bare.competitions[0].series;
    feed((url) => (url.includes('202604') ? [bare, { id: '9', date: '2026-04-20T00:00Z', season: { year: 2026, type: 3 } }] : []));
    const series = await HP.leagues.nba.playoffs(2026);
    expect(series.map((s) => [s.total, s.games.length])).toEqual([[1, 1]]);
  });
});

describe('the NCAA tournament', () => {
  it('comes in one request, by round and region, without other tournaments', async () => {
    const note = (x) => `NCAA Men's Basketball Championship - ${x}`;
    const g = (id, n) => game(id, `2026-03-2${id}T00:00Z`, n, side('home', 1, true, 1), side('away', 2, false, 16));
    feed(() => [g(1, note('East Region - First Four')), g(2, note('East Region - 1st Round')), g(3, note('West Region - Sweet 16')), g(4, note('Final Four')), g(5, note('National Championship')), g(6, 'NIT - 1st Round')]);
    const rounds = await HP.leagues.ncaam.playoffs(2026);
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('groups=100');
    expect(rounds.map((r) => [r.name, r.games.map((x) => `${x.id}:${x.region}`)])).toEqual([
      ['Opening Round', ['1:East Region']], ['1st Round', ['2:East Region']], ['2nd Round', []], ['Sweet 16', ['3:West Region']], ['Elite 8', []], ['Final Four', ['4:']], ['National Championship', ['5:']],
    ]);
  });
});
