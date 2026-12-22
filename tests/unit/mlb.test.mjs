import { describe, it, expect } from 'vitest';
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
