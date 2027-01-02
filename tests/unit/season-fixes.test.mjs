/* Stat labels and values, season handling, standings marks and saved-copy wording. */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadHP } from './load.mjs';
import { NOW } from '../fixtures/espn.mjs';

let HP;
const json = (body) => ({ ok: true, status: 200, json: async () => body });
beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  HP = loadHP();
});
afterEach(() => vi.useRealTimers());

describe('saved copies', () => {
  it('counts a fallback and says how old the oldest copy is', async () => {
    await HP.cache.wrap('t:sb:a', 1000, async () => 'old');
    vi.setSystemTime(Date.now() + 3600e3);
    await HP.cache.wrap('t:sb:b', 1000, async () => 'newer');
    vi.setSystemTime(Date.now() + 2 * 3600e3);
    const run = HP.cache.run();
    const down = async () => { throw new Error('down'); };
    expect(await HP.cache.wrap('t:sb:b', 1000, down, true, run)).toBe('newer');
    expect(await HP.cache.wrap('t:sb:a', 1000, down, true, run)).toBe('old');
    expect(run.fellBack).toBe(2);
    expect(HP.staleNote(run)).toContain('saved 3h ago');
  });
  it('does not call scores old when only another feed fell back', async () => {
    await HP.cache.wrap('t:news', 1000, async () => 'n');
    vi.setSystemTime(Date.now() + 6 * 3600e3);
    const run = HP.cache.run();
    await HP.cache.wrap('t:news', 1000, async () => { throw new Error('down'); }, true, run);
    expect(run.scores).toBe(0);
    expect(HP.staleNote(run)).toContain("Couldn't update part of this");
  });
  it('takes the Live mark off', () => {
    expect(HP.unlive(HP.liveChip('nhl'), new Set(['nhl']))).toBe('<span class="chip">Last seen</span>');
    expect(HP.unlive(`${HP.liveWord('nhl')} · Your team`, new Set(['nhl']))).toBe('Last seen · Your team');
    const row = '<div class="row hl-row navcard live" style="--tc:#123456" data-nav="game|nhl|1">';
    expect(HP.unlive(row, new Set(['nhl']))).not.toContain(' live');
    expect(HP.unlive(row + HP.liveChip('nba'), new Set(['nba']))).toBe(row + '<span class="chip">Last seen</span>');
  });
  it('takes the Live mark off a game ticket, its strip too', () => {
    const card = '<article class="card hero navcard tkt tkt-d-vintage live" style="--tc:#123456" data-nav="game|nhl|1">';
    const strip = '<span><span data-live="nhl">Now playing</span></span>';
    expect(HP.unlive(card + strip, new Set(['nhl']))).toBe(card.replace(' live', '') + '<span>Last seen</span>');
    expect(HP.unlive(card + strip, new Set(['nba']))).toBe(card + strip);
  });
  it('marks only the league whose scores are old', async () => {
    await HP.cache.wrap('nhl:sb:1', 1000, async () => 'old');
    vi.setSystemTime(Date.now() + 3600e3);
    const run = HP.cache.run(), down = async () => { throw new Error('down'); };
    await HP.cache.wrap('nhl:sb:1', 1000, down, true, run);
    await HP.cache.wrap('nba:sb:1', 1000, async () => 'new', true, run);
    expect([...HP.oldLeagues(run)]).toEqual(['nhl']);
    expect(HP.staleNote(run)).toContain("Couldn't update NHL. Showing a copy saved 1h ago");
  });
  it('trusts a current scoreboard over an old schedule', async () => {
    await HP.cache.wrap('nhl:sched2:29', 1000, async () => 'old');
    vi.setSystemTime(Date.now() + 3600e3);
    const run = HP.cache.run();
    await HP.cache.wrap('nhl:sched2:29', 1000, async () => { throw new Error('down'); }, true, run);
    expect(HP.oldLeagues(run).size).toBe(1);
    await HP.cache.wrap('nhl:sb:1', 1000, async () => 'new', true, run);
    expect(HP.oldLeagues(run).size).toBe(0);
    expect(HP.staleNote(run)).toContain("Couldn't update part of this");
  });
  it('retries quickly, then every 30 seconds', () => {
    expect([0, 1, 2, 3, 9].map((n) => HP.retryDelay(n))).toEqual([5000, 10000, 20000, 30000, 30000]);
  });
});

describe('a greeting for a name that takes no "the"', () => {
  it.each(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])('drops it (%s)', (seed) => {
    const line = HP.greetingLine({ team: 'Arsenal', opp: 'Chelsea', home: true, state: 'pre', day: 'today', time: '7:00 PM', hour: 18, bare: true, streak: { won: true, n: 4 }, gameKey: '1' }, seed);
    expect(line).toContain('Arsenal');
    expect(line).not.toMatch(/\bthe Arsenal(?! game)/i);
  });
});

describe('ESPN values', () => {
  it('shows basketball shares as percentages and keeps half sacks', async () => {
    const feed = (name, value) => ({ leaders: { categories: [{ name, displayName: name, leaders: [{ value, displayValue: String(value), athlete: { id: '1', displayName: 'A' } }] }] } });
    globalThis.fetch = vi.fn(async (url) => json(String(url).includes('nba') ? feed('fieldGoalPct', 0.512) : feed('sacks', 2.5)));
    const values = async (lg) => JSON.stringify(await HP.leagues[lg].leaders(null));
    expect(await values('nba')).toContain('51.2');
    expect(await values('nfl')).toContain('2.5');
  });
  it('asks for the regular season once ESPN has moved on to the postseason', async () => {
    const seen = [];
    globalThis.fetch = vi.fn(async (url) => {
      seen.push(String(url));
      return json({ requestedSeason: { year: 2025, type: { type: 3 } }, season: { year: 2025 }, leaders: { categories: [] } });
    });
    await HP.leagues.mlb.leaders('10').catch(() => {});
    expect(seen.some((u) => u.includes('season=2025&seasontype=2'))).toBe(true);
  });
  it('shows the playoff leaders, unsaved, when the regular season request fails', async () => {
    const body = { requestedSeason: { year: 2025, type: { type: 3 } }, leaders: { categories: [{ name: 'homeRuns', displayName: 'Home Runs', leaders: [{ value: 4, displayValue: '4', athlete: { id: '1', displayName: 'A' } }] }] } };
    globalThis.fetch = vi.fn(async (url) => (String(url).includes('seasontype=2') ? { ok: false, status: 404, json: async () => ({}) } : json(body)));
    expect((await HP.leagues.mlb.leaders('10'))[0].rows[0].name).toBe('A');
    expect(HP.cache.stale('mlb:leaders4:10')).toBeUndefined();
  });
});

describe('full stat tables in a postseason', () => {
  const body = { requestedSeason: { year: 2026, type: { type: 3 } }, categories: [], athletes: [], pagination: { pages: 1, count: 1 } };
  const run = async (call) => {
    const seen = [];
    globalThis.fetch = vi.fn(async (url) => { seen.push(String(url)); return json(body); });
    await call().catch(() => {});
    return seen.filter((u) => u.includes('byathlete'));
  };
  it('ask for the regular season', async () => {
    const L = HP.leagues.nfl, group = Object.keys(L.statGroups)[0];
    const seen = await run(() => L.statTable(group, L.statStart(group), false, 1));
    expect(seen.at(-1)).toContain('&season=2026&seasontype=2');
  });
  it('ask for it for one team too', async () => {
    const L = HP.leagues.nhl, group = Object.keys(L.statGroups)[0];
    const seen = await run(() => L.statTable(group, L.statStart(group), false, 1, undefined, { team: '29' }));
    expect(seen.at(-1)).toContain('&season=2026&seasontype=2');
  });
});

describe('how far along a live game is', () => {
  const at = (lg, g) => HP.gameProgress({ state: 'in', status: '', clock: '', situation: '', ...g }, HP.leagues[lg]);
  const now = (p, g) => p.segs[g - 1].done;
  it('reads clocks that count down', () => {
    expect(now(at('nfl', { period: 2, clock: '7:30' }), 2)).toBe(0.5);
    expect(now(at('nhl', { period: 3, clock: '5:00' }), 3)).toBe(0.75);
    expect(now(at('nba', { period: 4, clock: '36.0' }), 4)).toBeCloseTo(0.95);
    expect(now(at('wnba', { period: 1, clock: '5:00' }), 1)).toBe(0.5);
    const half = at('ncaam', { period: 1, clock: '0:00' });
    expect(half.segs.map((s) => s.done)).toEqual([1, 0]);
    expect(half.text).toBe('Game progress: half 1 of 2, 50% of regulation played');
  });
  it('reads the running soccer clock, stoppage time and extra time', () => {
    expect(now(at('epl', { period: 2, clock: "54'" }), 2)).toBeCloseTo(0.2);
    expect(now(at('epl', { period: 1, clock: "45'+2'" }), 1)).toBe(1);
    const extra = at('epl', { period: 4, clock: "108'" });
    expect(extra.segs.map((s) => s.label)).toEqual(['1', '2', 'ET1', 'ET2']);
    expect(now(extra, 4)).toBeCloseTo(0.2);
    expect(at('epl', { period: 5, clock: "120'" }).segs[4]).toMatchObject({ label: 'PEN', done: null });
    const straight = at('epl', { period: 5, clock: "95'" }); // no extra time was played
    expect(straight.segs.map((s) => s.label)).toEqual(['1', '2', 'PEN']);
    expect(straight.now).toBe(2);
  });
  it('counts a baseball inning by its halves and outs', () => {
    const inning = (status, situation) => now(at('mlb', { period: 5, status, situation }), 5);
    expect(inning('Top 5th', '0 outs')).toBe(0);
    expect(inning('Mid 5th')).toBe(0.5);
    expect(inning('Bot 5th', '2 outs · on 1st')).toBeCloseTo(5 / 6);
    expect(inning('End 5th')).toBe(1);
    expect(at('mlb', { period: 11, status: 'Top 11th' }).segs.map((s) => s.label).pop()).toBe('11');
  });
  it('adds overtime, filled only where its length is known', () => {
    expect(at('nfl', { period: 5, clock: '5:00' }).segs[4]).toMatchObject({ label: 'OT', done: 0.5 });
    expect(at('nfl', { period: 5, clock: '7:30', playoff: true }).segs[4].done).toBe(0.5); // 15 minutes in the playoffs
    expect(at('nba', { period: 6, clock: '2:30' }).segs[5]).toMatchObject({ label: '2OT', done: 0.5 });
    expect(at('nhl', { period: 4, clock: '3:00' }).segs[3]).toMatchObject({ label: 'OT', done: null });
    expect(at('nhl', { period: 5, status: 'SO' }).text).toBe('Game progress: shootout');
    expect(at('ncaaf', { period: 5, clock: '0:00' }).segs[4].done).toBe(null);
  });
  it('shows nothing before a game, after it or without a period', () => {
    expect(at('nfl', { state: 'post', period: 4 })).toBe(null);
    expect(at('nfl', { period: 0 })).toBe(null);
    expect(at('nfl', { period: null })).toBe(null);
  });
});

describe('games on a neutral site', () => {
  it('are "vs", not "at"', () => {
    expect(HP.vsAt({ neutral: true })).toBe('vs');
    expect(HP.vsAt({})).toBe('at');
  });
});

describe('a game note with the score hidden', () => {
  it.each([
    ['ALCS - Game 7', 'ALCS'], ['Stanley Cup Final', 'Stanley Cup Final'], ['River Plate win 4-2 on penalties', ''],
    ['2nd Leg - Tied on aggregate - CAZ win 5-4 on penalties', '2nd Leg'], ['Armed Forces Bowl', 'Armed Forces Bowl'], ['NHL Winter Classic', 'NHL Winter Classic'],
  ])('%s', (note, shown) => {
    expect(HP.roundNote(note, true)).toBe(shown);
    expect(HP.roundNote(note, false)).toBe(note);
  });
});

describe('a full leader list in a postseason', () => {
  it('asks for the regular season', async () => {
    const seen = [];
    globalThis.fetch = vi.fn(async (url) => { seen.push(String(url)); return json({ requestedSeason: { year: 2026, type: { type: 3 } }, categories: [], athletes: [] }); });
    await HP.leagues.mlb.deepLeaders('homeRuns', 1).catch(() => {});
    expect(seen.at(-1)).toContain('&season=2026&seasontype=2');
  });
});
