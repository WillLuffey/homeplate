import { describe, it, expect } from 'vitest';
import { loadHP, ALL_FILES } from './load.mjs';

describe('web search engines', () => {
  it('is offered under Add widget and sits beside the greeting on a new dashboard', () => {
    const HP = loadHP();
    expect(HP.WIDGETS).toContain('search');
    expect(HP.settings.get().layout[1]).toEqual({ cols: '2-1', items: [['greeting'], ['search']] });
  });
  it('knows each engine by id, all over https with one place for the words', () => {
    const HP = loadHP();
    const ids = HP.SEARCH_ENGINES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(['google', 'duckduckgo', 'bing', 'brave', 'ecosia', 'startpage', 'kagi']));
    HP.SEARCH_ENGINES.forEach((e) => { expect(e.url).toMatch(/^https:\/\//); expect(e.url.match(/\{q\}/g)).toHaveLength(1); });
    expect(HP.DEFAULT_ENGINE).toBe('google');
    expect(ids).toContain(HP.DEFAULT_ENGINE);
  });
  it('has a bundled logo for every engine', () => {
    const HP = loadHP({ files: [...ALL_FILES, 'js/icons.js'] });
    HP.SEARCH_ENGINES.forEach((e) => { expect(HP.searchIcon(e.id)).toMatch(/^<svg class="srch-logo".*<path fill="#[0-9A-F]{6}" d="[Mm]/); });
    expect(HP.searchIcon('evil')).toBe('');
  });
  it('builds a results address with the words encoded', () => {
    const HP = loadHP();
    expect(HP.searchUrl('google', '  blue   jackets & NHL?  ')).toBe('https://www.google.com/search?q=blue%20jackets%20%26%20NHL%3F');
    expect(HP.searchUrl('duckduckgo', 'a/b#c')).toBe('https://duckduckgo.com/?q=a%2Fb%23c');
    expect(HP.searchUrl('espn', 'lakers')).toBe('https://www.espn.com/search/_/q/lakers');
    expect(decodeURIComponent(HP.searchUrl('google', 'x'.repeat(500)).split('q=')[1])).toHaveLength(300);
    expect(HP.searchUrl('espn', 'a/b')).toBe('https://www.espn.com/search/_/q/a%2Fb');
  });
  it('gives nothing for empty words or an unknown engine', () => {
    const HP = loadHP();
    for (const q of ['', '   ', null, undefined]) expect(HP.searchUrl('google', q)).toBe('');
    for (const id of ['evil', '', undefined, '__proto__', 'javascript:alert(1)']) expect(HP.searchUrl(id, 'x')).toBe('');
  });
  it('keeps a known default engine and tab choice and drops anything else', () => {
    const ok = loadHP({ settings: { widgetPrefs: { 'search.engine': 'brave', 'search.target': 'new' } } });
    ok.settings.sanitize();
    expect(ok.settings.get().widgetPrefs).toMatchObject({ 'search.engine': 'brave', 'search.target': 'new' });
    const bad = loadHP({ settings: { widgetPrefs: { 'search.engine': 'https://evil.example/?q=', 'search.target': 'popup' } } });
    bad.settings.sanitize();
    expect(bad.settings.get().widgetPrefs['search.engine']).toBeUndefined();
    expect(bad.settings.get().widgetPrefs['search.target']).toBeUndefined();
  });
});
