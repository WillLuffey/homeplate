import { describe, it, expect, vi } from 'vitest';
import { loadHP, ALL_FILES } from './load.mjs';
import { jolpicaRespond } from '../fixtures/jolpica.mjs';

const body = (path) => jolpicaRespond(`https://api.jolpi.ca/ergast/f1/current${path}`).body;

describe('Formula 1 data', () => {
  it('has no widget: the tab is the only place', () => {
    const HP = loadHP();
    expect(HP.WIDGETS).not.toContain('f1');
  });
  it('reads the calendar, with session times in UTC', () => {
    const { f1 } = loadHP();
    const s = f1.normalizeSeason(body('.json'));
    expect(s.races).toHaveLength(2);
    expect(s.races[0]).toMatchObject({ round: 1, name: 'Australian Grand Prix', place: 'Melbourne, Australia', start: '2026-03-08T04:00:00.000Z' });
    expect(s.races[0].sessions.map((x) => x.name)).toEqual(['Practice 1', 'Qualifying']);
  });
  it('finds the next race that has not finished, and none when the season is over', () => {
    const { f1 } = loadHP();
    const s = f1.normalizeSeason(body('.json'));
    expect(f1.nextRace(s, Date.parse('2026-03-08T05:00:00Z')).round).toBe(1); // still racing
    expect(f1.nextRace(s, Date.parse('2026-03-08T08:00:00Z')).round).toBe(2);
    expect(f1.nextRace(s, Date.parse('2026-12-01T00:00:00Z'))).toBeNull();
    expect(f1.nextRace({ races: [] })).toBeNull();
  });
  it('reads standings and the last race', () => {
    const { f1 } = loadHP();
    expect(f1.normalizeDrivers(body('/driverStandings.json'))[0]).toEqual({ pos: 1, code: 'ANT', name: 'Andrea Kimi Antonelli', team: 'Mercedes', points: 442, wins: 10 });
    expect(f1.normalizeTeams(body('/constructorStandings.json'))[1]).toEqual({ pos: 2, name: 'Ferrari', points: 545, wins: 2 });
    const last = f1.normalizeLast(body('/last/results.json'));
    expect(last.results.map((r) => r.time)).toEqual(['1:27:36.635', 'Finished']);
  });
  it('copes with empty or odd answers', () => {
    const { f1 } = loadHP();
    for (const bad of [null, {}, { MRData: {} }, { MRData: { RaceTable: { Races: 'x' } } }, { MRData: { StandingsTable: { StandingsLists: [null] } } }]) {
      expect(f1.normalizeSeason(bad).races).toEqual([]);
      expect(f1.normalizeDrivers(bad)).toEqual([]);
      expect(f1.normalizeTeams(bad)).toEqual([]);
      expect(f1.normalizeLast(bad)).toBeNull();
    }
  });
  it("drops the old widget's saved view", () => {
    const HP = loadHP({ settings: { widgetPrefs: { 'f1.view': 'teams' } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).not.toHaveProperty('f1.view');
  });
  it('lists weekend sessions in the order they start', () => {
    const { f1 } = loadHP();
    const j = { MRData: { RaceTable: { season: '2026', Races: [{ round: '3', raceName: 'X Grand Prix', date: '2026-04-05', time: '10:00:00Z', Sprint: { date: '2026-04-04', time: '10:00:00Z' }, Qualifying: { date: '2026-04-03', time: '14:00:00Z' } }] } } };
    expect(f1.normalizeSeason(j).races[0].sessions.map((s) => s.name)).toEqual(['Qualifying', 'Sprint']);
  });
});

describe('Formula 1 tab', () => {
  it('is a special entry in the league registry with no teams', () => {
    const HP = loadHP();
    const t = HP.leagues.f1;
    expect(t).toMatchObject({ id: 'f1', short: 'F1', special: true });
    expect(t.teams).toEqual([]);
    expect(t.teamById('1')).toBeNull();
  });
  it('is kept in saved tabs, ahead of nothing, and never in the defaults', () => {
    const HP = loadHP();
    HP.settings.set({ leagues: ['nhl', 'f1'] }); HP.settings.sanitize();
    expect(HP.settings.get().leagues).toEqual(['nhl', 'f1']);
    expect(HP.settings.get().favorites.f1).toEqual({ teams: [], players: [] });
  });
  it('gives known constructors a color and unknown ones none', () => {
    const HP = loadHP();
    expect(HP.f1.teamColor('Red Bull')).toBe('#3671c6');
    expect(HP.f1.teamColor('Haas F1 Team')).toBe('#9ca3af');
    expect(HP.f1.teamColor('Nobody Racing')).toBe('');
  });
});

describe('Formula 1 points race', () => {
  const page = (races, total = 6) => ({ total, offset: 0, races });
  const R = (round, rows) => ({ round, name: `Race ${round}`, results: rows.map(([id, code, team, points]) => ({ id, code, name: id.toUpperCase(), team, points })) });
  it('adds results up round by round, merges a race split across pages, and counts sprint points in the same round', () => {
    const HP = loadHP();
    const pr = HP.f1.buildPointsRace([
      page([R(1, [['a', 'AAA', 'Red Bull', 25], ['b', 'BBB', 'Ferrari', 17]]), R(2, [['a', 'AAA', 'Red Bull', 10]])]),
      page([R(2, [['b', 'BBB', 'Ferrari', 25]])]), // the rest of round 2 on the next page
      page([R(2, [['a', 'AAA', 'Red Bull', 8]])]), // the sprint of round 2
    ]);
    expect(pr.rounds.map((r) => r.round)).toEqual([1, 2]);
    expect(pr.drivers.map((d) => [d.code, d.cum, d.total])).toEqual([['AAA', [25, 43], 43], ['BBB', [17, 42], 42]]);
  });
  it('reads a page of results and skips rows with no driver', () => {
    const HP = loadHP();
    const p = HP.f1.normalizeResultsPage({ MRData: { total: '2', offset: '0', RaceTable: { Races: [{ round: '1', raceName: 'X', Results: [{ points: '25', Driver: { driverId: 'a', code: 'AAA', givenName: 'A', familyName: 'B' }, Constructor: { name: 'Ferrari' } }, { points: '1' }] }] } } });
    expect(p).toMatchObject({ total: 2, races: [{ round: 1, results: [{ id: 'a', code: 'AAA', name: 'A B', team: 'Ferrari', points: 25 }] }] });
  });
});

describe('dashboards saved when Formula 1 was a widget', () => {
  const load = (saved) => { const HP = loadHP({ files: ALL_FILES, settings: { greetingWidget: true, leagues: ['nhl'], ...saved } }); HP.settings.sanitize(); return HP.settings.get(); };
  it('get the tab in place of the widget, wherever it was', () => {
    for (const saved of [
      { layout: [{ cols: '1', items: [['games', 'f1']] }] },
      { layout: [{ cols: '1', items: [['games']] }], tabLayouts: { home: [{ cols: '1-1', items: [['news'], []], more: [[[], ['f1']]] }] } },
    ]) {
      const s = load(saved);
      expect(s.leagues).toEqual(['nhl', 'f1']);
      expect(JSON.stringify([s.layout, s.tabLayouts])).not.toContain('"f1"');
    }
  });
  it('leave the tab off for everyone else', () => {
    expect(load({ layout: [{ cols: '1', items: [['games']] }] }).leagues).toEqual(['nhl']);
  });
});

describe('requests to Jolpica', () => {
  const answer = { ok: true, json: async () => ({}) };
  it('start a little apart, and a failed one is tried once more', async () => {
    vi.useFakeTimers();
    const at = [];
    let calls = 0;
    const HP = loadHP({ files: ALL_FILES });
    vi.stubGlobal('fetch', async () => { at.push(Date.now()); if (++calls === 1) throw new TypeError('Failed to fetch'); return answer; });
    const all = Promise.all([HP.f1.drivers(), HP.f1.teams(), HP.f1.last()]);
    await vi.advanceTimersByTimeAsync(5000);
    await all;
    expect(at).toHaveLength(4); // three asked for, one of them twice
    at.slice(1).forEach((t, i) => expect(t - at[i]).toBeGreaterThanOrEqual(300));
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
});
