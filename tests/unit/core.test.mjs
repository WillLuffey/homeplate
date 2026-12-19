import { describe, it, expect } from 'vitest';
import { loadHP, savedSettings, ALL_FILES as ALL } from './load.mjs';

describe('settings defaults', () => {
  it('starts with sensible defaults when nothing is saved', () => {
    const HP = loadHP();
    const s = HP.settings.get();
    expect(s.theme).toBe('midnight');
    expect(s.view).toBe('home');
    expect(s.mainTeam).toBe('nhl:29');
    expect(s.leagues).toEqual(['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam']);
    expect(s.widgets.map((w) => w.id)).toEqual(['myteams', 'games', 'schedule', 'standings', 'players', 'news']);
    expect(s.widgets.every((w) => w.on)).toBe(true);
  });
  it('falls back to defaults when saved settings are corrupted', () => {
    const HP = loadHP({ settings: '{not json' });
    expect(HP.settings.get().theme).toBe('midnight');
  });
});

describe('loading saved settings', () => {
  it('keeps the saved widget order, drops unknown and duplicate widgets, and adds new ones', () => {
    const HP = loadHP({ settings: { widgets: [{ id: 'news', on: false }, { id: 'bogus', on: true }, { id: 'games', on: true }, { id: 'news', on: true }] } });
    const ids = HP.settings.get().widgets.map((w) => w.id);
    expect(ids.slice(0, 2)).toEqual(['news', 'games']);
    expect(ids).not.toContain('bogus');
    expect(ids.filter((x) => x === 'news')).toHaveLength(1);
    expect(new Set(ids)).toEqual(new Set(['myteams', 'games', 'schedule', 'standings', 'players', 'news']));
    expect(HP.settings.get().widgets[0].on).toBe(false);
  });
});

describe('sanitize', () => {
  it('replaces invalid values with defaults', () => {
    const HP = loadHP({
      files: ALL,
      settings: {
        theme: 'neon', density: 'huge', timeFormat: 13, daysBack: 99, daysAhead: '7', gamesFilter: 'weird',
        view: 'xfl', leagues: ['xfl', 'nba', 'nhl'], mainTeam: 'xfl:1', standingsGroup: { nhl: 'Metropolitan', xfl: 'x', nba: 5 },
        league: 'nhl', standingsView: 'division',
        showClock: 'yes', accent: 'red', userName: 'x'.repeat(50),
        favorites: { nhl: { teams: ['29', '29', '999', 16], players: [{ id: '5001', name: 'Sam', headshot: 'javascript:alert(1)' }, { id: 'abc' }, null] } },
      },
    });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.theme).toBe('midnight');
    expect(s.density).toBe('comfortable');
    expect(s.timeFormat).toBe('12');
    expect(s.daysBack).toBe(3);
    expect(s.daysAhead).toBe(7);
    expect(s.gamesFilter).toBe('all');
    expect(s.view).toBe('home');
    expect(s.leagues).toEqual(['nba', 'nhl']); // known leagues only, in the app's order
    expect(s.standingsGroup).toEqual({ nhl: 'Metropolitan' });
    expect(s.mainTeam).toBe('nhl:29'); // falls back to the first favorite
    expect(s).not.toHaveProperty('league'); // settings from the NHL-only version
    expect(s).not.toHaveProperty('standingsView');
    expect(s.showClock).toBe(true);
    expect(s.accent).toBe('');
    expect(s.userName).toHaveLength(30);
    expect(s.favorites.nhl.teams).toEqual(['29', '16']);
    expect(s.favorites.nhl.players).toEqual([{ id: '5001', name: 'Sam', teamId: '', pos: '', jersey: '', headshot: '' }]);
  });
  it('keeps valid values', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'paper', accent: '#AABBCC', daysBack: 5, timeFormat: '24', hideScores: true, view: 'nba', leagues: ['nba'], gamesFilter: 'top25', favorites: { nhl: { teams: ['29'] }, nba: { teams: ['2'] } }, mainTeam: 'nba:2' } });
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject({ theme: 'paper', accent: '#AABBCC', daysBack: 5, timeFormat: '24', hideScores: true, view: 'nba', leagues: ['nba'], gamesFilter: 'top25', mainTeam: 'nba:2' });
  });
  it('drops favorites for leagues that are not loaded', () => {
    const HP = loadHP({ files: ALL, settings: { favorites: { nhl: { teams: ['1'] }, xfl: { teams: ['5'] }, nba: { teams: ['2', '999999'] } } } });
    HP.settings.sanitize();
    const f = HP.settings.get().favorites;
    expect(f).not.toHaveProperty('xfl');
    expect(f.nhl.teams).toEqual(['1']);
    expect(f.nba.teams).toEqual(['2']);
    expect(Object.keys(f)).toEqual(expect.arrayContaining(['nfl', 'nba', 'mlb', 'nhl', 'ncaaf', 'ncaam', 'ncaaw', 'wnba', 'mls']));
  });
});

describe('set, save and change listeners', () => {
  it('saves to localStorage and notifies listeners', () => {
    const HP = loadHP();
    const seen = [];
    HP.settings.onChange((p) => seen.push(p));
    HP.settings.set({ theme: 'ice' });
    expect(savedSettings().theme).toBe('ice');
    expect(seen).toEqual([{ theme: 'ice' }]);
  });
  it('reset() restores defaults', () => {
    const HP = loadHP();
    HP.settings.set({ theme: 'ice', userName: 'Will' });
    HP.settings.reset();
    expect(HP.settings.get()).toMatchObject({ theme: 'midnight', userName: '' });
    expect(savedSettings().theme).toBe('midnight');
  });
});

describe('export and import', () => {
  it('round-trips settings through an exported file', () => {
    const HP = loadHP({ files: ALL });
    HP.settings.set({ theme: 'forest', timeFormat: '24' });
    HP.favs.toggleTeam('nhl', '13');
    const file = HP.settings.export();

    const fresh = loadHP({ files: ALL });
    fresh.settings.import(file);
    fresh.settings.sanitize();
    expect(fresh.settings.get()).toMatchObject({ theme: 'forest', timeFormat: '24' });
    expect(fresh.favs.teams('nhl')).toEqual(['29', '13']);
  });
  it('rejects files that are not settings', () => {
    const HP = loadHP({ files: ALL });
    expect(() => HP.settings.import('not json')).toThrow();
    expect(() => HP.settings.import('null')).toThrow('Not a settings file');
    expect(() => HP.settings.import('42')).toThrow('Not a settings file');
    expect(HP.settings.get().theme).toBe('midnight');
  });
  it('cleans up a hostile import', () => {
    const HP = loadHP({ files: ALL });
    HP.settings.import(JSON.stringify({ theme: '"><script>', accent: 'url(javascript:x)', widgets: 'nope', favorites: [] }));
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.theme).toBe('midnight');
    expect(s.accent).toBe('');
    expect(s.widgets).toHaveLength(6);
    expect(s.favorites.nhl).toEqual({ teams: ['29'], players: [] }); // bad favorites fall back to the defaults
  });
});

describe('favorites', () => {
  it('toggles teams and detects favorite teams in games', () => {
    const HP = loadHP({ files: ALL });
    expect(HP.favs.teams('nhl')).toEqual(['29']);
    HP.favs.toggleTeam('nhl', 13);
    HP.favs.toggleTeam('nhl', '1');
    expect(HP.favs.teams('nhl')).toEqual(['29', '13', '1']);
    HP.favs.toggleTeam('nhl', '1');
    expect(HP.favs.teams('nhl')).toEqual(['29', '13']);
    expect(HP.favs.isTeam('nhl', 13)).toBe(true);
    expect(HP.favs.gameFav('nhl', { home: { id: '5' }, away: { id: '13' } })).toBe('13');
    expect(HP.favs.gameFav('nhl', { home: { id: '5' }, away: { id: '6' } })).toBeNull();
    expect(savedSettings().favorites.nhl.teams).toEqual(['29', '13']);
  });
  it('lists favorites across leagues with the main team first', () => {
    const HP = loadHP({ files: ALL });
    HP.favs.toggleTeam('nba', '2');
    HP.favs.toggleTeam('nhl', '13');
    expect(HP.favs.all()).toEqual([{ lg: 'nhl', id: '29' }, { lg: 'nba', id: '2' }, { lg: 'nhl', id: '13' }]);
    expect(HP.favs.main()).toEqual({ lg: 'nhl', id: '29' });
    HP.favs.setMain('nba', '2');
    expect(HP.favs.all()[0]).toEqual({ lg: 'nba', id: '2' });
    expect(HP.favs.main()).toEqual({ lg: 'nba', id: '2' });
    expect(savedSettings().mainTeam).toBe('nba:2');
  });
  it('removing the main team promotes the next favorite', () => {
    const HP = loadHP({ files: ALL });
    HP.favs.toggleTeam('nba', '2');
    HP.favs.toggleTeam('nhl', '29');
    expect(HP.settings.get().mainTeam).toBe('nba:2');
    HP.favs.toggleTeam('nba', '2');
    expect(HP.settings.get().mainTeam).toBe('');
    expect(HP.favs.main()).toBeNull();
    HP.favs.toggleTeam('mlb', '10');
    expect(HP.settings.get().mainTeam).toBe('mlb:10'); // first favorite becomes main
  });
  it('following a team in a hidden league adds that league to the top bar', () => {
    const HP = loadHP({ files: ALL });
    expect(HP.settings.get().leagues).not.toContain('mls');
    HP.favs.toggleTeam('mls', HP.leagues.mls.teams[0].id);
    expect(HP.settings.get().leagues).toContain('mls');
    // kept in the app's league order
    const order = Object.keys(HP.leagues);
    const tabs = HP.settings.get().leagues;
    expect(tabs).toEqual(order.filter((id) => tabs.includes(id)));
  });
  it('toggles players and stores only the fields it needs', () => {
    const HP = loadHP({ files: ALL });
    HP.favs.togglePlayer('nhl', { id: 5001, name: 'Sam Skater', teamId: '29', pos: 'C', jersey: '11', headshot: '', age: 24 });
    expect(HP.favs.isPlayer('nhl', '5001')).toBe(true);
    expect(HP.favs.players('nhl')[0]).toEqual({ id: '5001', name: 'Sam Skater', teamId: '29', pos: 'C', jersey: '11', headshot: '' });
    HP.favs.togglePlayer('nhl', { id: '5001' });
    expect(HP.favs.players('nhl')).toEqual([]);
  });
  it('creates an empty list for a league with no favorites yet', () => {
    const HP = loadHP({ files: ALL });
    expect(HP.favs.teams('nba')).toEqual([]);
    expect(HP.favs.isPlayer('nba', '1')).toBe(false);
  });
});

describe('applyTheme', () => {
  const root = () => document.documentElement;

  it('writes the look-and-feel settings onto <html>', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'daylight', density: 'compact', radius: 'pill', font: 'serif', background: 'grid' } });
    HP.applyTheme();
    expect({ ...root().dataset }).toMatchObject({ theme: 'daylight', density: 'compact', radius: 'pill', font: 'serif', bg: 'grid' });
    expect(root().style.colorScheme).toBe('light');
  });
  it('applies a custom accent with readable text on it', () => {
    const HP = loadHP({ files: ALL, settings: { accent: '#ffee00' } });
    HP.applyTheme();
    expect(root().style.getPropertyValue('--accent')).toBe('#ffee00');
    expect(root().style.getPropertyValue('--accent-ink')).toBe('#0b0f17');
    HP.settings.set({ accent: '' });
    HP.applyTheme();
    expect(root().style.getPropertyValue('--accent')).toBe('');
  });
  it('builds the Team Colors theme from the main favorite team with enough contrast', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'team' } });
    HP.applyTheme();
    const bg = root().style.getPropertyValue('--bg');
    const accent = root().style.getPropertyValue('--accent');
    expect(bg).toMatch(/^#[0-9a-f]{6}$/);
    expect(HP.luminance(bg)).toBeLessThan(0.05); // dark background
    expect(HP.contrast(accent, bg)).toBeGreaterThanOrEqual(3);
  });
  it('Team Colors follows the main team, in any league', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'team' } });
    HP.applyTheme();
    const cbj = root().style.getPropertyValue('--bg');
    HP.favs.toggleTeam('nba', '13'); // Lakers
    HP.favs.setMain('nba', '13');
    HP.applyTheme();
    expect(root().style.getPropertyValue('--bg')).not.toBe(cbj);
  });
  const SAMPLE = ['nhl', 'nfl', 'nba', 'mlb', 'wnba', 'mls', 'ncaaf', 'ncaam', 'ncaaw'].flatMap((lg) => [[lg, 0], [lg, 7], [lg, 13]]);
  it.each(SAMPLE)('Team Colors keeps the accent readable (%s team #%i)', (lg, i) => {
    let HP = loadHP({ files: ALL });
    const t = HP.leagues[lg].teams[i];
    HP = loadHP({ files: ALL, settings: { theme: 'team', favorites: { [lg]: { teams: [t.id], players: [] } }, mainTeam: `${lg}:${t.id}` } });
    HP.applyTheme();
    const s = root().style;
    expect(HP.contrast(s.getPropertyValue('--accent'), s.getPropertyValue('--bg'))).toBeGreaterThanOrEqual(3);
  });
});
