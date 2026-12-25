import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FOLLOWING, loadHP, mockEspnFetch, savedSettings } from './load.mjs';

const part = (id, name, start, end) => ({ id, name, startDate: `${start}T12:00:00Z`, endDate: `${end}T12:00:00Z` });
const feed = (start, end, types, extra = {}) => ({ seasons: [{ year: 2026, displayName: '2025-26', startDate: `${start}T12:00:00Z`, endDate: `${end}T12:00:00Z`, types, ...extra }] });
const at = (d) => Date.parse(`${d}T12:00:00Z`);

describe('reading a season from ESPN', () => {
  let HP;
  beforeEach(() => { HP = loadHP(); });
  const hockey = feed('2025-09-15', '2026-09-15', [
    part('1', 'Preseason', '2025-09-15', '2025-10-07'), part('2', 'Regular Season', '2025-10-07', '2026-04-18'),
    part('3', 'Postseason', '2026-04-18', '2026-07-01'), part('4', 'Off Season', '2026-07-01', '2026-09-15'),
  ]);

  it('gives the regular season, the playoffs and when the next season opens', () => {
    expect(HP.readSeason(hockey, 'hockey', [], at('2026-01-15'))).toEqual({
      label: '2025-26', name: '', next: at('2026-09-15'),
      phases: [{ kind: 'regular', start: at('2025-10-07'), end: at('2026-04-18') }, { kind: 'playoffs', start: at('2026-04-18'), end: at('2026-07-01') }],
    });
  });

  it('counts the NBA play-in as part of the playoffs', () => {
    const nba = feed('2025-10-01', '2026-09-30', [part('2', 'Regular Season', '2025-10-21', '2026-04-13'), part('3', 'Postseason', '2026-04-18', '2026-06-27'), part('5', 'Play-In Season', '2026-04-13', '2026-04-18')]);
    expect(HP.readSeason(nba, 'basketball', [], at('2026-01-15')).phases[1].start).toBe(at('2026-04-13'));
  });

  it('picks the season that has started, not one ESPN lists ahead of time', () => {
    const two = { seasons: [...feed('2027-01-01', '2028-01-01', [part('2', 'Regular Season', '2027-02-01', '2027-06-01')], { displayName: '2026-27' }).seasons, ...hockey.seasons] };
    expect(HP.readSeason(two, 'hockey', [], at('2026-01-15')).label).toBe('2025-26');
    expect(HP.readSeason(two, 'hockey', [], at('2020-01-01')).label).toBe('2025-26'); // before all of them: the first
  });

  const split = feed('2026-01-01', '2027-01-01', [
    part('1', 'Torneo Apertura', '2026-01-01', '2026-05-07'), part('2', 'Apertura - Round of 16', '2026-05-07', '2026-05-12'), part('3', 'Apertura - Final', '2026-05-12', '2026-07-01'),
    part('4', 'Torneo Clausura', '2026-07-01', '2026-11-09'), part('5', 'Clausura - Final', '2026-11-09', '2027-01-01'),
  ]);

  it('shows the tournament under way when a soccer year holds two', () => {
    const spring = HP.readSeason(split, 'soccer', ['2026-01-22T08:00Z', '2026-12-12T08:00Z'], at('2026-03-01'));
    expect(spring.name).toBe('Apertura');
    expect(spring.phases).toEqual([{ kind: 'regular', start: Date.parse('2026-01-22T08:00Z'), end: at('2026-05-07') }, { kind: 'playoffs', start: at('2026-05-07'), end: at('2026-07-01') }]);
    expect(HP.readSeason(split, 'soccer', [], at('2026-08-01')).name).toBe('Clausura');
    expect(HP.readSeason(split, 'soccer', [], at('2027-03-01')).name).toBe('Clausura'); // both over: the last one
  });

  it('leaves out ESPN’s combined table and all-star stages of a soccer year', () => {
    const extra = [part('6', 'Combined Standings', '2026-01-01', '2027-01-01'), part('7', 'All-Star Game', '2026-07-15', '2026-07-16')];
    const noisy = { seasons: [{ ...split.seasons[0], types: [...split.seasons[0].types, ...extra] }] };
    for (const day of ['2026-03-01', '2026-08-01']) expect(HP.readSeason(noisy, 'soccer', [], at(day))).toEqual(HP.readSeason(split, 'soccer', [], at(day)));
  });

  it('uses the game days where a soccer season covers the whole year around it', () => {
    const epl = feed('2025-06-01', '2026-06-01', [part('1', '2025-26 English Premier League', '2025-06-01', '2026-06-01')]);
    const s = HP.readSeason(epl, 'soccer', ['2025-08-21T07:00Z', '2026-05-24T07:00Z'], at('2026-01-15'));
    expect(s.phases).toEqual([{ kind: 'regular', start: Date.parse('2025-08-21T07:00Z'), end: Date.parse('2026-05-25T07:00Z') }]);
  });

  it('counts promotion eliminators as knockout rounds, and drops stages dated after the season', () => {
    const efl = feed('2026-06-01', '2027-06-01', [part('1', 'Regular Season', '2026-06-01', '2027-05-03'), part('2', 'Promotion Eliminators', '2027-05-03', '2027-06-01')]);
    expect(HP.readSeason(efl, 'soccer', [], at('2027-01-15')).phases.map((p) => p.end)).toEqual([at('2027-05-03'), at('2027-06-01')]);
    const mls = feed('2027-01-01', '2027-06-01', [part('1', 'Sprint Season', '2027-01-01', '2027-05-10'), part('5', 'MLS Cup', '2027-12-18', '2028-01-01')]);
    expect(HP.readSeason(mls, 'soccer', [], at('2027-02-15')).phases.map((p) => p.kind)).toEqual(['regular']);
  });

  it('gives nothing for a feed without usable dates', () => {
    for (const bad of [null, {}, { seasons: [] }, { seasons: [{ startDate: 'x', endDate: 'y' }] }, feed('2025-01-01', '2026-01-01', [])]) {
      expect(HP.readSeason(bad, 'hockey')).toBeNull();
      expect(HP.readSeason(bad, 'soccer')).toBeNull();
    }
  });

  it('runs Formula 1 from its first race to its last', () => {
    expect(HP.raceSeason({ season: 2026, races: [{ start: '2026-12-06T13:00Z' }, { start: '2026-03-08T04:00Z' }, { start: '' }] }))
      .toEqual({ label: '2026', name: '', next: null, phases: [{ kind: 'regular', start: Date.parse('2026-03-08T04:00Z'), end: Date.parse('2026-12-06T16:00Z') }] });
    expect(HP.raceSeason({ races: [] })).toBeNull();
    expect(HP.raceSeason(null)).toBeNull();
  });

  it('marks each month, leaving out names that would not fit', () => {
    const marks = HP.monthMarks(new Date(2025, 9, 1).getTime(), new Date(2026, 0, 1).getTime());
    expect(marks.map((m) => [m.month, m.label])).toEqual([[9, true], [10, true], [11, true]]);
    const late = HP.monthMarks(new Date(2025, 8, 29).getTime(), new Date(2026, 0, 3).getTime());
    expect(late.map((m) => [m.month, m.label])).toEqual([[8, false], [9, true], [10, true], [11, true], [0, false]]);
    expect(HP.monthMarks(5, 5)).toEqual([]);
  });

  it('loads a league’s season from its standings feed, once', async () => {
    vi.useFakeTimers({ now: at('2026-01-15') });
    const fetch = mockEspnFetch();
    expect((await HP.leagues.nhl.season()).phases.map((p) => p.kind)).toEqual(['regular', 'playoffs']);
    await HP.leagues.nhl.season();
    expect(fetch.mock.calls.map((c) => String(c[0]).split('/standings')[1])).toEqual(['?level=1']);
    await HP.leagues.ncaam.season();
    await HP.leagues.eredivisie.season(); // soccer also asks the scoreboard for its game days
    expect(fetch.mock.calls.map((c) => new URL(c[0]).pathname.split('/').pop() + new URL(c[0]).search).slice(1)).toEqual(['standings?group=2', 'standings', 'scoreboard']);
    vi.useRealTimers();
  });

  it('keeps the last good dates when ESPN answers with none, or the soccer scoreboard fails', async () => {
    vi.useFakeTimers({ now: at('2026-01-15') });
    const fetch = mockEspnFetch();
    const empty = { ok: true, status: 200, json: async () => ({}) };
    fetch.mockImplementationOnce(async () => empty);
    expect(await HP.leagues.nhl.season()).toBeNull(); // nothing saved, and nothing cached either
    const good = await HP.leagues.nhl.season();
    expect(good.phases).toHaveLength(2);
    vi.setSystemTime(at('2026-01-17'));
    fetch.mockImplementationOnce(async () => empty);
    expect(await HP.leagues.nhl.season()).toEqual(good);
    fetch.mockImplementation(async (url) => (/scoreboard/.test(String(url)) ? { ok: false, status: 404, json: async () => ({}) } : empty));
    await expect(HP.leagues.eredivisie.season()).rejects.toThrow();
    vi.useRealTimers();
  });
});

describe('followed sports', () => {
  it('starts empty, and counts the sports of followed teams and players', () => {
    const HP = loadHP({ settings: FOLLOWING });
    HP.settings.sanitize();
    expect(HP.settings.get().sports).toEqual([]);
    expect(HP.sports.all()).toEqual(['nhl']);
    expect(HP.sports.isFollowed('nfl')).toBe(false);
    HP.favs.togglePlayer('nba', { id: '1', name: 'A' });
    expect(HP.sports.isFollowed('nba')).toBe(false); // a player alone doesn't follow the sport
    HP.favs.toggleTeam('nba', HP.leagues.nba.teams[0].id);
    expect(HP.sports.fromFavs('nba')).toBe(true);
  });

  it('follows and unfollows a sport by name, turning its tab on', () => {
    const HP = loadHP({ settings: { leagues: ['nhl'] } });
    HP.settings.sanitize();
    HP.sports.toggle('wnba');
    expect(savedSettings().sports).toEqual(['wnba']);
    expect(HP.settings.get().leagues).toEqual(['nhl', 'wnba']);
    HP.sports.toggle('wnba');
    expect(savedSettings().sports).toEqual([]);
    HP.sports.toggle('__proto__');
    HP.sports.toggle('f1'); // a tab with no games or news on My Sports
    expect(savedSettings().sports).toEqual([]);
  });

  it('keeps only known sports from a saved file', () => {
    for (const [sports, want] of [[['nfl', 'nope', 'nfl', 7], ['nfl']], [['f1', 'nfl'], ['nfl']], ['nfl', []], [null, []]]) {
      const HP = loadHP({ settings: { sports } });
      HP.settings.sanitize();
      expect(HP.settings.get().sports).toEqual(want);
    }
  });
});
