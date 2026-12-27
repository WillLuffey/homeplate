import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP } from './load.mjs';
import { mlbRespond } from '../fixtures/mlb.mjs';

const get = (u) => mlbRespond(u).body;

describe('MLB Stats API extras', () => {
  it('is not in the default layout but can be added', () => {
    const HP = loadHP();
    expect(HP.WIDGETS).toContain('war');
    expect(JSON.stringify(HP.settings.get().layout)).not.toContain('war');
  });
  it('reads WAR leaders for hitters and pitchers, and drops rows without a name', () => {
    const HP = loadHP();
    const h = HP.mlb.normalizeWar(get('https://statsapi.mlb.com/api/v1/stats?group=hitting&season=2026'), 'hitting');
    expect(h[0]).toEqual({ id: '1000', name: 'Slugger One', team: 'New York Yankees', war: 9.8, line: 'wRC+ 160' });
    const p = HP.mlb.normalizeWar(get('https://statsapi.mlb.com/api/v1/stats?group=pitching&season=2026'), 'pitching');
    expect(p[0]).toMatchObject({ name: 'Ace Pitcher', war: 7.2, line: 'FIP 2.10' });
    expect(HP.mlb.normalizeWar({ stats: [{ splits: [{ stat: { war: 3 }, player: { id: 5 } }] }] }, 'hitting')).toEqual([]);
    expect(HP.mlb.normalizeWar({ stats: [{ splits: [{ stat: {}, player: { id: 6, fullName: 'No War' } }, { stat: { war: -0.04 }, player: { id: 7, fullName: 'Zero Player' } }] }] }, 'hitting')).toEqual([{ id: '7', name: 'Zero Player', team: '', war: 0, line: '' }]);
    expect(HP.mlb.normalizeWar(null, 'hitting')).toEqual([]);
  });
  it('prefers non-postponed games and ignores invalid dates', async () => {
    const HP = loadHP();
    const g = (date, away, home) => ({ date, away: { name: away }, home: { name: home } });
    const j = { dates: [{ games: [
      { gamePk: 10, gameDate: '2026-06-01T17:05:00Z', status: { detailedState: 'Postponed' }, teams: { away: { team: { name: 'Boston Red Sox' } }, home: { team: { name: 'New York Yankees' } } } },
      { gamePk: 11, gameDate: '2026-06-01T17:10:00Z', status: { detailedState: 'Final' }, teams: { away: { team: { name: 'Boston Red Sox' } }, home: { team: { name: 'New York Yankees' } } } },
    ] }] };
    expect(HP.mlb.pickGame(j, g('2026-06-01T17:05:00Z', 'Boston Red Sox', 'New York Yankees'))).toBe(11);
    expect(await HP.mlb.hits({ id: 'bad', date: 'not-a-date', state: 'post', away: { name: 'A' }, home: { name: 'B' } })).toBeNull();
  });
  it('matches an ESPN game to the MLB game on both teams and the closest start time', () => {
    const HP = loadHP();
    const day = (pk, t, away, home) => ({ gamePk: pk, gameDate: t, teams: { away: { team: { name: away } }, home: { team: { name: home } } } });
    const j = { dates: [{ games: [day(1, '2026-06-01T17:05:00Z', 'Boston Red Sox', 'New York Yankees'), day(2, '2026-06-01T23:05:00Z', 'Boston Red Sox', 'New York Yankees'), day(3, '2026-06-01T23:05:00Z', 'Oakland Athletics', 'Seattle Mariners')] }] };
    const g = (date, away, home) => ({ date, away: { name: away }, home: { name: home } });
    expect(HP.mlb.pickGame(j, g('2026-06-01T23:07:00Z', 'Boston Red Sox', 'New York Yankees'))).toBe(2); // the second game of a doubleheader
    expect(HP.mlb.pickGame(j, g('2026-06-01T17:00:00Z', 'Boston Red Sox', 'New York Yankees'))).toBe(1);
    expect(HP.mlb.pickGame(j, g('2026-06-01T23:05:00Z', 'Athletics', 'Seattle Mariners'))).toBe(3); // ESPN's shorter name
    expect(HP.mlb.pickGame(j, g('2026-06-01T23:05:00Z', 'Boston Red Sox', 'Seattle Mariners'))).toBe(0);
    expect(HP.mlb.pickGame(j, g('2026-06-03T23:05:00Z', 'Boston Red Sox', 'New York Yankees'))).toBe(0); // days away
  });
  it('sorts balls in play by the batting side, keeps the last one of an at-bat and skips plays with no spot', () => {
    const HP = loadHP();
    const h = HP.mlb.normalizeHits(get('https://statsapi.mlb.com/api/v1.1/game/777001/feed/live'));
    expect(h.away.map((x) => x.kind)).toEqual(['hit', 'hr', 'out']);
    expect(h.home.map((x) => x.event)).toEqual(['Double', 'Flyout']);
    expect(h.away[1]).toMatchObject({ x: 60, y: 110, who: 'Red Sox Slugger', ev: 104.1, la: 28, dist: 402 });
    expect(HP.mlb.normalizeHits({})).toEqual({ away: [], home: [] });
  });
});

describe('MLB Stats API requests', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const answer = (respond) => {
    const fn = vi.fn(async (url) => ({ ok: true, status: 200, json: async () => respond(String(url)) }));
    vi.stubGlobal('fetch', fn);
    return fn;
  };
  const asked = (fn) => fn.mock.calls.map((c) => new URL(c[0]));
  const seasons = (fn) => asked(fn).map((u) => [u.searchParams.get('group'), u.searchParams.get('season')]);

  it('loads WAR leaders for this season, hitters unless pitchers are asked for', async () => {
    vi.useFakeTimers({ now: new Date('2026-06-15T12:00:00Z'), toFake: ['Date'] });
    const f = answer(get);
    const HP = loadHP();
    const h = await HP.mlb.war('anything');
    expect(h.season).toBe(2026);
    expect(h.rows[0].line).toBe('wRC+ 160');
    const p = await HP.mlb.war('pitching');
    expect(p.rows[0].line).toBe('FIP 2.10');
    expect(seasons(f)).toEqual([['hitting', '2026'], ['pitching', '2026']]);
  });
  it('falls back to last season when nobody has played yet, and is empty when neither has', async () => {
    vi.useFakeTimers({ now: new Date('2026-02-15T12:00:00Z'), toFake: ['Date'] });
    const f = answer((u) => (/season=2025/.test(u) ? get(u) : { stats: [] }));
    const w = await loadHP().mlb.war('hitting');
    expect(w.season).toBe(2025);
    expect(w.rows).toHaveLength(5);
    expect(seasons(f).map((x) => x[1])).toEqual(['2026', '2025']);
    answer(() => ({ stats: [] }));
    expect(await loadHP().mlb.war('hitting')).toEqual({ season: 2026, rows: [] });
  });
  it('finds the game in the days either side of its start, then reads its balls in play', async () => {
    const f = answer(get);
    const h = await loadHP().mlb.hits({ id: '1', date: '2026-02-20T19:05:00Z', state: 'post', away: { name: 'Boston Red Sox' }, home: { name: 'New York Yankees' } });
    expect(h.away).toHaveLength(3);
    expect(h.home).toHaveLength(2);
    const [schedule, feed] = asked(f);
    expect([schedule.searchParams.get('startDate'), schedule.searchParams.get('endDate')]).toEqual(['2026-02-19', '2026-02-21']);
    expect(feed.pathname).toBe('/api/v1.1/game/777001/feed/live');
  });
  it('asks for no game feed when the schedule has no match', async () => {
    const f = answer(get);
    expect(await loadHP().mlb.hits({ id: '2', date: '2026-02-20T19:05:00Z', state: 'post', away: { name: 'Chicago Cubs' }, home: { name: 'New York Mets' } })).toBeNull();
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('asks again after a minute for a live game, and not for half an hour for a finished one', async () => {
    vi.useFakeTimers({ now: new Date('2026-02-20T20:00:00Z'), toFake: ['Date'] });
    const f = answer(get);
    const HP = loadHP();
    const g = (id, state) => ({ id, state, date: '2026-02-20T19:05:00Z', away: { name: 'Boston Red Sox' }, home: { name: 'New York Yankees' } });
    const calls = async (game) => { f.mockClear(); await HP.mlb.hits(game); return f.mock.calls.length; };
    await HP.mlb.hits(g('live', 'in'));
    await HP.mlb.hits(g('done', 'post'));
    vi.advanceTimersByTime(61 * 1000);
    expect(await calls(g('live', 'in'))).toBe(2);
    expect(await calls(g('done', 'post'))).toBe(0);
    vi.advanceTimersByTime(30 * 60 * 1000);
    expect(await calls(g('done', 'post'))).toBe(2);
  });
  it('takes a postponed game only when nothing else is near, and nothing six hours or more away', () => {
    const { mlb } = loadHP();
    const x = (pk, gameDate, detailedState) => ({ gamePk: pk, gameDate, status: { detailedState }, teams: { away: { team: { name: 'A' } }, home: { team: { name: 'B' } } } });
    const g = { date: '2026-06-01T17:00:00Z', away: { name: 'A' }, home: { name: 'B' } };
    const pick = (...games) => mlb.pickGame({ dates: [{ games }] }, g);
    expect(pick(x(1, '2026-06-01T20:00:00Z', 'Postponed'), x(2, '2026-06-01T18:00:00Z', 'Cancelled'), x(3, '2026-06-01T19:00:00Z', 'Postponed'))).toBe(2);
    expect(pick(x(4, '2026-06-01T22:59:00Z', 'Final'))).toBe(4);
    expect(pick(x(5, '2026-06-01T23:00:00Z', 'Final'))).toBe(0);
    expect(pick(x(6, '2026-06-01T23:00:00Z', 'Postponed'))).toBe(0);
    expect(pick(x(7, '2026-06-02T09:00:00Z', 'Final'), x(8, '2026-06-01T18:00:00Z', 'Postponed'))).toBe(8);
  });
  it('keeps spots on the edge of the field and drops ones off it or not in play', () => {
    const { mlb } = loadHP();
    const play = (coordX, coordY, details) => ({ about: { isTopInning: true }, playEvents: [{ details, hitData: { coordinates: { coordX, coordY } } }] });
    const count = (...p) => mlb.normalizeHits({ liveData: { plays: { allPlays: p } } }).away.length;
    expect(count(play(0, 0), play(250, 250))).toBe(2);
    for (const [cx, cy] of [[-1, 5], [5, -1], [251, 5], [5, 251], [null, 5], [5, '']]) expect(count(play(cx, cy)), `${cx},${cy}`).toBe(0);
    expect(count(play(5, 5, { isInPlay: false }))).toBe(0);
  });
});
