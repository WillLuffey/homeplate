import { describe, it, expect } from 'vitest';
import { loadHP, savedSettings } from './load.mjs';

const ALL = ['js/util.js', 'js/core.js', 'js/leagues/nhl.js'];

describe('settings defaults', () => {
  it('starts with sensible defaults when nothing is saved', () => {
    const HP = loadHP();
    const s = HP.settings.get();
    expect(s.theme).toBe('midnight');
    expect(s.league).toBe('nhl');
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
        theme: 'neon', density: 'huge', timeFormat: 13, daysBack: 99, daysAhead: '7', league: 'xfl',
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
    expect(s.league).toBe('nhl');
    expect(s.showClock).toBe(true);
    expect(s.accent).toBe('');
    expect(s.userName).toHaveLength(30);
    expect(s.favorites.nhl.teams).toEqual(['29', '16']);
    expect(s.favorites.nhl.players).toEqual([{ id: '5001', name: 'Sam', teamId: '', pos: '', jersey: '', headshot: '' }]);
  });
  it('keeps valid values', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'paper', accent: '#AABBCC', daysBack: 5, timeFormat: '24', hideScores: true } });
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject({ theme: 'paper', accent: '#AABBCC', daysBack: 5, timeFormat: '24', hideScores: true });
  });
  it('drops favorites for leagues that are not loaded', () => {
    const HP = loadHP({ files: ALL, settings: { favorites: { nhl: { teams: ['1'] }, mlb: { teams: ['5'] } } } });
    HP.settings.sanitize();
    expect(Object.keys(HP.settings.get().favorites)).toEqual(['nhl']);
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
  it('toggles, reorders and detects favorite teams in games', () => {
    const HP = loadHP({ files: ALL });
    expect(HP.favs.teams('nhl')).toEqual(['29']);
    HP.favs.toggleTeam('nhl', 13);
    HP.favs.toggleTeam('nhl', '1');
    expect(HP.favs.teams('nhl')).toEqual(['29', '13', '1']);
    HP.favs.moveTeam('nhl', '1', -1);
    expect(HP.favs.teams('nhl')).toEqual(['29', '1', '13']);
    HP.favs.moveTeam('nhl', '29', -1); // already first: no change
    expect(HP.favs.teams('nhl')).toEqual(['29', '1', '13']);
    HP.favs.toggleTeam('nhl', '29');
    expect(HP.favs.teams('nhl')).toEqual(['1', '13']);
    expect(HP.favs.isTeam('nhl', 13)).toBe(true);
    expect(HP.favs.gameFav('nhl', { home: { id: '5' }, away: { id: '13' } })).toBe('13');
    expect(HP.favs.gameFav('nhl', { home: { id: '5' }, away: { id: '6' } })).toBeNull();
    expect(savedSettings().favorites.nhl.teams).toEqual(['1', '13']);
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
  it.each(['1', '8', '16', '21', '29', '124292'])('Team Colors keeps the accent readable for team %s', (id) => {
    const HP = loadHP({ files: ALL, settings: { theme: 'team', favorites: { nhl: { teams: [id], players: [] } } } });
    HP.applyTheme();
    const s = root().style;
    expect(HP.contrast(s.getPropertyValue('--accent'), s.getPropertyValue('--bg'))).toBeGreaterThanOrEqual(3);
  });
});
