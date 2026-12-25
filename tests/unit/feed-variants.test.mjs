/* Answers ESPN can give that the fake season never does, and the dates around them. */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';
import { NOW, scoreboard } from '../fixtures/espn.mjs';

let HP, fetch;
beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  HP = loadHP();
  fetch = mockEspnFetch();
});
afterEach(() => vi.useRealTimers());

const day = new Date(2026, 0, 15, 12);
const ok = (body) => ({ ok: true, status: 200, json: async () => structuredClone(body) });
/** The NHL games of Jan 15 after `change` has had its way with the feed's first event. */
async function gameFrom(change) {
  const body = scoreboard('20260115');
  change(body.events[0], body.events[0].competitions[0]);
  fetch.mockImplementation(async () => ok(body));
  return (await HP.leagues.nhl.scoreboard(day)).find((g) => g.id === body.events[0].id);
}

describe('a scoreboard unlike the usual one', () => {
  it('copes with a competitor that has no team block', async () => {
    const game = await gameFrom((ev, comp) => { delete comp.competitors[0].team; comp.competitors[0].id = '999999'; });
    expect(game.home).toMatchObject({ id: '999999', abbr: '?' });
  });

  it('takes a time still to be decided from the event or its competition', async () => {
    expect((await gameFrom((ev, comp) => { comp.timeValid = false; })).tbd).toBe(true);
    HP.cache.clear();
    expect((await gameFrom((ev) => { ev.timeValid = false; })).tbd).toBe(true);
    HP.cache.clear();
    expect((await gameFrom(() => {})).tbd).toBe(false);
  });

  it('reads the channels from the other broadcast list when the usual one is empty', async () => {
    const game = await gameFrom((ev, comp) => { comp.broadcasts = []; comp.geoBroadcasts = [{ media: { shortName: 'NHL Net' } }]; });
    expect(game.broadcasts).toEqual(['NHL Net']);
  });

  it.each(['javascript:alert(1)', 'http://example.com/logo.png'])('drops an unknown team’s logo address %s', async (logo) => {
    const game = await gameFrom((ev, comp) => { comp.competitors[0].team = { id: '999999', abbreviation: 'NEW', logo }; });
    expect(game.home.logo).toBe('');
  });

  it('asks once more when the server fails', async () => {
    const down = async () => ({ ok: false, status: 503, json: async () => ({}) });
    fetch.mockImplementationOnce(down).mockImplementationOnce(down); // the request and its one retry, before ESPN's other address
    const games = await HP.leagues.nhl.scoreboard(day);
    expect(games.length).toBeGreaterThan(0);
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});

describe('dates', () => {
  const zone = process.env.TZ;
  afterEach(() => { process.env.TZ = zone; });

  it('tells the same date in two years apart', () => {
    expect(HP.sameDay(new Date(2026, 0, 15), new Date(2027, 0, 15))).toBe(false);
  });

  it('shows times in the new zone once the computer’s time zone changes', () => {
    const at = '2026-01-15T17:00:00Z';
    expect(HP.fmtTime(at, true)).toContain('12:00');
    process.env.TZ = 'America/Los_Angeles';
    expect(HP.fmtTime(at, true)).toContain('09:00');
  });
});
