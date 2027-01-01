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
    expect(HP.transfer.link('C', { protocol: 'http:', origin: 'http://localhost:4173' })).toBe('http://localhost:4173/#setup=C');
    expect(HP.transfer.link('C', { protocol: 'file:', origin: 'null' })).toBe('https://homeplate.page/#setup=C');
    expect(HP.transfer.link('C', { protocol: 'chrome-extension:', origin: 'x' })).toBe('https://homeplate.page/#setup=C');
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
    expect(x).toEqual({ teams: ['Columbus Blue Jackets'], players: 2, links: ['example.com'] });
    expect(HP.transfer.summary({ favorites: {} })).toEqual({ teams: [], players: 0, links: [] });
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
