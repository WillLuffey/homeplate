import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP } from './load.mjs';

/* The plays of each sport as ESPN's game feed gives them, and the game rebuilt from them as of a moment. */
const T = Date.UTC(2026, 0, 15, 20, 0, 0);
const iso = (min) => new Date(T + min * 60000).toISOString();
const header = (sport) => ({ competitions: [{ date: iso(-5), status: { period: 3, type: { state: 'in' } }, competitors: [
  { id: '1', homeAway: 'home', score: '9', team: { id: '1' } }, { id: '2', homeAway: 'away', score: '9', team: { id: '2' } }] }], sport });
const play = (min, period, clock, away, home, extra = {}) => ({ id: `p${min}`, wallclock: iso(min), period: { number: period, ...extra.period }, clock: { displayValue: clock, value: extra.value }, awayScore: away, homeScore: home, text: `Play ${min}`, ...extra.more });

async function page(lg, body) {
  vi.useFakeTimers({ now: T + 60 * 60000, toFake: ['Date'] });
  localStorage.clear();
  const HP = loadHP();
  HP.sync.reload();
  HP.fetchJSON = async () => ({ header: header(), ...body });
  return HP;
}
afterEach(() => vi.useRealTimers());

/** The page as it stood just after the play at `min`. */
async function rebuilt(HP, lg, min) {
  const L = HP.leagues[lg];
  const d = await L.gameFull('7', true);
  HP.sync.set(lg, '7', Date.now() - (T + min * 60000) - 1000, d.timeline);
  return L.gameFull('7', true);
}

describe('rebuilding a game from its plays', () => {
  it('reads football plays from its drives, and ignores one without a clock', async () => {
    const HP = await page('nfl', { drives: { previous: [{ plays: [play(0, 1, '15:00', 0, 0), play(1, 1, '', 0, 0), play(10, 2, '9:00', 0, 7), play(20, 5, '3:00', 7, 7)] }] } });
    const d = await rebuilt(HP, 'nfl', 10);
    expect(d.timeline.map((x) => x.s)).toEqual([900, 540, 180]);
    expect([d.game.status, d.game.home.score, d.game.home.linescores]).toEqual(['9:00 - 2nd', 7, ['0', '7']]);
  });

  it('names basketball overtimes, and college halves', async () => {
    const nba = await page('nba', { plays: [play(0, 5, '2:00', 90, 90), play(1, 6, '42.7', 95, 96)] });
    expect((await rebuilt(nba, 'nba', 0)).game.status).toBe('2:00 - OT');
    expect((await rebuilt(nba, 'nba', 1)).game.status).toBe('0:42 - 2OT');
    const ncaam = await page('ncaam', { plays: [play(0, 1, '12:00', 8, 8), play(30, 2, '12:00', 40, 40)] });
    expect((await rebuilt(ncaam, 'ncaam', 0)).game.status).toBe('12:00 - 1st Half');
  });

  it('goes by half innings and outs in baseball', async () => {
    const half = (min, inning, type, outs, away, home) => play(min, inning, '', away, home, { period: { type }, more: { outs } });
    const HP = await page('mlb', { plays: [half(0, 1, 'Top', 0, 0, 0), half(5, 1, 'Bottom', 2, 1, 0), half(10, 2, 'Top', 1, 1, 0), half(20, 3, 'Top', 0, 4, 2)] });
    const d = await rebuilt(HP, 'mlb', 10);
    expect([d.game.status, d.game.situation, d.game.home.linescores, d.game.away.linescores]).toEqual(['Top 2nd', '1 out', ['0', ''], ['1', '0']]);
    expect(HP.sync.lagFor(d.timeline, { n: 2, s: -1 }, true, T + 30 * 60000)).toBe(25 * 60000);
    expect(HP.sync.lagFor(d.timeline, { n: 3, s: -2 }, true, T + 30 * 60000)).toBe(20 * 60000);
  });

  it('counts soccer goals from the key events, which carry no score', async () => {
    const event = (min, period, value, team) => ({ wallclock: iso(min), period: { number: period }, clock: { value, displayValue: value ? `${value / 60}'` : '' }, ...(team ? { scoringPlay: true, team: { id: team }, type: { text: 'Goal' } } : {}) });
    const HP = await page('epl', { keyEvents: [event(0, 1, 0), event(10, 1, 600, '1'), event(20, 1, 1200, '2'), event(70, 2, 2700)] });
    const d = await rebuilt(HP, 'epl', 20);
    expect([d.game.home.score, d.game.away.score, d.game.status]).toEqual([1, 1, '20:00']);
    const first = await rebuilt(HP, 'epl', 0);
    expect(first.game.status).toBe('0:01');
  });

  it('runs the clock between plays, holding where the next play says it stopped', async () => {
    const HP = await page('nba', { plays: [play(0, 1, '12:00', 0, 0), play(1, 1, '11:30', 2, 0), play(5, 1, '11:00', 2, 2)] });
    await rebuilt(HP, 'nba', 0);
    const at = (min) => { vi.setSystemTime(T + min * 60000 + HP.sync.lag('nba', '7')); return HP.sync.statusNow('nba', '7'); };
    expect(at(0.25)).toBe('11:45 - 1st');
    expect(at(0.75)).toBe('11:30 - 1st'); // stopped until the next play
    expect(at(1.25)).toBe('11:15 - 1st');
    expect(at(6)).toBe('10:00 - 1st'); // past the last play it runs on
    expect(at(60)).toBe('0:00 - 1st');
  });

  it('counts a soccer clock up, and stands it at half time', async () => {
    const event = (min, period, value, text) => ({ wallclock: iso(min), period: { number: period }, clock: { value, displayValue: `${value / 60}'` }, type: { text } });
    const HP = await page('epl', { keyEvents: [event(0, 1, 0, 'Kickoff'), event(47, 1, 2700, 'Halftime'), event(62, 2, 2700, 'Start 2nd Half')] });
    await rebuilt(HP, 'epl', 0);
    const at = (min) => { vi.setSystemTime(T + min * 60000 + HP.sync.lag('epl', '7')); return HP.sync.statusNow('epl', '7'); };
    expect(at(10.5)).toBe('10:30');
    expect(at(55)).toBe('HT');
    expect(at(63)).toBe('46:00');
  });

  const typed = (min, period, clock, type, text = '') => ({ ...play(min, period, clock, 0, 0), type: { text: type }, text });
  const clockAtMin = (HP, lg) => (min) => { vi.setSystemTime(T + min * 60000 + HP.sync.lag(lg, '7')); return HP.sync.statusNow(lg, '7'); };

  it('stands a hockey clock from a whistle until the faceoff, even with nothing after it yet', async () => {
    const plays = [typed(0, 1, '0:00', 'Face Off'), typed(1, 1, '1:00', 'Stoppage', 'TV Timeout'), typed(4, 1, '1:00', 'Face Off'), { ...typed(5, 1, '2:00', 'Holding'), type: { text: 'Holding', penaltyMinutes: 2 } }];
    const HP = await page('nhl', { plays });
    await rebuilt(HP, 'nhl', 0);
    const at = clockAtMin(HP, 'nhl');
    expect(at(3.5)).toBe('19:00 - 1st');
    expect(at(4.5)).toBe('18:30 - 1st');
    expect(at(9)).toBe('18:00 - 1st');
    // A clock typed in after the break is timed from the faceoff, not the whistle.
    expect((10 * 60000 - HP.sync.lagFor((await rebuilt(HP, 'nhl', 0)).timeline, { n: 1, s: 1110 }, false, T + 10 * 60000)) / 60000).toBeCloseTo(4.5);
  });

  it('holds a basketball clock at a dead ball, then runs it up to the next play', async () => {
    const HP = await page('nba', { plays: [typed(0, 1, '10:00', 'Jump Shot'), typed(1, 1, '9:30', 'Full Timeout'), typed(5, 1, '9:10', 'Jump Shot')] });
    const d = await rebuilt(HP, 'nba', 0);
    const at = clockAtMin(HP, 'nba');
    expect(at(3)).toBe('9:30 - 1st');
    expect(at(4.75)).toBe('9:25 - 1st');
    // Between the timeout and the shot, the clock ran just before the shot.
    expect((9 * 60000 - HP.sync.lagFor(d.timeline, { n: 1, s: 560 }, false, T + 9 * 60000)) / 60000).toBeCloseTo(4.833, 2);
  });

  it('knows which football plays and rebounds leave the clock stopped', async () => {
    const nfl = await page('nfl', { drives: { previous: [{ plays: [typed(0, 1, '15:00', 'Rush', 'Smith ran ob at 40'), typed(9, 1, '9:00', 'Pass Reception')] }] } });
    expect((await rebuilt(nfl, 'nfl', 0)).timeline.map((x) => !!x.stop)).toEqual([true, false]);
    const nba = await page('nba', { plays: [typed(0, 1, '12:00', 'Offensive Rebound', 'Clippers offensive team rebound'), typed(1, 1, '11:00', 'Offensive Rebound', 'Smith offensive rebound')] });
    expect((await rebuilt(nba, 'nba', 0)).timeline.map((x) => !!x.stop)).toEqual([true, false]);
  });

  it('calls a regular season shootout SO', async () => {
    const HP = await page('nhl', { plays: [typed(0, 4, '5:00', 'Period End'), typed(1, 5, '0:00', 'Shot')] });
    expect((await rebuilt(HP, 'nhl', 1)).game.status).toBe('SO');
  });

  it('reads a soccer clock off the time the half began, so stoppage time and delays run on', async () => {
    const event = (min, value, text) => ({ wallclock: iso(min), period: { number: 1 }, clock: { value, displayValue: `${value / 60}'` }, type: { text } });
    const HP = await page('epl', { keyEvents: [event(0, 0, 'Kickoff'), event(20, 1200, 'Start Delay'), event(23, 1380, 'End Delay'), event(48, 2700, 'Yellow Card')] });
    const d = await rebuilt(HP, 'epl', 0);
    expect(d.timeline.map((x) => [x.clock, !!x.stop])).toEqual([['0:00', false], ['20:00', false], ['23:00', false], ['48:00', false]]);
    expect(clockAtMin(HP, 'epl')(30)).toBe('30:00');
  });

  it('counts a baseball out when the play ends, not when the batter comes up', async () => {
    const pitch = (min, outs, summaryType, type = 'Top') => ({ wallclock: iso(min), period: { number: 1, type }, outs, summaryType, awayScore: 0, homeScore: 0 });
    const HP = await page('mlb', { plays: [pitch(0, 0, 'I'), pitch(1, 1, 'A'), pitch(2, 1, 'P'), pitch(3, 1, 'N'), pitch(4, 0, undefined, 'Mid')] });
    expect((await rebuilt(HP, 'mlb', 0)).timeline.map((x) => x.outs)).toEqual([0, 0, 1]);
  });

  it('takes a time on the next play\'s clock as the first moment the clock got there', async () => {
    const HP = await page('nfl', { drives: { previous: [{ plays: [typed(0, 1, '15:00', 'Rush'), typed(5, 1, '14:00', 'Rush')] }] } });
    const d = await rebuilt(HP, 'nfl', 0);
    expect(HP.sync.lagFor(d.timeline, { n: 1, s: 840 }, false, T + 10 * 60000)).toBe(9 * 60000);
  });
});

/* The scoreboard shows a stoppage and a goal sooner than the plays do. */
describe('a synced game and its scoreboard', () => {
  const G = T + 60 * 60000, LAG = 36000;
  const hockey = () => {
    vi.useFakeTimers({ now: G, toFake: ['Date'] });
    localStorage.clear();
    const HP = loadHP();
    HP.sync.reload();
    return HP;
  };
  const entry = (sec, s, home = 0) => ({ w: G + sec * 1000, n: 1, period: 1, s, clock: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, away: 0, home });
  const board = (clock, home = 0, extra = {}) => ({ id: '7', league: 'nhl', state: 'in', period: 1, clock, status: '', away: { id: '2', score: 0 }, home: { id: '1', score: home }, ...extra });
  const read = (HP, key, game) => HP.cache.wrap(`nhl:sb:${key}`, 0, async () => [game]);
  const clockAt = (HP, sec) => { vi.setSystemTime(G + sec * 1000 + LAG); return HP.sync.statusNow('nhl', '7'); };

  const readAt = async (HP, sec, key, game) => { vi.setSystemTime(G + sec * 1000); await read(HP, key, game); };

  it('stands the clock where the scoreboard has it, before the whistle is in the plays', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(0, 600)]);
    expect(clockAt(HP, 40)).toBe('9:20 - 1st'); // nothing to go on: it runs
    await readAt(HP, 50, 'a', board('9:45'));
    expect([clockAt(HP, 10), clockAt(HP, 40)]).toEqual(['9:50 - 1st', '9:45 - 1st']);
  });

  it('keeps a stoppage that ended since, by the first answer long enough after the moment on show', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(0, 600)]);
    await readAt(HP, 50, 'a', board('9:45')); // stopped
    await readAt(HP, 80, 'a', board('9:20')); // and going again
    expect(clockAt(HP, 18)).toBe('9:45 - 1st');
  });

  it('does not stop a running clock for an answer older than the moment on show', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(0, 600)]);
    await readAt(HP, 5, 'a', board('9:55'));
    expect(clockAt(HP, 60)).toBe('9:00 - 1st');
  });

  it('never holds the clock above the last play, or by a scoreboard of another game or period', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(0, 600)]);
    await readAt(HP, 50, 'a', board('15:00')); // older than the play
    expect(clockAt(HP, 40)).toBe('10:00 - 1st');
    for (const other of [{ period: 2 }, { id: '8' }, { state: 'post' }, { clock: '' }]) {
      const fresh = hockey();
      fresh.sync.set('nhl', '7', LAG, [entry(0, 600)]);
      await readAt(fresh, 50, 'a', board('9:45', 0, other));
      expect(clockAt(fresh, 40)).toBe('9:20 - 1st');
    }
  });

  it('reads the tenths of the last minute', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(0, 59)]);
    await readAt(HP, 50, 'a', board('42.5'));
    expect(clockAt(HP, 40)).toBe('0:43 - 1st');
  });

  it('gives the scoreboard the goal the page shows, not an older answer without it', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(-60, 600), entry(0, 570, 1)]);
    vi.setSystemTime(G - 10000);
    await read(HP, 'a', board('9:40', 0));
    vi.setSystemTime(G + LAG + 5000);
    const [game] = await read(HP, 'a', board('9:30', 1));
    expect(game.home.score).toBe(1);
  });

  it('lets the scoreboard take back a goal the plays still have', async () => {
    const HP = hockey();
    HP.sync.set('nhl', '7', LAG, [entry(-60, 600), entry(0, 570, 1)]);
    await readAt(HP, 70, 'a', board('9:30', 0)); // long after the goal, and without it
    vi.setSystemTime(G + LAG + 75000);
    const [game] = await read(HP, 'a', board('9:30', 0));
    expect(game.home.score).toBe(0);
  });

  it('reads the scoreboard more often while one of its games is synced', () => {
    const HP = hockey();
    expect(HP.sync.has('nhl')).toBe(false);
    HP.sync.set('nhl', '7', LAG, []);
    expect([HP.sync.has('nhl'), HP.sync.has('nfl')]).toEqual([true, false]);
  });
});
