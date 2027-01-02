import { afterEach, describe, it, expect, vi } from 'vitest';
import { loadHP, savedSettings, ALL_FILES as ALL, FOLLOWING } from './load.mjs';

describe('settings defaults', () => {
  it('starts with sensible defaults when nothing is saved', () => {
    const HP = loadHP();
    const s = HP.settings.get();
    expect(s.theme).toBe('midnight');
    expect(s.view).toBe('home');
    expect(s.mainTeam).toBe('');
    expect(HP.favs.all()).toEqual([]); // nothing is followed until the visitor picks it
    expect(s.leagues).toEqual(['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam']);
    expect(s.layout).toEqual([
      { cols: '2-1', items: [['greeting', 'tonight'], ['clock']] },
      { cols: '1', items: [['myteams']] },
      { cols: '1', items: [['games']] },
      { cols: '1-1', items: [['standings'], ['schedule']] },
      { cols: '1', items: [['leaders', 'news']] },
    ]);
    expect(s.layout).toEqual(HP.settings.defaultLayout());
    expect(s.gamesFilter).toBe('');
    expect(s.showClock).toBe(false);
    expect(s.widgetPrefs).toEqual({
      'clock.style': 'flip', 'clock.bg': 'clear', 'clock.date': 'long', 'clock.seconds': 'false', 'clock.color': 'accent',
      'greeting.align': 'left', 'tonight.header': 'hide', 'tonight.bg': 'clear', 'countdown.header': 'hide', 'schedule.height': 'row',
    });
    // Only the look is shipped: nobody's teams, name, city or links, and nothing that asks another host.
    expect(s).toMatchObject({ userName: '', weather: null, venueWeather: false, newsCbs: false, layoutPresets: [], tabLayouts: {}, sports: [] });
    expect(s.links).toEqual([]);
  });
  it('leaves a saved dashboard as it was: the new layout and look are only for new ones', () => {
    const mine = [{ cols: '1', items: [['clock']] }, { cols: '1', items: [['games']] }];
    const HP = loadHP({ settings: JSON.stringify({ greetingWidget: true, layout: mine, widgetPrefs: { 'clock.style': 'analog' } }) });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.layout).toEqual(mine);
    expect(s.widgetPrefs).toEqual({ 'clock.style': 'analog' });
    expect(s.showClock).toBe(true);
  });
  it('keeps a known card design and falls back to the standard card otherwise', () => {
    for (const [saved, kept] of [['stub', 'stub'], ['vintage', 'vintage'], ['side', 'side'], ['gold', 'off'], [undefined, 'off']]) {
      const HP = loadHP({ settings: JSON.stringify({ heroTicket: saved }) });
      HP.settings.sanitize();
      expect(HP.settings.get().heroTicket).toBe(kept);
    }
  });
  it('gives each sport tab of a new dashboard its own layout, once', () => {
    const HP = loadHP();
    HP.settings.sanitize();
    let s = HP.settings.get();
    const sports = Object.keys(HP.leagues).filter((id) => !HP.leagues[id].special);
    expect(Object.keys(s.tabLayouts).sort()).toEqual([...sports].sort());
    expect(s.tabLayouts.nfl).toEqual(HP.settings.defaultLayout('nfl'));
    expect(s.tabLayouts.nfl).not.toEqual(s.layout);
    expect(HP.settings.defaultLayout('home')).toEqual(s.layout);
    expect(s.widgetPrefs['schedule.height:nfl']).toBe('row');
    delete s.tabLayouts.nhl; // switched back to the shared layout
    HP.settings.sanitize();
    s = HP.settings.get();
    expect(s.tabLayouts.nhl).toBeUndefined();
    s.seededTabs = s.seededTabs.filter((id) => id !== 'nba'); // as if the league arrived after this dashboard was made
    delete s.tabLayouts.nba;
    HP.settings.sanitize();
    expect(HP.settings.get().tabLayouts.nba).toEqual(HP.settings.defaultLayout('nba'));
  });
  it('gives no tab a layout of its own in a dashboard saved before', () => {
    const HP = loadHP({ settings: JSON.stringify({ greetingWidget: true, layout: [{ cols: '1', items: [['games']] }] }) });
    HP.settings.sanitize();
    expect(HP.settings.get().tabLayouts).toEqual({});
    expect(HP.settings.get().seededTabs).toBeNull();
  });
  it('moves the greeting of an older save into its layouts, once', () => {
    const old = { layout: [{ cols: '1', items: [['myteams']] }], tabLayouts: { nhl: [{ cols: '1', items: [['games']] }] } };
    const HP = loadHP({ settings: JSON.stringify(old) });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.layout[0]).toEqual({ cols: '1', items: [['greeting']] });
    expect(s.tabLayouts.nhl[0]).toEqual({ cols: '1', items: [['greeting']] });
    expect(s.greetingWidget).toBe(true);
    expect(s.showGreeting).toBeUndefined();
    const again = loadHP({ settings: JSON.stringify({ ...s, layout: [{ cols: '1', items: [['myteams']] }] }) });
    expect(again.settings.get().layout).toEqual([{ cols: '1', items: [['myteams']] }]); // removed on purpose: not added back
  });
  it('leaves the greeting out for an older save that had it off, and does not duplicate it', () => {
    const off = loadHP({ settings: JSON.stringify({ showGreeting: false, layout: [{ cols: '1', items: [['myteams']] }] }) });
    expect(off.settings.get().layout).toEqual([{ cols: '1', items: [['myteams']] }]);
    const has = loadHP({ settings: JSON.stringify({ layout: [{ cols: '1', items: [['clock'], ['greeting']] }] }) });
    expect(JSON.stringify(has.settings.get().layout).match(/greeting/g)).toHaveLength(1);
  });
  it('keeps the older clock look for saved settings without clock choices', () => {
    const HP = loadHP({ settings: JSON.stringify({ theme: 'rink', layout: [{ cols: '1', items: [['clock']] }] }) });
    expect(HP.settings.get().widgetPrefs).toEqual({});
  });
  it('keeps the Sunset and High Contrast themes, and High Contrast ignores a custom accent', () => {
    expect(loadHP({ settings: JSON.stringify({ theme: 'sunset' }) }).settings.get().theme).toBe('sunset');
    const HP = loadHP({ settings: JSON.stringify({ theme: 'contrast', accent: '#ffd400' }) });
    expect(HP.settings.get().theme).toBe('contrast');
    HP.applyTheme();
    expect(document.documentElement.style.getPropertyValue('--accent')).toBe('');
  });
  it('falls back to defaults when saved settings are corrupted', () => {
    const HP = loadHP({ settings: '{not json' });
    expect(HP.settings.get().theme).toBe('midnight');
  });
});

describe('loading saved settings', () => {
  it('turns an older flat widget list into sections: full width on top, then main and sidebar', () => {
    const HP = loadHP({ settings: { greetingWidget: true, layoutVersion: 2, widgets: [{ id: 'news', on: true, place: 'main' }, { id: 'bogus', on: true }, { id: 'games', on: true, place: 'full' }, { id: 'news', on: true }, { id: 'players', on: false, place: 'side' }] } });
    const s = HP.settings.get();
    expect(s.widgets).toBeUndefined();
    expect(s.layout).toEqual([
      { cols: '1', items: [['games']] },
      { cols: '1', items: [['myteams']] },
      { cols: '2-1', items: [['news'], ['schedule', 'standings']] }, // players stays hidden
    ]);
  });
  it('moves My Sports to full width for layouts saved before version 2', () => {
    const HP = loadHP({ settings: { greetingWidget: true, widgets: [{ id: 'myteams', on: true, place: 'main' }, { id: 'games', on: true, place: 'main' }] } });
    expect(HP.settings.get().layout[0]).toEqual({ cols: '1', items: [['myteams']] });
  });
  it('keeps a saved section layout', () => {
    const layout = [{ cols: '1-1-1', items: [['clock'], ['games'], ['news']] }];
    const HP = loadHP({ settings: { greetingWidget: true, layout } });
    expect(HP.settings.get().layout).toEqual(layout);
  });
});

describe('sanitize', () => {
  it('keeps a saved 7 days back as far as the one-week date strip goes', () => {
    const HP = loadHP({ files: ALL, settings: { daysBack: 7, daysAhead: 14 } });
    HP.settings.sanitize();
    expect(HP.settings.get().daysBack).toBe(6);
    expect(HP.settings.get()).not.toHaveProperty('daysAhead');
  });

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
    expect(s).not.toHaveProperty('daysAhead');
    expect(s.gamesFilter).toBe('');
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
  it('takes a theme that is not text for an unknown one, and keeps the rest', () => {
    const HP = loadHP({ files: ALL, settings: { theme: { toString: 1 }, userName: 'Sam' } });
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject({ theme: 'midnight', userName: 'Sam' });
  });
  it('keeps valid values', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'paper', accent: '#AABBCC', daysBack: 5, timeFormat: '24', hideScores: true, view: 'nba', leagues: ['nba'], gamesFilter: 'top25', favorites: { nhl: { teams: ['29'] }, nba: { teams: ['2'] } }, mainTeam: 'nba:2' } });
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject({ theme: 'arena', mode: 'light', accent: '#AABBCC', daysBack: 5, timeFormat: '24', hideScores: true, view: 'nba', leagues: ['nba'], gamesFilter: 'top25', mainTeam: 'nba:2' });
  });
  it('drops favorites for leagues that are not loaded', () => {
    const HP = loadHP({ files: ALL, settings: { favorites: { nhl: { teams: ['1'] }, xfl: { teams: ['5'] }, nba: { teams: ['2', '999999'] } } } });
    HP.settings.sanitize();
    const f = HP.settings.get().favorites;
    expect(f).not.toHaveProperty('xfl');
    expect(f.nhl.teams).toEqual(['1']);
    expect(f.nba.teams).toEqual(['2']);
    expect(Object.keys(f)).toEqual(expect.arrayContaining(['nfl', 'nba', 'mlb', 'nhl', 'ncaaf', 'ncaam', 'ncaaw', 'wnba', 'mls', 'epl', 'ucl']));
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

describe('saving when storage is full', () => {
  it('drops saved scoreboards to make room for settings', () => {
    const HP = loadHP();
    HP.cache.set('nhl:sb:20260115', ['a big slate'], 'soft');
    HP.cache.set('nhl:standings', ['kept']);
    const real = Storage.prototype.setItem;
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k, v) {
      if (localStorage.getItem('hp:c3:nhl:sb:20260115') !== null) throw new Error('QuotaExceededError');
      return real.call(this, k, v);
    });
    HP.settings.set({ theme: 'ice' });
    setItem.mockRestore();
    expect(savedSettings().theme).toBe('ice');
    expect(localStorage.getItem('hp:c3:nhl:sb:20260115')).toBeNull();
    expect(localStorage.getItem('hp:c3:nhl:standings')).not.toBeNull();
  });
});

describe('export and import', () => {
  it('round-trips settings through an exported file', () => {
    const HP = loadHP({ files: ALL });
    HP.settings.set({ theme: 'forest', timeFormat: '24' });
    HP.favs.toggleTeam('nhl', '29');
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
    expect(() => HP.settings.import('[]')).toThrow('Not a settings file');
    expect(() => HP.settings.import('42')).toThrow('Not a settings file');
    expect(HP.settings.get().theme).toBe('midnight');
  });
  it('drops __proto__ and unknown top-level keys and sanitizes before notifying listeners', () => {
    const HP = loadHP({ files: ALL });
    let seenTheme;
    HP.settings.onChange(() => { throw new Error('boom'); });
    HP.settings.onChange(() => { seenTheme = HP.settings.get().theme; });
    HP.settings.import('{"__proto__":{"polluted":true},"extraKey":1,"theme":"bad-theme"}');
    expect(seenTheme).toBe('midnight');
    expect(HP.settings.get()).not.toHaveProperty('extraKey');
    expect(({}).polluted).toBeUndefined();
    expect(Object.getPrototypeOf(HP.settings.get())).toBe(Object.prototype);
  });
  it('preserves view: f1 when migrating an older f1 widget, and enforces prefs/links/players bounds', () => {
    const manyPlayers = Array.from({ length: 505 }, (_, i) => ({ id: String(1000 + i), name: `P${i}`, headshot: i === 0 ? 'https://evil.example/a.png' : i === 1 ? 'https://espncdn.com/a.png' : 'https://a.espncdn.com/p.png' }));
    manyPlayers.unshift({ id: '1000', name: 'Dup' });
    const rawPrefs = JSON.parse('{"__proto__":"x","clock.colorHex":"red","clock.style":"analog"}');
    const HP = loadHP({ files: ALL, settings: {
      view: 'f1', leagues: ['nhl'], layout: [{ cols: '1', items: [['f1']] }],
      widgetPrefs: rawPrefs,
      links: [{ name: 'Too long', url: 'https://example.com/' + 'a'.repeat(2000) }, { name: 'Ok', url: 'https://example.com/ok' }],
      favorites: { nhl: { teams: [], players: manyPlayers }, f1: { teams: [], players: [{ id: '999', name: 'Driver' }] } },
    } });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.leagues).toContain('f1');
    expect(s.view).toBe('f1');
    expect(s.widgetPrefs).toEqual({ 'clock.style': 'analog' });
    expect(s.links).toEqual([{ name: 'Ok', url: 'https://example.com/ok' }]);
    expect(s.favorites.nhl.players).toHaveLength(500);
    expect(s.favorites.nhl.players[0].headshot).toBe('');
    expect(s.favorites.nhl.players[1].headshot).toBe('');
    expect(s.favorites.nhl.players[2].headshot).toBe('https://a.espncdn.com/p.png');
    expect(s.favorites.f1.players).toEqual([]);
  });
  it('repairs a broken layout: unknown, duplicate and misplaced widgets, bad column counts', () => {
    const HP = loadHP({ files: ALL, settings: { greetingWidget: true, layout: [
      { cols: '1-1', items: [['games', 'bogus', 'games'], ['news'], ['standings']] }, // a third column folds into the second
      { cols: '9-9', items: [['news', 'clock']] }, // unknown layout becomes wide + narrow; news is already placed
      'junk', null,
    ] } });
    HP.settings.sanitize();
    expect(HP.settings.get().layout).toEqual([
      { cols: '1-1', items: [['games'], ['news', 'standings']] },
      { cols: '2-1', items: [['clock'], []] },
    ]);
  });
  it('keeps only web links and fills in missing names', () => {
    const HP = loadHP({ files: ALL, settings: { links: [
      { name: 'ESPN', url: 'espn.com' }, { url: 'http://www.nhl.com/scores' }, { name: 'Bad', url: 'javascript:alert(1)' }, { name: 'Local', url: 'file:///C:/x' }, 'junk',
    ] } });
    HP.settings.sanitize();
    expect(HP.settings.get().links).toEqual([{ name: 'ESPN', url: 'https://espn.com/' }, { name: 'nhl.com', url: 'http://www.nhl.com/scores' }]);
  });
  it('keeps only known widget backgrounds', () => {
    const HP = loadHP({ files: ALL, settings: { widgetPrefs: { 'countdown.bg': 'clear', 'greeting.bg': 'card', 'clock.bg': 'auto', 'tonight.bg': 'junk', 'games~2.bg': '' } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).toEqual({ 'countdown.bg': 'clear', 'greeting.bg': 'card', 'clock.bg': 'auto' });
  });

  it('keeps the Watch tonight stripe switch only as on or off', () => {
    for (const [value, kept] of [['true', 'true'], ['false', 'false'], ['junk', undefined]]) {
      const HP = loadHP({ files: ALL, settings: { widgetPrefs: { 'tonight.stripe': value } } });
      HP.settings.sanitize();
      expect(HP.settings.get().widgetPrefs['tonight.stripe']).toBe(kept);
    }
  });

  it('keeps widget choices as short strings only', () => {
    const HP = loadHP({ files: ALL, settings: { widgetPrefs: { 'clock.style': 'analog', bad: { x: 1 }, n: 5 } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).toEqual({ 'clock.style': 'analog' });
  });
  it('cleans up a hostile import', () => {
    const HP = loadHP({ files: ALL });
    HP.settings.import(JSON.stringify({ theme: '"><script>', accent: 'url(javascript:x)', widgets: 'nope', favorites: [] }));
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.theme).toBe('midnight');
    expect(s.accent).toBe('');
    expect(s.layout.map((x) => x.items)).toEqual([[['clock']], [['greeting'], ['search']], [['myteams']], [['games']], [['standings'], ['schedule']], [['news', 'leaders']]]); // filled in as for an older save
    expect(s.favorites.nhl).toEqual({ teams: [], players: [] }); // bad favorites fall back to the defaults: none
    expect(s.mainTeam).toBe('');
  });
});

describe('favorites', () => {
  it('toggles teams and detects favorite teams in games', () => {
    const HP = loadHP({ files: ALL, settings: FOLLOWING });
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
    const HP = loadHP({ files: ALL, settings: FOLLOWING });
    HP.favs.toggleTeam('nba', '2');
    HP.favs.toggleTeam('nhl', '13');
    expect(HP.favs.all()).toEqual([{ lg: 'nhl', id: '29' }, { lg: 'nba', id: '2' }, { lg: 'nhl', id: '13' }]);
    expect(HP.favs.main()).toEqual({ lg: 'nhl', id: '29' });
    HP.favs.setMain('nba', '2');
    expect(HP.favs.all()[0]).toEqual({ lg: 'nba', id: '2' });
    expect(HP.favs.main()).toEqual({ lg: 'nba', id: '2' });
    expect(HP.favs.isMain('nba', '2')).toBe(true);
    expect(HP.favs.isMain('nhl', '29')).toBe(false);
    HP.favs.setMain('nhl', '6'); // not followed
    expect(HP.favs.isMain('nba', '2')).toBe(true);
    expect(savedSettings().mainTeam).toBe('nba:2');
  });
  it('removing the main team promotes the next favorite', () => {
    const HP = loadHP({ files: ALL, settings: FOLLOWING });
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
  it('moves a followed player to a new team and saves it', () => {
    const HP = loadHP({ files: ALL });
    HP.favs.togglePlayer('nhl', { id: '5001', name: 'Sam Skater', teamId: '29', pos: 'C', jersey: '11', headshot: '' });
    let told = 0;
    HP.settings.onChange(() => { told++; });
    HP.favs.movePlayer('nhl', '5001', null);
    HP.favs.movePlayer('nhl', '5001', {}); // nothing new
    HP.favs.movePlayer('nhl', '404', { teamId: '6' }); // not followed
    expect(HP.favs.players('nhl')[0]).toMatchObject({ teamId: '29', jersey: '11' });
    // Another tab has since changed the theme: noticing a trade here must not undo that.
    localStorage.setItem('hp:settings:v1', JSON.stringify({ ...savedSettings(), theme: 'ice' }));
    expect(HP.favs.movePlayer('nhl', '5001', { teamId: '6', jersey: '63' })).toBe(true);
    expect(savedSettings().theme).toBe('ice');
    expect(savedSettings().favorites.nhl.players[0]).toMatchObject({ teamId: '6', jersey: '63' });
    expect(told).toBe(0);
  });
  it('creates an empty list for a league with no favorites yet and ignores unknown or special leagues', () => {
    const HP = loadHP({ files: ALL });
    expect(HP.favs.teams('nba')).toEqual([]);
    expect(HP.favs.isPlayer('nba', '1')).toBe(false);
    HP.favs.toggleTeam('xfl', '1');
    HP.favs.toggleTeam('f1', '1');
    HP.favs.togglePlayer('f1', { id: '1', name: 'Driver' });
    HP.favs.setMain('f1', '1');
    expect(HP.settings.get().leagues).not.toContain('f1');
    expect(HP.settings.get().mainTeam).toBe('');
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
  it('builds a light Team Colors with readable accent and text for any team color', () => {
    const HP = loadHP({ files: ALL, settings: { theme: 'team', mode: 'light' } });
    const teams = Object.entries(HP.TEAMDATA).flatMap(([lg, rows]) => rows.map((r) => [lg, r[0]])).filter(([lg]) => HP.leagues[lg]);
    expect(teams.length).toBeGreaterThan(100);
    const style = document.documentElement.style;
    for (const [lg, id] of teams) {
      HP.settings.set({ favorites: { [lg]: { teams: [id], players: [] } }, mainTeam: `${lg}:${id}` });
      HP.applyTheme();
      const [surface2, accent] = ['--surface2', '--accent'].map((v) => style.getPropertyValue(v));
      expect(HP.contrast(accent, surface2), `${lg}:${id} accent`).toBeGreaterThanOrEqual(4.5);
      expect(HP.contrast('#4f586b', surface2), `${lg}:${id} muted`).toBeGreaterThanOrEqual(4.5);
    }
    expect(document.documentElement.dataset.theme).toBe('team-light');
  });

  it('builds the Team Colors theme from the main favorite team with enough contrast', () => {
    const HP = loadHP({ files: ALL, settings: { ...FOLLOWING, theme: 'team' } });
    HP.applyTheme();
    const bg = root().style.getPropertyValue('--bg');
    const accent = root().style.getPropertyValue('--accent');
    expect(bg).toMatch(/^#[0-9a-f]{6}$/);
    expect(HP.luminance(bg)).toBeLessThan(0.05); // dark background
    expect(HP.contrast(accent, bg)).toBeGreaterThanOrEqual(3);
  });
  it('Team Colors follows the main team, in any league', () => {
    const HP = loadHP({ files: ALL, settings: { ...FOLLOWING, theme: 'team' } });
    HP.applyTheme();
    const cbj = root().style.getPropertyValue('--bg');
    HP.favs.toggleTeam('nba', '13'); // Lakers
    HP.favs.setMain('nba', '13');
    HP.applyTheme();
    expect(root().style.getPropertyValue('--bg')).not.toBe(cbj);
  });
  const SAMPLE = ['nhl', 'nfl', 'nba', 'mlb', 'wnba', 'mls', 'epl', 'laliga', 'bundesliga', 'seriea', 'ligue1', 'ucl', 'nwsl', 'ligamx', 'eredivisie', 'uel', 'efl', 'wc', 'arg', 'por', 'lib', 'ncaaf', 'ncaam', 'ncaaw'].flatMap((lg) => [[lg, 0], [lg, 7], [lg, 13]]);
  it.each(SAMPLE)('Team Colors keeps the accent readable (%s team #%i)', (lg, i) => {
    let HP = loadHP({ files: ALL });
    const t = HP.leagues[lg].teams[i];
    HP = loadHP({ files: ALL, settings: { theme: 'team', favorites: { [lg]: { teams: [t.id], players: [] } }, mainTeam: `${lg}:${t.id}` } });
    HP.applyTheme();
    const s = root().style;
    expect(HP.contrast(s.getPropertyValue('--accent'), s.getPropertyValue('--bg'))).toBeGreaterThanOrEqual(3);
    expect(HP.contrast(s.getPropertyValue('--accent-ink'), s.getPropertyValue('--accent'))).toBeGreaterThanOrEqual(4.5);
    expect(HP.contrast('#97a2b8', s.getPropertyValue('--surface2'))).toBeGreaterThanOrEqual(4.5);
  });
  it('Team Colors keeps ink and muted readable on bright and white-primary teams', () => {
    const cases = [['nfl', '26'], ['epl', '367'], ['ncaam', '153']];
    for (const [lg, id] of cases) {
      let HP = loadHP({ files: ALL });
      if (!HP.leagues[lg].teamById(id)) continue;
      HP = loadHP({ files: ALL, settings: { theme: 'team', favorites: { [lg]: { teams: [id], players: [] } }, mainTeam: `${lg}:${id}` } });
      HP.applyTheme();
      const s = root().style;
      expect(HP.contrast(s.getPropertyValue('--accent-ink'), s.getPropertyValue('--accent')), `${lg}:${id} accent-ink`).toBeGreaterThanOrEqual(4.5);
      expect(HP.contrast('#97a2b8', s.getPropertyValue('--surface2')), `${lg}:${id} muted on surface2`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('layout codes, per-tab layouts and presets', () => {
  const LAYOUT = [{ cols: '1', items: [['clock']] }, { cols: '2-1', items: [['games'], ['news', 'standings']] }];
  it('a layout code carries the name and arrangement and reads back the same', () => {
    const HP = loadHP();
    const code = HP.layoutCode('Game day ⚡', LAYOUT);
    expect(code).toMatch(/^HP1\.[A-Za-z0-9_-]+$/);
    expect(HP.readLayoutCode(code)).toEqual({ name: 'Game day ⚡', layout: LAYOUT });
    expect(HP.readLayoutCode(`  ${code.slice(0, 10)}\n${code.slice(10)}  `)).toEqual({ name: 'Game day ⚡', layout: LAYOUT }); // pasted with stray spaces
  });
  it.each([
    ['nothing', ''], ['plain text', 'hello'], ['another prefix', 'HP2.abcd'], ['not base64', 'HP1.!!!!'],
    ['not json', `HP1.${btoa('nope').replace(/=+$/, '')}`], ['no layout', `HP1.${btoa('{"n":"x"}').replace(/=+$/, '')}`],
    ['an empty layout', `HP1.${btoa('{"n":"x","l":[{"cols":"1","items":[[]]}]}').replace(/=+$/, '')}`],
    ['invalid UTF-8', `HP1.${Buffer.from([0xff, 0xfe, 0xfd, 0xfc]).toString('base64url')}`],
  ])('rejects %s', (_, code) => {
    expect(loadHP().readLayoutCode(code)).toBeNull();
  });
  it('cleans a hostile code: unknown widgets, repeats, bad columns and long names', () => {
    const HP = loadHP();
    const evil = { n: `<img src=x onerror=alert(1)>${'x'.repeat(100)}`, l: [{ cols: 'bogus', items: [['games', 'games', '__proto__', 'nope'], ['news']] }, 'x', null] };
    const got = HP.readLayoutCode(`HP1.${btoa(JSON.stringify(evil)).replace(/=+$/, '')}`);
    expect(got.layout).toEqual([{ cols: '2-1', items: [['games'], ['news']] }]);
    expect(got.name.length).toBe(40);
  });
  it('sanitize keeps a layout for each known tab, cleans it, and caps the saved layouts', () => {
    const HP = loadHP({ settings: { greetingWidget: true,
      tabLayouts: { nfl: LAYOUT, home: [{ cols: '1', items: [['bogus']] }], nowhere: LAYOUT, nba: 'x' },
      layoutPresets: [{ name: ' Mine ', layout: LAYOUT }, { name: '', layout: LAYOUT }, { name: 'No layout' }, ...Array.from({ length: 30 }, (_, i) => ({ name: `P${i}`, layout: LAYOUT }))],
    } });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(Object.keys(s.tabLayouts).sort()).toEqual(['home', 'nfl']);
    expect(s.tabLayouts.nfl).toEqual(LAYOUT);
    expect(s.tabLayouts.home).toEqual([{ cols: '1', items: [[]] }]);
    expect(s.layoutPresets.length).toBe(HP.MAX_PRESETS);
    expect(s.layoutPresets[0]).toEqual({ name: 'Mine', layout: LAYOUT });
  });
});

describe('widget placement preferences', () => {
  it('sanitize keeps valid align and vertical align choices and drops the rest, floats included', () => {
    const HP = loadHP({ settings: { greetingWidget: true, widgetPrefs: {
      'clock.align': 'right', 'clock.valign': 'bottom', 'clock.float': 'left', 'clock.fwidth': 'third', 'greeting.align': 'sideways', 'greeting.valign': 'middle', 'countdown.float': 'right', 'clock.style': 'analog',
    } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).toEqual({ 'clock.align': 'right', 'clock.valign': 'bottom', 'clock.style': 'analog' });
  });
});

describe('widget padding preference', () => {
  it('sanitize keeps the three choices and drops anything else', () => {
    const HP = loadHP({ settings: { greetingWidget: true, widgetPrefs: { 'clock.pad': 'none', 'tonight.pad': 'small', 'games.pad': 'normal', 'news.pad': '40px' } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).toEqual({ 'clock.pad': 'none', 'tonight.pad': 'small', 'games.pad': 'normal' });
  });
});

describe('section rows', () => {
  const HP = loadHP();
  it('cleanLayout keeps extra rows, fitted to the section\'s columns', () => {
    const L = HP.cleanLayout([{ cols: '2-1', items: [['games'], ['news']], more: [[['clock'], []], [['links'], ['upcoming'], ['countdown']], 'junk'] }]);
    expect(L).toEqual([{ cols: '2-1', items: [['games'], ['news']], more: [[['clock'], []], [['links'], ['upcoming', 'countdown']], [[], []]] }]);
  });
  it('cleanLayout uses each widget once across rows and caps the rows', () => {
    const L = HP.cleanLayout([{ cols: '1-1', items: [['games'], []], more: Array.from({ length: 9 }, () => [['games'], ['news']]) }]);
    expect(L[0].more.length).toBe(HP.MAX_ROWS - 1);
    expect(L[0].more[0]).toEqual([[], ['news']]);
  });
  it('a one-column section has no rows: they stack into its column', () => {
    expect(HP.cleanLayout([{ cols: '1', items: [['games']], more: [[['news']]] }])).toEqual([{ cols: '1', items: [['games', 'news']] }]);
  });
  it('a share code keeps extra rows, even when the first row is empty', () => {
    const layout = [{ cols: '1-1', items: [[], []], more: [[['games'], ['news']]] }];
    expect(HP.readLayoutCode(HP.layoutCode('Rows', layout))).toEqual({ name: 'Rows', layout });
  });
  it('a layout without rows stays as it was', () => {
    expect(HP.cleanLayout([{ cols: '2-1', items: [['games'], ['news']] }])).toEqual([{ cols: '2-1', items: [['games'], ['news']] }]);
  });
});

describe('live title setting', () => {
  it('is on by default and falls back to on for anything that is not a boolean', () => {
    const HP = loadHP({ settings: { greetingWidget: true, liveTitle: 'yes' } });
    HP.settings.sanitize();
    expect(HP.settings.get().liveTitle).toBe(true);
    const off = loadHP({ settings: { greetingWidget: true, liveTitle: false } });
    off.settings.sanitize();
    expect(off.settings.get().liveTitle).toBe(false);
  });
});

describe('greeting lines', () => {
  const HP = loadHP();
  const base = { team: 'Blue Jackets', opp: 'Kings', home: true, time: '7:00 PM', hour: 10 };
  it('is the same for the same seed, and varies across seeds', () => {
    const c = { ...base, state: 'pre', day: 'today', gameKey: '1' };
    expect(HP.greetingLine(c, 'a')).toBe(HP.greetingLine(c, 'a'));
    const set = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((s) => HP.greetingLine(c, s)));
    expect(set.size).toBeGreaterThan(1);
  });
  it('says the score for live games, by who leads', () => {
    expect(HP.greetingLine({ ...base, state: 'in', mine: 3, theirs: 1 }, 'x')).toMatch(/3-1/);
    expect(HP.greetingLine({ ...base, state: 'in', mine: 1, theirs: 3 }, 'x')).toMatch(/3-1/);
    expect(HP.greetingLine({ ...base, state: 'in', mine: 2, theirs: 2 }, 'x')).toMatch(/2-2/);
    expect(HP.greetingLine({ ...base, state: 'in' }, 'x')).toMatch(/Blue Jackets/);
  });
  it('covers upcoming days, results, streaks and big games', () => {
    for (const s of ['a', 'b', 'c', 'd']) {
      expect(HP.greetingLine({ ...base, state: 'pre', day: 'tomorrow' }, s)).toMatch(/Kings/);
      expect(HP.greetingLine({ ...base, state: 'pre', day: 'on Sat' }, s)).toMatch(/Sat/);
      expect(HP.greetingLine({ ...base, state: 'pre', day: 'today', note: 'Eastern Conference Final - Game 3' }, s)).toMatch(/7:00 PM/);
      expect(HP.greetingLine({ ...base, state: 'post', won: true, mine: 4, theirs: 2, when: 'last night' }, s)).toMatch(/4-2/);
      expect(HP.greetingLine({ ...base, state: 'post', won: false, mine: 2, theirs: 4, when: 'last night' }, s)).toMatch(/4-2/);
    }
    expect(HP.greetingLine({ ...base, state: 'pre', day: 'tomorrow', streak: { won: true, n: 4 } }, 'a')).toMatch(/4 (in a row|straight wins)|wins in a row/);
    expect(HP.greetingLine({ ...base, state: 'pre', day: 'tomorrow', streak: { won: false, n: 3 } }, 'a')).toMatch(/3 (straight|losses in a row)|3-game skid/);
    expect(HP.greetingLine({ ...base, state: 'pre', day: 'tomorrow', streak: { won: true, n: 2 } }, 'a')).not.toMatch(/in a row|straight|skid/);
    expect(HP.greetingLine({ ...base, state: '' }, 'a')).toBe('');
  });
  it('suppresses scores, outcomes and streaks when hide is true', () => {
    for (const s of ['a', 'b', 'c', 'd']) {
      expect(HP.greetingLine({ ...base, hide: true, state: 'post', won: true, mine: 4, theirs: 2, when: 'yesterday', streak: { won: true, n: 5 } }, s)).not.toMatch(/4-2|beat|won|win|5/);
      expect(HP.greetingLine({ ...base, hide: true, state: 'in', mine: 3, theirs: 1, streak: { won: false, n: 4 } }, s)).not.toMatch(/3-1|lead|trail|tied|4|straight|skid|losses/i);
      expect(HP.greetingLine({ ...base, hide: true, state: 'pre', day: 'today', streak: { won: true, n: 4 } }, s)).not.toMatch(/4|in a row|straight/);
    }
  });
  it('has no emoji, and the heading follows the hour', () => {
    expect(HP.greetingLine({ ...base, state: 'pre', day: 'today' }, 'q')).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(HP.greetingHead(9, 'Will', 'a')).toBe('Good morning, Will');
    expect(HP.greetingHead(14, '', 'a')).toBe('Good afternoon');
    expect(HP.greetingHead(20, '', 'a')).toBe('Good evening');
    expect(HP.greetingHead(2, 'Will', 'a')).toMatch(/, Will$/);
  });
});

describe('greeting idle lines', () => {
  const HP = loadHP();
  const seeds = Array.from({ length: 60 }, (_, i) => `s${i}`);
  const at = (iso, extra = {}) => ({ date: new Date(iso), hour: new Date(iso).getHours(), ...extra });
  it('is stable for a seed, varied across seeds, and never empty or emoji', () => {
    const c = at('2026-03-10T10:00:00');
    expect(HP.greetingIdle(c, 'a')).toBe(HP.greetingIdle(c, 'a'));
    const lines = seeds.map((s) => HP.greetingIdle(c, s));
    expect(new Set(lines).size).toBeGreaterThan(10);
    for (const l of lines) { expect(l.length).toBeGreaterThan(8); expect(l).not.toMatch(/\p{Extended_Pictographic}|\u2014/u); }
  });
  it('follows the time of day, season and followed teams', () => {
    const lines = (iso, extra) => new Set(seeds.map((s) => HP.greetingIdle(at(iso, extra), s)));
    expect([...lines('2026-07-15T03:00:00')].some((l) => /sleep|late game|overnight/i.test(l))).toBe(true);
    expect([...lines('2026-07-15T08:00:00')].some((l) => /coffee/i.test(l))).toBe(true);
    expect([...lines('2026-10-17T13:00:00', { sports: ['football'] })].some((l) => /college football/i.test(l))).toBe(true); // a Saturday in the fall
    expect([...lines('2026-03-10T10:00:00', { teams: ['Blue Jackets', 'Rangers'] })].some((l) => /Blue Jackets/.test(l))).toBe(true);
  });
  it('keeps sport-specific lines to the open tab or the followed sports', () => {
    const c = at('2026-03-10T10:00:00');
    const all = (extra) => new Set(seeds.concat(Array.from({ length: 200 }, (_, i) => `x${i}`)).map((s) => HP.greetingIdle({ ...c, ...extra }, s)));
    const hockey = /Eddie Shore|Sudden death|puck/i, baseball = /baseball|innings|last out/i;
    const mls = [...all({ sport: 'soccer', sports: ['hockey'] })];
    expect(mls.some((l) => hockey.test(l) || baseball.test(l))).toBe(false); // an MLS tab never gets hockey or baseball lines, even if a hockey team is followed
    expect(mls.some((l) => /beautiful game|Matchday|stoppage/i.test(l))).toBe(true);
    expect([...all({ sport: 'hockey' })].some((l) => /Eddie Shore/.test(l))).toBe(true);
    expect([...all({})].some((l) => hockey.test(l) || baseball.test(l))).toBe(false); // nothing followed, no tab: generic only
    expect([...all({ sports: ['hockey'] })].some((l) => /Eddie Shore/.test(l))).toBe(true); // My Sports follows only hockey
    expect([...all({ sports: ['hockey', 'baseball'] })].some((l) => hockey.test(l) || baseball.test(l))).toBe(false); // mixed sports: generic lines only
    expect([...all({ sports: ['football', 'hockey'] })].some((l) => /Four downs/.test(l))).toBe(false);
  });
  it('has no sport-specific wording in the generic lines, in any month, weekday or hour', () => {
    const word = /baseball|hockey|puck|football|touchdown|basketball|buzzer|soccer|pitch|inning|innings|lineup|pennant|stanley|nba|nfl|nhl|mlb|mls|gretzky|bowl|tailgate|bracket|\bgoal\b|downs/i;
    for (let mo = 0; mo < 12; mo++) for (let d = 1; d <= 7; d++) for (const h of [2, 8, 14, 20]) {
      const date = new Date(2026, mo, d, h);
      for (const sport of ['soccer', 'golf']) for (let i = 0; i < 40; i++) {
        const l = HP.greetingIdle({ date, hour: h, sport }, `g${i}`);
        if (sport === 'golf') expect(l, l).not.toMatch(word);
      }
    }
  });
  it('keeps sport-flavoured holiday lines to matching sports', () => {
    const pi = (extra) => seeds.map((s) => HP.greetingIdle(at('2026-03-14T12:00:00', extra), s));
    expect(pi({ sport: 'baseball' }).some((l) => /3\.14 goals/.test(l))).toBe(false);
    expect(pi({ sport: 'soccer' }).some((l) => /3\.14 goals/.test(l))).toBe(true);
  });
  it('avoids recently shown lines when there is plenty to choose from', () => {
    const c = at('2026-03-10T10:00:00', { sport: 'soccer' });
    const seen = seeds.map((s) => HP.greetingIdle(c, s));
    const recent = [...new Set(seen)].slice(0, 6);
    const next = seeds.map((s) => HP.greetingIdle({ ...c, recent }, s));
    expect(next.some((l) => recent.includes(l))).toBe(false);
    expect(new Set(next).size).toBeGreaterThan(10);
  });
  it('has easter eggs for holidays and for a few names, and only on their day', () => {
    const eggs = (iso, extra) => seeds.map((s) => HP.greetingIdle(at(iso, extra), s));
    expect(eggs('2026-05-04T12:00:00').some((l) => /May the Fourth/.test(l))).toBe(true);
    expect(eggs('2026-12-25T12:00:00').some((l) => /Merry Christmas/.test(l))).toBe(true);
    expect(eggs('2026-11-26T12:00:00').some((l) => /Thanksgiving/.test(l))).toBe(true);
    expect(eggs('2026-03-10T12:00:00').some((l) => /May the Fourth|Merry Christmas/.test(l))).toBe(false);
    expect(eggs('2026-03-10T12:00:00', { name: 'Ted' }).some((l) => /Believe|goldfish/.test(l))).toBe(true);
  });
});

describe('greeting day labels', () => {
  const HP = loadHP();
  it('never writes "on Yesterday", even for a game that runs past midnight', () => {
    expect(HP.greetingDay('Yesterday')).toBe('today');
    expect(HP.greetingDay('Today')).toBe('today');
    expect(HP.greetingDay('Tomorrow')).toBe('tomorrow');
    expect(HP.greetingDay('Sat')).toBe('on Sat');
    const live = { team: 'Blue Jackets', opp: 'Kings', home: true, hour: 0, state: 'in', mine: 2, theirs: 1, day: HP.greetingDay('Yesterday') };
    for (const s of ['a', 'b', 'c', 'd']) expect(HP.greetingLine(live, s)).not.toMatch(/Yesterday/);
  });
});

describe('game alert settings', () => {
  it('are off until switched on, and only booleans are kept', () => {
    const HP = loadHP();
    const s = HP.settings.get();
    expect([s.alertStart, s.alertFinal, s.alertLead, s.alertBrowser]).toEqual([false, false, false, false]);
    const bad = loadHP({ settings: { alertStart: 'yes', alertFinal: 1, alertLead: true, alertBrowser: null } });
    bad.settings.sanitize();
    const b = bad.settings.get();
    expect([b.alertStart, b.alertFinal, b.alertLead, b.alertBrowser]).toEqual([false, false, true, false]);
  });
});

describe('Watch tonight picks', () => {
  const T = (id, score, rank = null) => ({ id, abbr: id, score, rank });
  const game = (o = {}) => ({ id: 'g', league: 'nhl', state: 'pre', date: '2026-01-15T21:00:00-05:00', period: 0, note: '', away: T('A', null), home: T('B', null), ...o });
  const NOW = new Date('2026-01-15T20:30:00-05:00').getTime();
  const HP = loadHP();

  it('ignores finished, postponed and ordinary games', () => {
    expect(HP.watchScore(game({ state: 'post' }), { fav: true })).toBeNull();
    expect(HP.watchScore(game({ state: 'postponed' }), { fav: true })).toBeNull();
    expect(HP.watchScore(game(), {})).toBeNull();
  });
  it('puts your teams first, the main team ahead of the others', () => {
    const fav = HP.watchScore(game(), { fav: true });
    const main = HP.watchScore(game(), { fav: true, main: true });
    expect(fav.reasons).toEqual(['Your team']);
    expect(main.reasons).toEqual(['Your main team']);
    expect(main.score).toBeGreaterThan(fav.score);
  });
  it('rates ranked matchups, and top 10 matchups higher', () => {
    expect(HP.watchScore(game({ away: T('A', null, 14), home: T('B', null, 20) }), {}).reasons).toEqual(['Ranked matchup']);
    const top = HP.watchScore(game({ away: T('A', null, 3), home: T('B', null, 8) }), {});
    expect(top.reasons).toEqual(['Top 10 matchup']);
    expect(top.score).toBeGreaterThan(HP.watchScore(game({ away: T('A', null, 14), home: T('B', null, 20) }), {}).score);
    expect(HP.watchScore(game({ home: T('B', null, 9) }), {}).reasons).toEqual(['Ranked team']);
  });
  it('flags close live games by the sport, and late ones more', () => {
    const live = (a, h, period) => game({ state: 'in', away: T('A', a), home: T('B', h), period });
    expect(HP.watchScore(live(78, 81, 3), { sport: 'basketball', periods: 4 }).reasons).toEqual(['Live', 'Close game']);
    expect(HP.watchScore(live(78, 81, 4), { sport: 'basketball', periods: 4 }).reasons).toEqual(['Live', 'Close game', 'Late']);
    expect(HP.watchScore(live(78, 90, 4), { sport: 'basketball', periods: 4 })).toBeNull();
    expect(HP.watchScore(live(10, 12, 1), { sport: 'basketball', periods: 4 })).toBeNull(); // too early to call it close
    expect(HP.watchScore(live(null, null, 3), { sport: 'basketball', periods: 4 }).reasons).toEqual(['Live', 'Tied']);
    // One goal apart is ordinary in hockey and soccer: it only counts from the last period or half, and overtime.
    expect(HP.watchScore(live(2, 2, 2), { sport: 'hockey', periods: 3 })).toBeNull();
    expect(HP.watchScore(live(2, 1, 2), { sport: 'hockey', periods: 3 })).toBeNull();
    expect(HP.watchScore(live(2, 2, 3), { sport: 'hockey', periods: 3 }).reasons).toEqual(['Live', 'Tied', 'Late']);
    expect(HP.watchScore(live(3, 2, 4), { sport: 'hockey', periods: 3 }).reasons).toEqual(['Live', 'Close game', 'Late']);
    expect(HP.watchScore(live(1, 0, 1), { sport: 'soccer', periods: 2 })).toBeNull();
    expect(HP.watchScore(live(1, 0, 2), { sport: 'soccer', periods: 2 }).reasons).toEqual(['Live', 'Close game', 'Late']);
    expect(HP.watchScore(live(1, 3, 3), { sport: 'hockey', periods: 3 })).toBeNull();
    expect(HP.watchScore(live(20, 27, 4), { sport: 'football', periods: 4 }).reasons).toContain('Close game');
  });
  it('never looks at the score in spoiler-free mode', () => {
    const g = game({ state: 'in', away: T('A', 2), home: T('B', 2), period: 3 });
    expect(HP.watchScore(g, { sport: 'hockey', periods: 3, hide: true })).toBeNull();
    expect(HP.watchScore(g, { sport: 'hockey', periods: 3, hide: true, fav: true }).reasons).toEqual(['Live', 'Your team']);
  });
  it('notes big games from their headline', () => {
    expect(HP.watchScore(game({ note: 'Eastern Conference Finals - Game 4' }), {}).reasons).toEqual(['Eastern Conference Finals - Game 4']);
    expect(HP.watchScore(game({ note: 'x'.repeat(80) + ' playoff' }), {}).reasons[0].length).toBe(48);
    expect(HP.watchScore(game({ note: 'Regular Season - Game 3 around the horn, Cupertino' }), {})).toBeNull();
  });
  it('picks the best few that are live or start soon, best first', () => {
    const items = [
      { g: game({ id: 'late', date: '2026-01-16T20:00:00-05:00' }), ctx: { fav: true } },       // too far away
      { g: game({ id: 'old', date: '2026-01-15T10:00:00-05:00' }), ctx: { fav: true } },        // long over
      { g: game({ id: 'ranked', away: T('A', null, 3), home: T('B', null, 8) }), ctx: {} },
      { g: game({ id: 'mine', date: '2026-01-15T22:00:00-05:00' }), ctx: { fav: true } },
      { g: game({ id: 'dull' }), ctx: {} },
      { g: game({ id: 'close', state: 'in', away: T('A', 50), home: T('B', 52), period: 4 }), ctx: { sport: 'basketball', periods: 4 } },
    ];
    expect(HP.watchPicks(items, { now: NOW }).map((p) => p.g.id)).toEqual(['mine', 'close', 'ranked']);
    expect(HP.watchPicks(items, { now: NOW, n: 2 }).map((p) => p.g.id)).toEqual(['mine', 'close']);
  });
  it('keeps a game with no set time, whatever its placeholder hour', () => {
    const items = [{ g: game({ id: 'tbd', tbd: true, date: '2026-01-17T05:00:00-05:00' }), ctx: { fav: true } }];
    expect(HP.watchPicks(items, { now: NOW }).map((p) => p.g.id)).toEqual(['tbd']);
  });
});

describe("Yesterday's scores widget", () => {
  it('can be added but is not in the default layout, and a saved layout keeps it', () => {
    const HP = loadHP();
    expect(HP.WIDGETS).toContain('yesterday');
    expect(JSON.stringify(HP.settings.get().layout)).not.toContain('yesterday');
    const kept = loadHP({ settings: { layout: [{ cols: '1', items: [['yesterday']] }] } });
    kept.settings.sanitize();
    expect(JSON.stringify(kept.settings.get().layout)).toContain('yesterday');
  });
});

describe('gamesLive setting', () => {
  it('is on for a new dashboard, off for a save without it, and keeps only true or false', () => {
    expect(loadHP().settings.get().gamesLive).toBe(true);
    expect(loadHP({ settings: '{}' }).settings.get().gamesLive).toBe(false);
    const bad = loadHP({ settings: JSON.stringify({ gamesLive: 'yes' }) });
    bad.settings.sanitize();
    expect(bad.settings.get().gamesLive).toBe(false);
    const on = loadHP({ settings: JSON.stringify({ gamesLive: true }) });
    on.settings.sanitize();
    expect(on.settings.get().gamesLive).toBe(true);
  });
});

describe('the default dashboard', () => {
  it('leaves a saved dashboard as it was', () => {
    const layout = [{ cols: '1', items: [['games']] }];
    const HP = loadHP({ files: ALL, settings: { greetingWidget: true, layout, widgetPrefs: {} } });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.layout).toEqual(layout);
    expect(s.widgetPrefs).toEqual({});
    expect(s.gamesLive).toBe(false);
  });
});

describe('spoiler-free teams and the league tab order', () => {
  it('hides a game when either team is hidden, or everything is', () => {
    const HP = loadHP();
    const game = { league: 'nhl', home: { id: '29' }, away: { id: '6' } };
    expect(HP.hidesGame(game)).toBe(false);
    HP.settings.set({ spoilerTeams: ['nhl:6'] });
    expect(HP.hidesGame(game)).toBe(true);
    expect(HP.hidesTeam('nhl', '29')).toBe(false);
    HP.settings.set({ spoilerTeams: [], hideScores: true });
    expect(HP.hidesTeam('nhl', '29')).toBe(true);
  });
  it('puts the chosen order first and then in-season leagues', () => {
    const HP = loadHP();
    const january = new Date(2026, 0, 15);
    HP.settings.set({ leagues: ['nhl', 'nfl', 'mlb'], tabOrder: ['mlb'] });
    expect(HP.tabLeagues(january)).toEqual(['mlb', 'nhl', 'nfl']);
    HP.settings.set({ tabSeason: true });
    expect(HP.tabLeagues(january)).toEqual(['nhl', 'nfl', 'mlb']);
    expect(HP.tabLeagues(new Date(2026, 6, 15))).toEqual(['mlb', 'nhl', 'nfl']);
  });
  it('has a season for real leagues only', () => {
    const HP = loadHP();
    expect(Object.keys(HP.SEASON_MONTHS).filter((id) => !HP.leagues[id])).toEqual([]);
  });
  it('keeps only known values from a saved file', () => {
    const HP = loadHP({ settings: JSON.stringify({ tabOrder: ['mlb', 'nope', 'mlb'], spoilerTeams: ['nhl:29', 'nope:1', '<x>', 5], tabSeason: 'yes', sinceVisit: 0 }) });
    HP.settings.sanitize();
    const s = HP.settings.get();
    expect(s.tabOrder).toEqual(['mlb']);
    expect(s.spoilerTeams).toEqual(['nhl:29']);
    expect(typeof s.tabSeason).toBe('boolean');
    expect(typeof s.sinceVisit).toBe('boolean');
  });
});

describe('the old stream delay setting', () => {
  it('is dropped from a saved file', () => {
    const HP = loadHP({ settings: JSON.stringify({ streamDelay: 60 }) });
    HP.settings.sanitize();
    expect(HP.settings.get()).not.toHaveProperty('streamDelay');
  });
});

describe('syncing a game to a stream', () => {
  const T = Date.UTC(2026, 0, 15, 20, 0, 0);
  // Second period: the clock starts at 20:00, a home goal with 19:00 left a minute later, another with 17:00 left three minutes in.
  const timeline = [[0, 1200, 0], [60, 1140, 1], [180, 1020, 2]].map(([sec, left, home]) => ({ w: T + sec * 1000, n: 2, period: 2, s: left, clock: `${left / 60}:00`, away: 0, home }));
  const team = (score) => ({ id: score === null ? 'a' : 'h', score, linescores: [], record: '' });
  const game = (home, extra) => Object.assign({ id: '1', league: 'nhl', state: 'in', home: team(home), away: Object.assign(team(0), { id: 'a' }), period: 2, clock: '17:00' }, extra);
  const setup = () => {
    vi.useFakeTimers({ now: T + 200 * 1000 });
    localStorage.clear();
    const HP = loadHP();
    HP.sync.reload();
    let home = 2;
    const read = async (key = 'nhl:sb:x') => { vi.advanceTimersByTime(21000); return HP.cache.wrap(key, 20000, async () => [game(home)], false); };
    return { HP, read, score: (n) => { home = n; } };
  };
  afterEach(() => vi.useRealTimers());

  it('works out how far behind the stream is from its game clock', () => {
    const { HP } = setup();
    const lag = (s, n = 2) => HP.sync.lagFor(timeline, { n, s }, false, T + 200 * 1000) / 1000;
    expect(lag(1140)).toBe(140); // the moment of a play
    expect(lag(1170)).toBe(170); // between two plays the clock runs from the earlier one
    expect(lag(1021)).toBe(21); // a second before the later play
    expect(lag(1010)).toBe(10); // after the last play it runs on
    expect(lag(0)).toBe(0); // and never ahead of now
    expect(lag(1200, 1)).toBe(200); // a period before the plays start
    expect(lag(1200, 3)).toBe(0); // a period not begun
  });

  it('takes the first play to reach a count of outs, as baseball has no clock', () => {
    const { HP } = setup();
    const outs = [0, 0, 1, 2].map((n, i) => ({ w: T + i * 60000, n: 1, s: -n, away: 0, home: 0 }));
    expect(HP.sync.lagFor(outs, { n: 1, s: -1 }, true, T + 300000)).toBe(180000);
    expect(HP.sync.lagFor(outs, { n: 1, s: -3 }, true, T + 300000)).toBe(0);
  });

  it('gives a synced game as it stood that long ago, and leaves the others live', async () => {
    const { HP, read } = setup();
    HP.sync.set('nhl', '1', 120000, timeline);
    const [g] = await read(); // 221 s in, so 101 s: one goal, 41 s ago
    expect([g.home.score, g.clock, g.state]).toEqual([1, '18:19', 'in']);
    HP.sync.set('nhl', '1', 0);
    expect((await read())[0].home.score).toBe(2);
    expect(HP.sync.lag('nhl', '1')).toBe(0);
  });

  it('says when a held score comes due, with no further request', async () => {
    const { HP, read } = setup();
    const moved = vi.fn();
    HP.cache.onScores(moved);
    HP.sync.set('nhl', '1', 120000, timeline);
    await read();
    vi.advanceTimersByTime(1);
    moved.mockClear();
    vi.advanceTimersByTime(80000); // the second goal, at 180 s, is due at 300 s
    expect(moved).toHaveBeenCalledWith('nhl', false);
  });

  it('is kept over a reload, and dropped after half a day', () => {
    const { HP } = setup();
    HP.sync.set('nhl', '1', 60000, timeline);
    HP.sync.reload();
    expect(HP.sync.lag('nhl', '1')).toBe(60000);
    vi.advanceTimersByTime(13 * 3600 * 1000);
    expect(HP.sync.lag('nhl', '1')).toBe(0);
  });

  it('holds the final back until the rest of the plays have been read', async () => {
    const { HP } = setup();
    const gameFull = vi.fn(async () => {});
    HP.leagues.nhl.gameFull = gameFull;
    HP.sync.set('nhl', '1', 120000, timeline);
    vi.advanceTimersByTime(3600 * 1000);
    const final = async () => [game(7, { state: 'post' })];
    const [g] = await HP.cache.wrap('nhl:sb:x', 20000, final, false);
    expect([g.state, g.home.score]).toEqual(['in', 2]);
    await vi.advanceTimersByTimeAsync(1);
    expect(gameFull).toHaveBeenCalledWith('1', true);
    HP.sync.set('nhl', '1', 120000, timeline, true); // the plays now run to the end
    expect((await HP.cache.wrap('nhl:sb:x', 20000, final, false))[0].state).toBe('post');
  });

  it('keeps live leaders and the running aggregate off a rebuilt game', () => {
    const { HP } = setup();
    const g = HP.rewindGame(game(2, { aggregate: 'Agg: 3–2', home: Object.assign(team(2), { leaders: [{}] }) }), timeline[1], false);
    expect([g.aggregate, g.home.leaders]).toEqual(['', []]);
  });

  it('survives a full storage, follows another tab, and drops what is broken or old', () => {
    const { HP } = setup();
    HP.sync.set('nhl', '1', 60000, timeline);
    HP.cache.clear();
    expect(HP.sync.lag('nhl', '1')).toBe(60000);
    const moved = vi.fn();
    HP.cache.onScores(moved);
    localStorage.setItem('hp:sync', JSON.stringify({ 'nhl:2': { lag: 30000, at: Date.now(), tl: [null, 'x', ...timeline] }, 'nhl:3': { lag: 30000, at: 1e15, tl: [] } }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'hp:sync' }));
    vi.advanceTimersByTime(1);
    expect([HP.sync.lag('nhl', '1'), HP.sync.lag('nhl', '2'), HP.sync.lag('nhl', '3')]).toEqual([0, 30000, 0]);
    expect(moved).toHaveBeenCalledWith('nhl', true);
    expect(Object.keys(JSON.parse(localStorage.getItem('hp:sync')))).toEqual(['nhl:2']);
    HP.sync.clear();
    expect(localStorage.getItem('hp:sync')).toBeNull();
  });

  it('leaves other tabs alone when only the saved plays change, and shows a postponed game once reached', async () => {
    const { HP } = setup();
    HP.sync.set('nhl', '1', 60000, timeline);
    vi.advanceTimersByTime(1);
    const moved = vi.fn();
    HP.cache.onScores(moved);
    const other = JSON.parse(localStorage.getItem('hp:sync'));
    other['nhl:1'].tl = timeline.slice(0, 2);
    localStorage.setItem('hp:sync', JSON.stringify(other));
    window.dispatchEvent(new StorageEvent('storage', { key: 'hp:sync' }));
    vi.advanceTimersByTime(1);
    expect(moved).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60000);
    const off = { timeline, game: game(2, { state: 'postponed' }) };
    expect((await HP.cache.wrap('nhl:gamefull14:1', 20000, async () => off, false)).game.state).toBe('postponed');
  });

  it('does not trust a power play or a score from long before the moment on show', async () => {
    const { HP } = setup();
    HP.sync.set('nhl', '1', 60000, timeline);
    const page = () => ({ timeline, game: game(2, { powerPlay: { seconds: 90 } }), goals: [], plays: [], shots: [], winProb: null, teamStats: [], box: [], leaders: [], stars: [], lineups: [] });
    const read = () => HP.cache.wrap('nhl:gamefull14:1', 1000, async () => page(), false);
    await read();
    vi.advanceTimersByTime(70000);
    expect((await read()).game.powerPlay).toEqual({ seconds: 90 });
    vi.advanceTimersByTime(3600 * 1000);
    expect((await read()).game.powerPlay).toBeNull();
  });

  it('rebuilds the game page from the plays, holding back what the plays cannot rebuild', async () => {
    const { HP } = setup();
    const lineup = { teamId: 'h', starters: [{ id: '1', out: true }], bench: [{ id: '2', in: true }], rows: [[{ id: '1', out: true }]] };
    const page = {
      timeline, game: game(2), goals: [{ at: T + 60000 }, { at: T + 180000 }], plays: [{ wall: T + 60000 }, { wall: T + 180000 }], shots: [{ wall: T + 180000 }],
      winProb: { home: Array(10).fill(50), points: Array(10).fill(null), walls: Array(10).fill(T), breaks: [], swing: {} },
      teamStats: [1], box: [1], leaders: [1], stars: [1], lineups: [lineup], recap: {}, seriesSummary: 's',
    };
    HP.sync.set('nhl', '1', 120000, timeline);
    const d = await HP.cache.wrap('nhl:gamefull14:1', 20000, async () => page, false);
    expect(d.game.home.score).toBe(1);
    expect(d.game.home.linescores).toEqual(['0', '1']);
    expect([d.goals.length, d.plays.length, d.shots.length, d.winProb.home.length]).toEqual([1, 1, 0, 10]);
    expect([d.box, d.teamStats, d.recap]).toEqual([[], [], null]);
    expect(d.lineups[0].bench[0].in).toBe(false);
    expect(d.lineups[0].rows[0][0].out).toBe(false);
    expect(d.lineups[0].starters[0].stats).toEqual({}); // today's numbers would run ahead of the stream
  });

  it('gives the play by play only up to the stream', async () => {
    const { HP } = setup();
    HP.sync.set('nhl', '1', 120000, timeline);
    const plays = await HP.cache.wrap('nhl:live:1', 20000, async () => [{ wall: T + 60000 }, { wall: T + 180000 }, { wall: 0 }], false);
    expect(plays).toHaveLength(1);
  });
});

describe('the place Full width remembers', () => {
  const ids = ['yesterday~10', 'countdown~10', 'standings~10', 'schedule~10', 'rankings~10', 'upcoming~10', 'leaders~10', 'players~10', 'tonight~10', 'weather', 'calendar']; // long enough to pass the usual length cap
  const good = JSON.stringify({ c: 0, above: ids, below: ids, row: ['games'], h: '420' });

  it('keeps a well formed one and drops anything else', () => {
    const bad = ['{', '"x"', good.replace('"c":0', '"c":0.5'), good.replace('"c":0', '"c":3'), good.replace('["games"]', '"games"'), good.replace('"420"', '"tall"')];
    const widgetPrefs = { 'news.fitAt': good, 'news.fitAt:nhl': good };
    bad.forEach((v, i) => { widgetPrefs[`schedule.fitAt:t${i}`] = v; });
    const HP = loadHP({ settings: JSON.stringify({ widgetPrefs }) });
    HP.settings.sanitize();
    expect(Object.keys(HP.settings.get().widgetPrefs).filter((k) => k.includes('fitAt'))).toEqual(['news.fitAt', 'news.fitAt:nhl']);
    expect(HP.settings.get().widgetPrefs['news.fitAt']).toBe(good);
  });
});

describe('full width rows', () => {
  const sec = { cols: '2-1', items: [['standings']], more: [[['games'], ['news']], [['schedule', 'links']], [[], []]] };

  it('survive a reload and a share code, beside rows with columns', () => {
    const HP = loadHP({ files: ALL, settings: { greetingWidget: true, layout: [sec] } });
    HP.settings.sanitize();
    expect(HP.settings.get().layout).toEqual([sec]);
    expect(HP.readLayoutCode(HP.layoutCode('a', [sec])).layout).toEqual([sec]);
  });

  it('do not count towards the row limit, and an empty one is dropped', () => {
    const HP = loadHP({ files: ALL });
    const columns = Array.from({ length: HP.MAX_ROWS }, () => [[], []]);
    const [out] = HP.cleanLayout([{ cols: '1-1', items: [['games']], more: [...columns, [['news']], [['bogus']]] }]);
    expect(out.more).toEqual([...columns, [['news']]]);
  });
});

describe('card heights with saved layouts', () => {
  it('travel in a share code, and only good ones are kept', () => {
    const HP = loadHP({ files: ALL });
    const layout = [{ cols: '1', items: [['games']] }];
    const got = HP.readLayoutCode(HP.layoutCode('a', layout, { games: '420', news: 'row', 'schedule~2': '300', bogus: '300', links: '5' }));
    expect(got.heights).toEqual({ games: '420', news: 'row', 'schedule~2': '300' });
    expect(HP.readLayoutCode(HP.layoutCode('a', layout))).not.toHaveProperty('heights');
  });

  it('are checked on saved layouts, and layouts saved without any stay that way', () => {
    const layout = [{ cols: '1', items: [['games']] }];
    const HP = loadHP({ files: ALL, settings: { layoutPresets: [{ name: 'old', layout }, { name: 'new', layout, heights: { games: '420', news: {} } }, { name: 'junk', layout, heights: 'x' }] } });
    HP.settings.sanitize();
    expect(HP.settings.get().layoutPresets.map((p) => p.heights)).toEqual([undefined, { games: '420' }, undefined]);
  });
});

describe('widget height', () => {
  it('keeps a row match or a sensible number of pixels, and drops anything else', () => {
    const HP = loadHP({ settings: JSON.stringify({ widgetPrefs: { 'schedule.height': 'row', 'standings.height': '520', 'news.height': '10', 'games.height': '99999', 'links.height': '40px', 'schedule.height:eng.1': '300', 'news.height:nhl': 'tall' } }) });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).toEqual({ 'schedule.height': 'row', 'standings.height': '520', 'schedule.height:eng.1': '300' });
  });
});

describe('page layouts', () => {
  it('keeps only real page kinds, sports and parts', () => {
    const HP = loadHP();
    HP.settings.get().pageLayouts = {
      'team:hockey': { order: ['roster', 'nope', 'roster', 'schedule'], hidden: ['news', '__proto__'], width: { roster: 'half', news: 'huge', nope: 'full' } },
      'player:basketball': { order: 'career', hidden: null },
      'game:hockey': { order: ['schedule'] },
      'team:curling': { order: ['schedule'] },
      'team:football': 'x',
    };
    HP.settings.sanitize();
    expect(HP.settings.get().pageLayouts).toEqual({
      'team:hockey': { order: ['roster', 'schedule'], hidden: ['news'], width: { roster: 'half' } },
      'player:basketball': { order: [], hidden: [], width: {} },
    });
    HP.settings.get().pageLayouts = ['x'];
    HP.settings.sanitize();
    expect(HP.settings.get().pageLayouts).toEqual({});
  });
});

describe('settings saved by another tab', () => {
  const KEY = 'hp:settings:v1';
  const theirs = (patch) => {
    localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY)), ...patch }));
    window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: localStorage.getItem(KEY) }));
  };
  const load = () => { const HP = loadHP(); HP.settings.sanitize(); return HP; };

  it('are taken up, so the next change here keeps them', () => {
    const HP = load();
    HP.settings.set({ newsCbs: true, venueWeather: true });
    const seen = [];
    HP.settings.onChange((p) => seen.push(p));
    theirs({ newsCbs: false, venueWeather: false });
    expect(seen).toHaveLength(1);
    expect(seen[0].external).toBe(true);
    HP.settings.set({ view: 'nhl' });
    expect(JSON.parse(localStorage.getItem(KEY))).toMatchObject({ newsCbs: false, venueWeather: false, view: 'nhl' });
  });
  it('leave this tab where it is, and say nothing when only the tab on screen differs', () => {
    const HP = load();
    const seen = [];
    HP.settings.onChange((p) => seen.push(p));
    theirs({ view: 'nhl' });
    expect(seen).toEqual([]);
    expect(HP.settings.get().view).toBe('home');
  });
  it('are looked for again when Back brings the page out of the cache, and unreadable ones are ignored', () => {
    const HP = load();
    localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY)), userName: 'Sam' }));
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
    expect(HP.settings.get().userName).toBe('Sam');
    localStorage.setItem(KEY, '{');
    HP.settings.refresh();
    expect(HP.settings.get().userName).toBe('Sam');
  });
});

describe('quick link names', () => {
  it('lose characters that cannot be seen, but keep what holds an emoji together', () => {
    const HP = loadHP();
    expect(HP.linkName(' Bank \u202Emoc.elpmaxe ')).toBe('Bank moc.elpmaxe');
    expect(HP.linkName('\u200B')).toBe('');
    expect(HP.linkName('👨\u200D👩\u200D👧')).toBe('👨\u200D👩\u200D👧');
    HP.settings.set({ links: [{ name: '\u200B', url: 'https://example.com/' }, { name: 'A\u202E', url: 'https://example.com/a' }] });
    HP.settings.sanitize();
    expect(HP.settings.get().links.map((l) => l.name)).toEqual(['example.com', 'A']);
  });
});

describe('another tab saving while this page is still loading', () => {
  it('never empties the followed teams, and its change is not written over', () => {
    const HP = loadHP({ files: ['js/util.js', 'js/core.js'], settings: { favorites: { nhl: { teams: ['29'], players: [] } }, leagues: ['nhl'] } });
    const KEY = 'hp:settings:v1';
    localStorage.setItem(KEY, JSON.stringify({ favorites: { nhl: { teams: ['29'], players: [] } }, leagues: ['nhl'], userName: 'Sam' }));
    window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: localStorage.getItem(KEY) }));
    expect(HP.settings.get()).toMatchObject({ userName: 'Sam', leagues: ['nhl'], favorites: { nhl: { teams: ['29'] } } });
  });
});

describe('names that would not show', () => {
  it('drops a link name made only of blank characters, and never leaves half an emoji', () => {
    const HP = loadHP();
    for (const v of ['\u3164', '\u115F', '\u200D']) expect(HP.linkName(v)).toBe('');
    expect(HP.linkName('a'.repeat(39) + '😀')).toBe('a'.repeat(39));
  });
});

describe('a saved name that is not text', () => {
  it('is dropped, and a long one is cut whole', () => {
    const name = (userName) => { const HP = loadHP({ settings: { userName } }); HP.settings.sanitize(); return HP.settings.get().userName; };
    expect(name(5)).toBe('');
    expect(name('a'.repeat(29) + '😀')).toBe('a'.repeat(29));
  });
});
