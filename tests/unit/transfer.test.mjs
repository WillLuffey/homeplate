import { describe, expect, it, vi } from 'vitest';
import { loadHP, ALL_FILES } from './load.mjs';

const load = (opts = {}) => {
  const HP = loadHP({ files: [...ALL_FILES, 'js/transfer.js'], ...opts });
  HP.settings.sanitize();
  return HP;
};
/** What the other device holds after opening the link. */
const arrive = async (code, before) => {
  const text = `https://homeplate.page/#setup=${code}`;
  const HP = load(before);
  HP.settings.import(JSON.stringify(await HP.transfer.read(text)));
  return HP.settings.get();
};
const plain = (o) => `HPS0.${Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url')}`;

describe('moving a setup to another device', () => {
  it('carries teams, players, layouts and settings across', async () => {
    const HP = load();
    HP.favs.toggleTeam('nhl', '29');
    HP.favs.toggleTeam('nfl', '17');
    HP.favs.togglePlayer('nhl', { id: '4024854', name: 'Zoë Skater', teamId: '29', pos: 'C', jersey: '9', headshot: '' });
    HP.settings.set({ userName: 'Åsa', theme: 'forest', hideScores: true, alertBrowser: true });
    const sent = JSON.parse(HP.settings.export());
    const code = await HP.transfer.code();
    expect(code).toMatch(/^HPS1\.[A-Za-z0-9_-]+$/);

    const got = await arrive(code);
    for (const k of ['favorites', 'userName', 'theme', 'hideScores', 'mainTeam', 'layout', 'tabLayouts', 'leagues']) expect(got[k]).toEqual(sent[k]);
    expect([...got.seededTabs].sort()).toEqual([...sent.seededTabs].sort());
    expect(got.widgetPrefs).toEqual(sent.widgetPrefs);
    expect(got.alertBrowser).toBe(false); // each device decides about notifications
  });

  it('leaves out untouched sport tabs and keeps changed ones', async () => {
    const HP = load();
    const s = HP.settings.get();
    const tl = { ...s.tabLayouts, nhl: [{ cols: '1', items: [['clock']] }] };
    const prefs = { ...s.widgetPrefs, 'schedule.height:nfl': '400' };
    delete tl.mlb; // switched back to the shared layout
    HP.settings.set({ tabLayouts: tl, widgetPrefs: prefs });
    const code = await HP.transfer.code();
    const sent = await HP.transfer.read(code);
    expect(Object.keys(sent.tabLayouts).sort()).toEqual(['nfl', 'nhl']);

    const got = await arrive(code);
    expect(got.tabLayouts.nhl).toEqual(tl.nhl);
    expect(got.widgetPrefs['schedule.height:nfl']).toBe('400');
    expect(got.tabLayouts.mlb).toBeUndefined();
    expect(got.tabLayouts.nba).toEqual(tl.nba);
    expect(got.widgetPrefs['schedule.height:nba']).toBe('row');
  });

  it('sends a dashboard whose tabs share one layout as it is', async () => {
    const HP = load({ settings: { greetingWidget: true } });
    const got = await HP.transfer.read(await HP.transfer.code());
    expect(got.seededTabs).toBeNull();
  });

  it('still works in a browser that cannot compress', async () => {
    const HP = load();
    vi.stubGlobal('CompressionStream', undefined);
    const code = await HP.transfer.code();
    vi.unstubAllGlobals();
    expect(code.startsWith('HPS0.')).toBe(true);
    expect((await HP.transfer.read(code)).theme).toBe(HP.settings.get().theme);
  });

  it('builds the link from the page address, or homeplate.page off the web', () => {
    const HP = load();
    expect(HP.transfer.link('C', new URL('http://localhost:4173/nfl'))).toBe('http://localhost:4173/#setup=C');
    expect(HP.transfer.link('C', new URL('https://x.test/homeplate/nhl?a=1#b'))).toBe('https://x.test/homeplate/#setup=C');
    expect(HP.transfer.link('C', { protocol: 'file:' })).toBe('https://homeplate.page/#setup=C');
    expect(HP.transfer.link('C', { protocol: 'chrome-extension:' })).toBe('https://homeplate.page/#setup=C');
    expect(HP.transfer.isSetupHash('#setup=C')).toBe(true);
    expect(HP.transfer.isSetupHash('#/team/nhl/29')).toBe(false);
  });

  it('reads nothing from anything else', async () => {
    const HP = load();
    const bad = ['', null, 'hello', 'HP1.abcd', 'HPS1.!!!!', 'HPS1.AAAA', plain('not json'), plain([1]), plain({ favorites: {} }), plain({ layout: [] }), `HPS0.${'A'.repeat(70000)}`];
    for (const text of bad) expect(await HP.transfer.read(text)).toBeNull();
  });

  it('refuses a code that unpacks to far more than any settings', async () => {
    const HP = load();
    const zlib = await import('node:zlib');
    const bomb = `HPS1.${zlib.deflateRawSync(JSON.stringify({ favorites: {}, layout: [], x: 'a'.repeat(3e6) })).toString('base64url')}`;
    expect(bomb.length).toBeLessThan(60000);
    expect(await HP.transfer.read(bomb)).toBeNull();
  });

  it('says what a setup holds, ignoring what it does not know', () => {
    const HP = load();
    const x = HP.transfer.summary({
      favorites: { nhl: { teams: ['29', 'nope'], players: [{}, {}] }, nfl: { teams: 'x' }, madeup: { teams: ['1'] } },
      links: [{ url: 'https://example.com/a' }, { url: 'javascript:alert(1)' }, null, { url: 'https://example.com/b' }],
    });
    expect(x).toEqual({ teams: ['Columbus Blue Jackets'], players: 2, links: [{ name: 'example.com', host: 'example.com' }, { name: 'example.com', host: 'example.com' }], optIns: [], search: [], spoilers: false });
    expect(HP.transfer.summary({ favorites: {} })).toEqual({ teams: [], players: 0, links: [], optIns: [], search: [], spoilers: false });
  });

  it('lists no more links than are kept, by name and site', () => {
    const HP = load();
    const links = Array.from({ length: 30 }, (_, i) => ({ name: ` Link ${i} `, url: `https://s${i}.example.com/` }));
    const x = HP.transfer.summary({ favorites: {}, links });
    expect(x.links).toHaveLength(24);
    expect(x.links[23]).toEqual({ name: 'Link 23', host: 's23.example.com' });
  });

  it('lists teams however their ids are written, and hides no direction marks in link names', () => {
    const HP = load();
    const x = HP.transfer.summary({ favorites: { nhl: { teams: [29, '29', { toString: 1 }] } }, links: [{ name: 'Bank \u202E', url: 'https://example.com/' }] });
    expect(x.teams).toEqual(['Columbus Blue Jackets']);
    expect(x.links).toEqual([{ name: 'Bank', host: 'example.com' }]);
  });

  it('refuses settings too large to unpack, however well they compress', async () => {
    const HP = load();
    HP.settings.set({ userName: 'x'.repeat(2.1e6) });
    await expect(HP.transfer.code()).rejects.toThrow('too big');
  });

  it('names the opt-in features a setup would switch on', () => {
    const HP = load();
    const o = { favorites: {}, newsCbs: true, venueWeather: true, weather: { name: 'Boston' }, layout: [{ cols: '1', items: [['war~2']] }] };
    expect(HP.transfer.summary(o).optIns).toEqual(['CBS Sports news', 'weather at the venue', 'MLB WAR leaders', 'weather for the city in this setup']);
    const moved = { ...o, weather: { lat: 1, lon: 2 } };
    expect(HP.transfer.summary(moved, { ...o, weather: { lat: 3, lon: 4 } }).optIns).toEqual(['weather for the city in this setup']);
    expect(HP.transfer.summary(o, o).optIns).toEqual([]); // this device already has them
  });

  it('keeps the settings it had when a file or link cannot be read', () => {
    const HP = load();
    HP.favs.toggleTeam('nhl', '29');
    const before = HP.settings.export();
    const odd = { favorites: { nhl: { teams: [{ toString: 1 }, '1'], players: [{ id: { toString: 1 } }] } }, layout: [] };
    HP.settings.import(JSON.stringify(odd)); // ids that aren't text are dropped
    expect(HP.settings.get().favorites.nhl).toEqual({ teams: ['1'], players: [] });
    HP.settings.import(before);
    vi.spyOn(HP, 'cleanLayout').mockImplementationOnce(() => { throw new Error('unreadable'); });
    expect(() => HP.settings.import(JSON.stringify(odd))).toThrow('unreadable');
    expect(HP.settings.export()).toBe(before);
    vi.restoreAllMocks();
  });

  it('refuses to make a link the other device would not read', async () => {
    const HP = load();
    vi.stubGlobal('CompressionStream', undefined);
    HP.settings.set({ userName: 'x'.repeat(60000) });
    await expect(HP.transfer.code()).rejects.toThrow('too big');
    vi.unstubAllGlobals();
  });

  it('can tell a browser that is too old from a broken link', () => {
    const HP = load();
    expect(HP.transfer.tooOld('#setup=HPS1.abc')).toBe(false);
    vi.stubGlobal('DecompressionStream', undefined);
    expect(HP.transfer.tooOld('#setup=HPS1.abc')).toBe(true);
    expect(HP.transfer.tooOld('hello')).toBe(false);
    vi.stubGlobal('DecompressionStream', class { constructor() { throw new TypeError('format'); } });
    expect(HP.transfer.tooOld('#setup=HPS1.abc')).toBe(true);
    vi.unstubAllGlobals();
  });

  it('draws a QR code, unless the link is too long to scan', () => {
    const HP = load();
    const dark = new Set(['0,0', '1,2']);
    const qr = { addData: vi.fn(), make: vi.fn(), getModuleCount: () => 3, isDark: (r, c) => dark.has(`${r},${c}`) };
    const svg = HP.transfer.qrSvg('https://x', () => qr);
    expect(qr.addData).toHaveBeenCalledWith('https://x', 'Byte');
    expect(svg).toContain('viewBox="0 0 11 11"');
    expect(svg).toContain('d="M4 4h1v1h-1zM6 5h1v1h-1z"');
    expect(HP.transfer.qrSvg('x'.repeat(HP.transfer.MAX_QR + 1), () => qr)).toBe('');
  });
});

describe('what a setup would change without saying', () => {
  const o = (more) => ({ favorites: {}, ...more });
  it('says when it turns spoiler-free mode off, for everything or for a team', () => {
    const HP = load();
    const spoils = (theirs, mine) => HP.transfer.summary(o(theirs), o(mine)).spoilers;
    expect(spoils({}, { hideScores: true })).toBe(true);
    expect(spoils({ hideScores: true }, { hideScores: true })).toBe(false);
    expect(spoils({}, { spoilerTeams: ['nhl:29'] })).toBe(true);
    expect(spoils({ spoilerTeams: ['nhl:29'] }, { spoilerTeams: ['nhl:29'] })).toBe(false);
    expect(spoils({ hideScores: true }, { spoilerTeams: ['nhl:29'] })).toBe(false);
  });
  it('says when it adds the Weather widget for a city already saved here', () => {
    const HP = load();
    const weather = { name: 'Columbus', lat: 1, lon: 2 };
    const withWidget = { weather, layout: [{ cols: '1', items: [['weather']] }] };
    expect(HP.transfer.summary(o(withWidget), o({ weather, layout: [] })).optIns).toEqual(['weather for the city in this setup']);
    expect(HP.transfer.summary(o(withWidget), o(withWidget)).optIns).toEqual([]);
  });
});

describe('a spoiler list too long to be kept whole', () => {
  it('is compared as it would be saved', () => {
    const HP = load();
    const many = [...Array.from({ length: 100 }, (_, i) => `nhl:x${i}`), 'nhl:29'];
    expect(HP.transfer.summary({ favorites: {}, spoilerTeams: many }, { spoilerTeams: ['nhl:29'] }).spoilers).toBe(true);
  });
});

describe('a setup that changes the search engine', () => {
  it('says which one, and nothing when it is the same', () => {
    const HP = load();
    const o = { favorites: {}, widgetPrefs: { 'search.engine': 'espn' } };
    expect(HP.transfer.summary(o).search).toEqual([HP.searchEngine('espn').name]);
    expect(HP.transfer.summary(o, { widgetPrefs: { 'search.engine': 'espn' } }).search).toEqual([]);
    const plain = { favorites: {} };
    expect(HP.transfer.summary(plain, { widgetPrefs: { 'search.engine': 'espn' } }).search).toEqual([HP.searchEngine(HP.DEFAULT_ENGINE).name]);
    expect(HP.transfer.summary({ favorites: {}, widgetPrefs: { 'search.engine': HP.DEFAULT_ENGINE } }, { widgetPrefs: {} }).search).toEqual([]);
  });
});
