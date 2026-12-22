import { describe, it, expect, vi } from 'vitest';
import { loadHP, ALL_FILES } from './load.mjs';
import { f1Scoreboard, f1Standings } from '../fixtures/f1.mjs';

describe('Formula 1 data', () => {
  it('has no widget: the tab is the only place', () => {
    const HP = loadHP();
    expect(HP.WIDGETS).not.toContain('f1');
  });
  it('reads the calendar, leaving out called-off races, with session times in UTC', () => {
    const { f1 } = loadHP();
    const s = f1.normalizeSeason(f1Scoreboard());
    expect(s.races.map((r) => r.round)).toEqual([1, 2, 3, 4]);
    expect(s.races[0]).toMatchObject({ id: '101', name: 'Australian Grand Prix', place: 'Melbourne, Australia', start: '2026-01-04T04:00:00.000Z' });
    expect(s.races[0].sessions.map((x) => x.name)).toEqual(['Practice 1', 'Qualifying']);
  });
  it('keeps the latest finished race, with each driver\'s qualifying position', () => {
    const { f1 } = loadHP();
    const { last } = f1.normalizeSeason(f1Scoreboard());
    expect(last).toMatchObject({ round: 3, name: 'Japanese Grand Prix' });
    expect(last.results.map((r) => [r.name, r.grid])).toEqual([['Kimi Antonelli', 1], ['Max Verstappen', 3], ['Oscar Piastri', 2]]);
  });
  it('finds the next race that has not finished, and none when the season is over', () => {
    const { f1 } = loadHP();
    const s = f1.normalizeSeason(f1Scoreboard());
    expect(f1.nextRace(s, Date.parse('2026-03-08T05:00:00Z')).round).toBe(4); // still racing
    expect(f1.nextRace(s, Date.parse('2026-03-08T08:00:00Z'))).toBeNull();
    expect(f1.nextRace({ races: [] })).toBeNull();
  });
  it('reads both championships, with what each driver scored per weekend', () => {
    const { f1 } = loadHP();
    const t = f1.normalizeStandings(f1Standings());
    expect(t.drivers[0]).toEqual({ id: '1', pos: 1, code: 'ANT', name: 'Kimi Antonelli', points: 68, gp: { 101: 25, 102: 18, 103: 25 } });
    expect(t.teams[1]).toEqual({ pos: 2, name: 'Ferrari', points: 545 });
  });
  it('copes with empty or odd answers', () => {
    const { f1 } = loadHP();
    for (const bad of [null, {}, { events: 'x' }, { events: [null] }, { children: [null] }, { children: [{ standings: { entries: 'x' } }] }]) {
      expect(f1.normalizeSeason(bad)).toMatchObject({ races: [], last: null });
      expect(f1.normalizeStandings(bad)).toMatchObject({ drivers: [], teams: [] });
    }
  });
  it("drops the old widget's saved view", () => {
    const HP = loadHP({ settings: { widgetPrefs: { 'f1.view': 'teams' } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).not.toHaveProperty('f1.view');
  });
  it('lists weekend sessions in the order they start', () => {
    const { f1 } = loadHP();
    const c = (abbreviation, date) => ({ type: { abbreviation }, date });
    const j = { events: [{ id: '1', name: 'X Grand Prix', date: '2026-04-03T10:00Z', competitions: [c('Qual', '2026-04-04T14:00Z'), c('SR', '2026-04-04T10:00Z'), c('Race', '2026-04-05T10:00Z')] }] };
    expect(f1.normalizeSeason(j).races[0].sessions.map((x) => x.name)).toEqual(['Sprint', 'Qualifying']);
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

describe('Formula 1 last race', () => {
  const load = async (standings) => {
    const HP = loadHP();
    vi.stubGlobal('fetch', async (url) => ({ ok: true, json: async () => (/standings/.test(url) ? standings : f1Scoreboard()) }));
    const last = await HP.f1.last();
    vi.unstubAllGlobals();
    return last;
  };
  it('adds what each driver scored that weekend', async () => {
    expect((await load(f1Standings())).results.map((r) => r.points)).toEqual([25, 15, 18]);
  });
  it('shows no points while the standings do not have the race yet', async () => {
    const late = f1Standings();
    for (const e of late.children[0].standings.entries) e.stats = e.stats.filter((s) => s.id !== '103');
    expect((await load(late)).results.map((r) => r.points)).toEqual([null, null, null]);
  });
});

describe('Formula 1 points race', () => {
  it('adds up weekend points round by round, over the races that have been scored', () => {
    const { f1 } = loadHP();
    const pr = f1.buildPointsRace(f1.normalizeSeason(f1Scoreboard()), f1.normalizeStandings(f1Standings()));
    expect(pr.rounds.map((r) => r.round)).toEqual([1, 2, 3]);
    expect(pr.drivers.map((d) => [d.code, d.cum])).toEqual([['ANT', [25, 43, 68]], ['VER', [18, 43, 58]], ['PIA', [15, 27, 45]]]);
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
