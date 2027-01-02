import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadHP } from './load.mjs';

let HP;
beforeEach(() => { HP = loadHP({ files: ['js/util.js'] }); });
afterEach(() => { vi.useRealTimers(); });

describe('escaping and URLs', () => {
  it('escapes HTML special characters', () => {
    expect(HP.esc(`<img src=x onerror="a('b')">&`)).toBe('&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;');
  });
  it('turns null and undefined into an empty string', () => {
    expect(HP.esc(null)).toBe('');
    expect(HP.esc(undefined)).toBe('');
    expect(HP.esc(0)).toBe('0');
  });
  it('only lets absolute https URLs through', () => {
    expect(HP.safeUrl('https://a.espncdn.com/x.png')).toBe('https://a.espncdn.com/x.png');
    expect(HP.safeUrl('http://example.com')).toBe('');
    expect(HP.safeUrl('javascript:alert(1)')).toBe('');
    expect(HP.safeUrl('data:text/html,hi')).toBe('');
    expect(HP.safeUrl('/relative')).toBe('');
    expect(HP.safeUrl(undefined)).toBe('');
  });
});

describe('user links', () => {
  it('adds https:// when missing and only allows web addresses', () => {
    expect(HP.linkUrl('espn.com')).toBe('https://espn.com/');
    expect(HP.linkUrl(' http://example.org/a?b=1 ')).toBe('http://example.org/a?b=1');
    expect(HP.linkUrl('javascript:alert(1)')).toBe('');
    expect(HP.linkUrl('data:text/html,hi')).toBe('');
    expect(HP.linkUrl('nas.local:5000')).toBe('https://nas.local:5000/');
    expect(HP.linkUrl('localhost:3000/x')).toBe('https://localhost:3000/x');
    expect(HP.linkUrl('')).toBe('');
  });
});

describe('dates', () => {
  it('formats and parses YYYYMMDD in local time', () => {
    const d = new Date(2026, 0, 5, 23, 59);
    expect(HP.ymd(d)).toBe('20260105');
    const p = HP.parseYmd('20260105');
    expect([p.getFullYear(), p.getMonth(), p.getDate(), p.getHours()]).toEqual([2026, 0, 5, 12]);
    expect(HP.ymd(HP.parseYmd('2026-12-31'))).toBe('20261231');
  });
  it('adds days across month and year boundaries without mutating the input', () => {
    const d = new Date(2026, 11, 31, 12);
    expect(HP.ymd(HP.addDays(d, 1))).toBe('20270101');
    expect(HP.ymd(HP.addDays(d, -31))).toBe('20261130');
    expect(HP.ymd(d)).toBe('20261231');
  });
  it('compares calendar days, not times', () => {
    expect(HP.sameDay(new Date(2026, 0, 1, 0, 1), new Date(2026, 0, 1, 23, 59))).toBe(true);
    expect(HP.sameDay(new Date(2026, 0, 1, 23, 59), new Date(2026, 0, 2, 0, 0))).toBe(false);
  });
  it('labels today, yesterday and tomorrow', () => {
    vi.useFakeTimers({ now: new Date(2026, 0, 15, 20, 30), toFake: ['Date'] });
    expect(HP.fmtDayLabel(new Date(2026, 0, 15, 9))).toBe('Today');
    expect(HP.fmtDayLabel(new Date(2026, 0, 14, 9))).toBe('Yesterday');
    expect(HP.fmtDayLabel(new Date(2026, 0, 16, 9))).toBe('Tomorrow');
    expect(HP.fmtDayLabel(new Date(2026, 0, 20, 9))).not.toMatch(/Today|Yesterday|Tomorrow/);
  });
  it('knows how far local time is from US Eastern time', () => {
    // Tests run in America/New_York (see config/vitest.config.mjs).
    expect(HP.easternOffsetDiffHours(new Date('2026-01-15T12:00:00Z'))).toBe(0);
    expect(HP.easternOffsetDiffHours(new Date('2026-07-15T12:00:00Z'))).toBe(0);
  });
  it('formats 12 and 24 hour times', () => {
    const d = new Date(2026, 0, 15, 19, 5);
    expect(HP.fmtTime(d, false)).toMatch(/7:05\s?PM/i);
    expect(HP.fmtTime(d, true)).toMatch(/19:05/);
  });
  it('describes how long ago something happened', () => {
    vi.useFakeTimers({ now: new Date('2026-01-15T12:00:00Z'), toFake: ['Date'] });
    expect(HP.timeAgo('2026-01-15T11:59:30Z')).toBe('just now');
    expect(HP.timeAgo('2026-01-15T11:45:00Z')).toBe('15m ago');
    expect(HP.timeAgo('2026-01-15T09:00:00Z')).toBe('3h ago');
    expect(HP.timeAgo('2026-01-13T12:00:00Z')).toBe('2d ago');
  });
  it('builds ordinals, including the teens', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111].map(HP.ordinal))
      .toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th']);
  });
});

describe('colors', () => {
  it('converts between hex and RGB', () => {
    expect(HP.hexToRgb('#CE1126')).toEqual([206, 17, 38]);
    expect(HP.hexToRgb('nope')).toBeNull();
    expect(HP.rgbToHex([206, 17, 38])).toBe('#ce1126');
    expect(HP.rgbToHex([300, -5, 0])).toBe('#ff0000');
  });
  it('mixes colors and leaves bad input alone', () => {
    expect(HP.mix('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(HP.mix('#123456', '#abcdef', 0)).toBe('#123456');
    expect(HP.mix('bad', '#ffffff', 0.5)).toBe('bad');
  });
  it('computes WCAG contrast', () => {
    expect(HP.contrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(HP.contrast('#777777', '#777777')).toBeCloseTo(1, 5);
    expect(HP.luminance('#ffffff')).toBeCloseTo(1, 5);
  });
});

describe('cache', () => {
  it('returns fresh values and expires them after the time-to-live', () => {
    vi.useFakeTimers({ now: 1_000_000, toFake: ['Date'] });
    HP.cache.set('k', { a: 1 });
    expect(HP.cache.get('k', 5000)).toEqual({ a: 1 });
    vi.setSystemTime(1_000_000 + 6000);
    expect(HP.cache.get('k', 5000)).toBeUndefined();
    expect(HP.cache.stale('k')).toEqual({ a: 1 });
  });
  it('persists to localStorage so a reload can reuse it', () => {
    HP.cache.set('persisted', [1, 2]);
    HP.cache.set('memonly', 'x', false);
    expect(JSON.parse(localStorage.getItem('hp:c3:persisted')).v).toEqual([1, 2]);
    expect(localStorage.getItem('hp:c3:memonly')).toBeNull();
    HP = loadHP({ files: ['js/util.js'], clearStorage: false });
    expect(HP.cache.get('persisted', 60_000)).toEqual([1, 2]);
    expect(HP.cache.get('memonly', 60_000)).toBeUndefined();
  });
  it('throws away caches from older versions on load', () => {
    localStorage.setItem('hp:c:old', '{"t":0,"v":1}');
    localStorage.setItem('hp:c2:old2', '{"t":0,"v":2}');
    localStorage.setItem('hp:settings:v1', '{}');
    HP = loadHP({ files: ['js/util.js'], clearStorage: false });
    expect(localStorage.getItem('hp:c:old')).toBeNull();
    expect(localStorage.getItem('hp:c2:old2')).toBeNull();
    expect(localStorage.getItem('hp:settings:v1')).toBe('{}');
  });
  it('deletes corrupt JSON entries and rejects future timestamps in get()', () => {
    vi.useFakeTimers({ now: 1_000_000, toFake: ['Date'] });
    localStorage.setItem('hp:c3:bad1', '{not json');
    expect(HP.cache.get('bad1', 60_000)).toBeUndefined();
    expect(localStorage.getItem('hp:c3:bad1')).toBeNull();
    localStorage.setItem('hp:c3:bad2', '{not json');
    expect(HP.cache.stale('bad2', 60_000)).toBeUndefined();
    expect(localStorage.getItem('hp:c3:bad2')).toBeNull();
    localStorage.setItem('hp:c3:future', JSON.stringify({ t: 1_010_000, v: 'x' }));
    expect(HP.cache.get('future', 60_000)).toBeUndefined();
    expect(HP.cache.stale('future', 60_000)).toBeUndefined();
  });
  it('quota fallback clears localStorage cache while keeping in-memory entries', () => {
    HP.cache.set('warm', 'yes');
    const real = Storage.prototype.setItem;
    let calls = 0;
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k, v) {
      calls++;
      if (calls <= 2) throw new Error('QuotaExceededError');
      return real.call(this, k, v);
    });
    HP.cache.set('latest', 'kept');
    setItem.mockRestore();
    expect(HP.cache.get('warm', 60_000)).toBe('yes');
    expect(HP.cache.get('latest', 60_000)).toBe('kept');
    expect(localStorage.getItem('hp:c3:warm')).toBeNull();
    expect(JSON.parse(localStorage.getItem('hp:c3:latest')).v).toBe('kept');
  });
  it('clear() removes only cache keys', () => {
    localStorage.setItem('hp:settings:v1', '{}');
    HP.cache.set('a', 1);
    HP.cache.clear();
    expect(localStorage.getItem('hp:c3:a')).toBeNull();
    expect(localStorage.getItem('hp:settings:v1')).toBe('{}');
  });
  it('wrap() memoizes and falls back to stale data when the loader fails', async () => {
    vi.useFakeTimers({ now: 0, toFake: ['Date'] });
    const loader = vi.fn().mockResolvedValueOnce('first').mockRejectedValueOnce(new Error('offline'));
    expect(await HP.cache.wrap('w', 1000, loader)).toBe('first');
    expect(await HP.cache.wrap('w', 1000, loader)).toBe('first');
    expect(loader).toHaveBeenCalledTimes(1);
    vi.setSystemTime(5000);
    expect(await HP.cache.wrap('w', 1000, loader)).toBe('first');
    expect(loader).toHaveBeenCalledTimes(2);
  });
  it("wrap() counts, in the caller's run, answers it gave from stale data because the loader failed", async () => {
    vi.useFakeTimers({ now: 0, toFake: ['Date'] });
    await HP.cache.wrap('fb', 1000, async () => 1);
    vi.setSystemTime(5000);
    const run = HP.cache.run();
    expect(await HP.cache.wrap('fb', 1000, () => Promise.reject(new Error('offline')), true, run)).toBe(1);
    expect(run).toMatchObject({ found: 1, old: 1, fellBack: 1 });
    const other = HP.cache.run();
    expect(await HP.cache.wrap('ok', 1000, async () => 2, true, other)).toBe(2);
    expect(other.fellBack).toBe(0);
  });
  it('a full storage drops optional entries before anything else', () => {
    HP.cache.set('nhl:sb:1', 'optional', 'soft');
    HP.cache.set('keep', 'important');
    const real = Storage.prototype.setItem;
    let full = true;
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k, v) {
      if (full && localStorage.getItem('hp:c3:nhl:sb:1') !== null) throw new Error('QuotaExceededError');
      return real.call(this, k, v);
    });
    HP.cache.set('new', 'value');
    full = false;
    setItem.mockRestore();
    expect(localStorage.getItem('hp:c3:nhl:sb:1')).toBeNull();
    expect(localStorage.getItem('hp:c3:keep')).not.toBeNull();
    expect(JSON.parse(localStorage.getItem('hp:c3:new')).v).toBe('value');
  });
  it("set(..., 'soft') skips saving when storage is full instead of clearing it", () => {
    HP.cache.set('keep', 'important');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    HP.cache.set('big', 'x'.repeat(10), 'soft');
    setItem.mockRestore();
    expect(localStorage.getItem('hp:c3:keep')).not.toBeNull();
    expect(localStorage.getItem('hp:c3:big')).toBeNull();
    expect(HP.cache.get('big', 60_000)).toBe('x'.repeat(10)); // still in memory
  });
  it('prune() deletes only matching saved entries and memory-only entries', () => {
    HP.cache.set('nhl:sb:20200101', [1]);
    HP.cache.set('nhl:sb:memonly', [3], false);
    HP.cache.set('nhl:standings', [2]);
    localStorage.setItem('hp:settings:v1', '{}');
    HP.cache.prune((k) => k.includes(':sb:'));
    expect(localStorage.getItem('hp:c3:nhl:sb:20200101')).toBeNull();
    expect(HP.cache.stale('nhl:sb:20200101')).toBeUndefined();
    expect(HP.cache.stale('nhl:sb:memonly')).toBeUndefined();
    expect(localStorage.getItem('hp:c3:nhl:standings')).not.toBeNull();
    expect(localStorage.getItem('hp:settings:v1')).toBe('{}');
  });
  it('wrap() rethrows when there is nothing cached', async () => {
    await expect(HP.cache.wrap('none', 1000, () => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
  });
});

describe('catching up after time away', () => {
  it('takes saved schedules as they are, and still loads scoreboards and what was never saved', async () => {
    HP.cache.set('nhl:sched2:29', 'old schedule');
    HP.cache.set('nhl:sb:20260101', 'old board');
    HP.cache.set('nhl:playoffs:2026', 'old bracket');
    const quick = Object.assign(HP.cache.run(), { quick: true });
    expect(await HP.cache.wrap('nhl:sched2:29', 0, async () => 'new', true, quick)).toBe('old schedule');
    expect(await HP.cache.wrap('nhl:sb:20260101', 0, async () => 'new board', true, quick)).toBe('new board');
    expect(await HP.cache.wrap('nhl:standings7', 0, async () => 'first', true, quick)).toBe('first');
    expect(await HP.cache.wrap('nhl:playoffs:2026', 0, async () => 'new bracket', true, quick)).toBe('new bracket');
    expect(quick.fellBack).toBe(0);
  });
  it('drops the answer of a load that was overtaken', async () => {
    let late;
    const first = HP.cache.wrap('nhl:sb:20260101', 0, () => new Promise((resolve) => { late = resolve; }));
    await HP.cache.wrap('nhl:sb:20260101', 0, async () => 'newer');
    late('older');
    expect(await first).toBe('newer');
    expect(HP.cache.stale('nhl:sb:20260101')).toBe('newer');
  });
  it('can stop sharing a request that is stuck', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn(() => new Promise(() => {}));
    vi.stubGlobal('fetch', fetch);
    HP.fetchJSON('https://x.test/stuck');
    HP.fetchJSON('https://x.test/stuck');
    expect(fetch).toHaveBeenCalledTimes(1);
    HP.fetchJSON.forget(); // only just made, so still shared
    HP.fetchJSON('https://x.test/stuck');
    expect(fetch).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 60000);
    HP.fetchJSON.forget();
    HP.fetchJSON('https://x.test/stuck');
    expect(fetch).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
});

describe('fetchJSON', () => {
  it('shares one request between simultaneous callers', async () => {
    const fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ hi: 1 }) }));
    vi.stubGlobal('fetch', fetch);
    const [a, b] = await Promise.all([HP.fetchJSON('https://x.test/a'), HP.fetchJSON('https://x.test/a')]);
    expect(a).toEqual({ hi: 1 });
    expect(b).toBe(a);
    expect(fetch).toHaveBeenCalledTimes(1);
    await HP.fetchJSON('https://x.test/a');
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('sends no cookies or referrer', async () => {
    const fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({}) }));
    vi.stubGlobal('fetch', fetch);
    await HP.fetchJSON('https://x.test/b');
    expect(fetch.mock.calls[0][1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
  });
  it('rejects on HTTP errors with status attached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })));
    await expect(HP.fetchJSON('https://x.test/c')).rejects.toMatchObject({ message: 'HTTP 503', status: 503 });
  });
  it('clears the timeout per attempt before retrying', async () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, 'clearTimeout');
    const fetch = vi.fn().mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) }).mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: 1 }) });
    vi.stubGlobal('fetch', fetch);
    const p = HP.fetchJSON('https://x.test/t1', 5000, 1);
    await vi.advanceTimersByTimeAsync(1);
    expect(clearSpy).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(800);
    expect(await p).toEqual({ ok: 1 });
    expect(clearSpy).toHaveBeenCalledTimes(2);
    clearSpy.mockRestore();
    vi.useRealTimers();
  });
});

describe('fetchJSON retries', () => {
  const bad = (status) => ({ ok: false, status, json: async () => ({}) });
  const good = { ok: true, status: 200, json: async () => ({ ok: 1 }) };
  it('tries again after a server error when asked to', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockResolvedValueOnce(bad(500)).mockResolvedValueOnce(good);
    vi.stubGlobal('fetch', fetch);
    const p = HP.fetchJSON('https://x.test/r1', 1000, 2);
    await vi.advanceTimersByTimeAsync(800);
    expect(await p).toEqual({ ok: 1 });
    expect(fetch).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
  it('gives up after the retries and reports the last error', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn(async () => bad(500));
    vi.stubGlobal('fetch', fetch);
    const p = HP.fetchJSON('https://x.test/r2', 1000, 1);
    const seen = expect(p).rejects.toThrow('HTTP 500');
    await vi.advanceTimersByTimeAsync(2000);
    await seen;
    expect(fetch).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
  it('does not retry a client error or when no retries are asked for', async () => {
    const f404 = vi.fn(async () => bad(404));
    vi.stubGlobal('fetch', f404);
    await expect(HP.fetchJSON('https://x.test/r3', 1000, 2)).rejects.toThrow('HTTP 404');
    expect(f404).toHaveBeenCalledTimes(1);
    const f500 = vi.fn(async () => bad(500));
    vi.stubGlobal('fetch', f500);
    await expect(HP.fetchJSON('https://x.test/r4')).rejects.toThrow('HTTP 500');
    expect(f500).toHaveBeenCalledTimes(1);
  });
});

describe('fetchJSON and ESPN’s two hosts', () => {
  const bad = (status) => ({ ok: false, status, json: async () => ({}) });
  const good = { ok: true, status: 200, json: async () => ({ ok: 1 }) };
  const named = 'https://site.api.espn.com/a?b=1';
  const web = 'https://site.web.api.espn.com/a?b=1';
  const asked = (fetch) => fetch.mock.calls.map((c) => c[0]);
  /** Answers by host: a response, or an Error to throw. */
  const hosts = (onWeb, onNamed) => {
    const fetch = vi.fn(async (u) => {
      const r = u.startsWith('https://site.web.') ? onWeb : onNamed;
      if (r instanceof Error) throw r;
      return r;
    });
    vi.stubGlobal('fetch', fetch);
    return fetch;
  };

  it('asks site.web for a site.api feed, and nothing else when that answers', async () => {
    const fetch = hosts(good, bad(403));
    expect(await HP.fetchJSON(named)).toEqual({ ok: 1 });
    expect(asked(fetch)).toEqual([web]);
  });
  it.each([
    ['a 403', bad(403)],
    ['a refusal with no CORS header', new TypeError('Failed to fetch')],
  ])('falls back to the named host after %s', async (_, refusal) => {
    const fetch = hosts(refusal, good);
    expect(await HP.fetchJSON(named)).toEqual({ ok: 1 });
    expect(asked(fetch)).toEqual([web, named]);
  });
  it.each([429, 503])('also falls back after a %i', async (status) => {
    const fetch = hosts(bad(status), good);
    expect(await HP.fetchJSON(named)).toEqual({ ok: 1 });
    expect(asked(fetch)).toEqual([web, named]);
  });
  it('gives a named host the usual retries after a refusal', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockResolvedValueOnce(bad(403)).mockResolvedValueOnce(bad(500)).mockResolvedValueOnce(good);
    vi.stubGlobal('fetch', fetch);
    const p = HP.fetchJSON(named, 1000, 1);
    await vi.advanceTimersByTimeAsync(800);
    expect(await p).toEqual({ ok: 1 });
    expect(asked(fetch)).toEqual([web, named, named]);
  });
  it('retries a brief network error on the same host first', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(good);
    vi.stubGlobal('fetch', fetch);
    const p = HP.fetchJSON(named, 1000, 1);
    await vi.advanceTimersByTimeAsync(800);
    expect(await p).toEqual({ ok: 1 });
    expect(asked(fetch)).toEqual([web, web]);
  });
  it('asks the named host only once when ESPN is failing', async () => {
    vi.useFakeTimers();
    const fetch = hosts(bad(503), bad(503));
    const p = expect(HP.fetchJSON(named, 1000, 2)).rejects.toMatchObject({ status: 503 });
    await vi.advanceTimersByTimeAsync(2000);
    await p;
    expect(asked(fetch)).toEqual([web, web, web, named]);
  });
  it('asks the named host once after a timeout, even when timeouts are not retried', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn((u, { signal }) => (u === named ? Promise.resolve(good) : new Promise((_, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))))));
    vi.stubGlobal('fetch', fetch);
    const p = HP.fetchJSON(named, 1000, 0, false);
    await vi.advanceTimersByTimeAsync(1100);
    expect(await p).toEqual({ ok: 1 });
    expect(asked(fetch)).toEqual([web, named]);
  });
  it('reports the first error when both refuse, and the named host’s own answer otherwise', async () => {
    const both = hosts(bad(403), new TypeError('Failed to fetch'));
    await expect(HP.fetchJSON(named)).rejects.toMatchObject({ status: 403 });
    expect(both).toHaveBeenCalledTimes(2);
    hosts(bad(403), bad(500));
    await expect(HP.fetchJSON(named)).rejects.toMatchObject({ status: 500 });
  });
  it('takes a 404 as the answer, and leaves other hosts alone', async () => {
    let fetch = hosts(bad(404), good);
    await expect(HP.fetchJSON(named)).rejects.toThrow('HTTP 404');
    expect(fetch).toHaveBeenCalledTimes(1);
    fetch = hosts(good, bad(403));
    await expect(HP.fetchJSON('https://x.test/f')).rejects.toThrow('HTTP 403');
    expect(asked(fetch)).toEqual(['https://x.test/f']);
  });
});

describe('pool', () => {
  it('keeps order, limits concurrency and isolates failures', async () => {
    let running = 0, peak = 0;
    const out = await HP.pool([1, 2, 3, 4, 5, 6], 2, async (n) => {
      running++; peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 5));
      running--;
      if (n === 3) throw new Error('bad');
      return n * 10;
    });
    expect(out).toEqual([10, 20, undefined, 40, 50, 60]);
    expect(peak).toBe(2);
  });
  it('handles an empty list and guards invalid limits', async () => {
    expect(await HP.pool([], 4, async () => 1)).toEqual([]);
    expect(await HP.pool([1, 2], 0, async (n) => n * 2)).toEqual([2, 4]);
    expect(await HP.pool([1, 2], NaN, async (n) => n + 1)).toEqual([2, 3]);
  });
});

describe('cache.fromSaved', () => {
  it('answers from saved data however old, without calling the loader', async () => {
    vi.useFakeTimers({ now: 0, toFake: ['Date'] });
    HP.cache.set('a', 'fresh');
    HP.cache.set('b', 'old');
    vi.setSystemTime(10_000);
    HP.cache.set('a', 'fresh');
    const loader = vi.fn(async () => 'network');
    const r = await HP.cache.fromSaved(async (run) => [await HP.cache.wrap('a', 5000, loader, true, run), await HP.cache.wrap('b', 5000, loader, true, run)]);
    expect(r).toEqual({ value: ['fresh', 'old'], found: 2, old: 1, missing: 0 });
    expect(loader).not.toHaveBeenCalled();
  });
  it('counts what is missing, even when the render catches it', async () => {
    const loader = vi.fn(async () => 'network');
    const r = await HP.cache.fromSaved(async (run) => HP.cache.wrap('none', 5000, loader, true, run).catch(() => 'empty'));
    expect(r).toEqual({ value: 'empty', found: 0, old: 0, missing: 1 });
    expect(loader).not.toHaveBeenCalled();
    const thrown = await HP.cache.fromSaved((run) => HP.cache.wrap('none', 5000, loader, true, run));
    expect(thrown.value).toBeUndefined();
    expect(thrown.missing).toBe(1);
  });
  it('goes back to normal afterwards, and gives up on renders that wait for anything else', async () => {
    const r = await HP.cache.fromSaved(() => new Promise((res) => setTimeout(res, 50, 'late')));
    expect(r.value).toBeUndefined();
    expect(r.missing).toBe(1);
    expect(await HP.cache.wrap('after', 5000, async () => 'network')).toBe('network');
  });
});

describe('cache.fromSaved alongside network refreshes', () => {
  it('only changes the calls of its own render', async () => {
    HP.cache.set('x', 1);
    const loader = vi.fn(async () => 'network');
    const [a, b] = await Promise.all([
      HP.cache.fromSaved((run) => HP.cache.wrap('y', 5000, loader, true, run).catch(() => 'none')),
      HP.cache.wrap('y', 5000, loader), // a normal refresh at the same moment still uses the network
    ]);
    expect(a).toMatchObject({ value: 'none', missing: 1 });
    expect(b).toBe('network');
    expect(loader).toHaveBeenCalledTimes(1);
  });
});

describe('large optional entries', () => {
  it("are kept in memory but not saved past the size cap", () => {
    HP.cache.set('nhl:sb:big', 'x'.repeat(300_000), 'soft');
    HP.cache.set('nhl:sb:small', 'x'.repeat(1000), 'soft');
    expect(localStorage.getItem('hp:c3:nhl:sb:big')).toBeNull();
    expect(HP.cache.get('nhl:sb:big', 60_000)).toHaveLength(300_000);
    expect(localStorage.getItem('hp:c3:nhl:sb:small')).not.toBeNull();
  });
});

describe('cache.fromSaved age limit', () => {
  it('ignores saved data more than two days old', async () => {
    vi.useFakeTimers({ now: 0, toFake: ['Date'] });
    HP.cache.set('old', 'week-old');
    HP.cache.set('recent', 'yesterday');
    vi.setSystemTime(3 * 864e5);
    HP.cache.set('recent', 'yesterday');
    vi.setSystemTime(4.5 * 864e5);
    const r = await HP.cache.fromSaved(async (run) => [
      await HP.cache.wrap('recent', 1000, async () => 'n', true, run),
      await HP.cache.wrap('old', 1000, async () => 'n', true, run).catch(() => 'none'),
    ]);
    expect(r).toMatchObject({ value: ['yesterday', 'none'], found: 1, missing: 1 });
  });
});

describe('team form', () => {
  const G = (id, day, awayAbbr, a, homeId, homeAbbr, h, state = 'post') => ({ id, state, date: `2026-01-${day}T19:00:00Z`, away: { id: awayAbbr, abbr: awayAbbr, score: a }, home: { id: homeId, abbr: homeAbbr, score: h } });
  it('lists finished games oldest first with W, L and T from the team\'s side, and reads like a sentence', () => {
    const f = HP.formOf([G('3', '12', 'A', '1', 'B', 'B', '2'), G('1', '10', 'A', '3', 'B', 'B', '2'), G('2', '11', 'B', '2', 'A', 'A', '2'), G('4', '13', 'A', '', 'B', 'B', '', 'pre'), G('5', '14', 'A', 'x', 'B', 'B', '1')], 'A');
    expect(f.map((x) => x.r)).toEqual(['W', 'T', 'L']);
    expect(f[0].text).toBe('W 3–2 at B');
    expect(f[1].text).toBe('T 2–2 vs B');
  });
  it('keeps only the latest n and draws nothing for fewer than two games', () => {
    const many = Array.from({ length: 12 }, (_, i) => G(String(i), String(i + 1).padStart(2, '0'), 'A', '2', 'B', 'B', '1'));
    expect(HP.formOf(many, 'A', 10)).toHaveLength(10);
    expect(HP.formStrip(HP.formOf(many.slice(0, 1), 'A'))).toBe('');
    expect(HP.formStrip(HP.formOf(many, 'A'))).toContain('Last 10 games, oldest first: W W W');
  });
});

describe('shot quality estimate', () => {
  it('is a probability that falls with distance and with angle', () => {
    const near = HP.shotXg(79, 0), far = HP.shotXg(40, 0), wide = HP.shotXg(79, 30);
    expect(near).toBeGreaterThan(0.15); expect(near).toBeLessThan(0.25);
    expect(far).toBeLessThan(near); expect(wide).toBeLessThan(near);
    for (const [x, y] of [[89, 0], [100, 40], [12, -42], [95, 0]]) { const p = HP.shotXg(x, y); expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(1); }
  });
});

describe('catching a game page up to the scoreboard', () => {
  const game = (state, away, home, extra) => Object.assign({ id: '1', league: 'nhl', state, status: `${state} ${away}-${home}`, period: 2, clock: '5:00',
    away: { id: '16', score: away, linescores: [] }, home: { id: '29', score: home, linescores: [] } }, extra);
  const board = (g, league = 'nhl') => HP.cache.wrap(`${league}:sb:20260115`, 0, async () => [g], false);

  it('takes a higher score or a later state, and leaves the rest of the page’s game', async () => {
    const page = game('in', 0, 0, { venue: 'Arena' });
    expect(HP.catchUp(page)).toBe(page); // no scoreboard read yet
    await board(game('in', 0, 1, { clock: '4:40' }));
    expect(HP.catchUp(page)).toMatchObject({ venue: 'Arena', clock: '4:40', status: 'in 0-1', home: { id: '29', score: 1, linescores: [] } });
    await board(game('post', 0, 1));
    expect(HP.catchUp(game('in', 0, 1)).state).toBe('post');
    await board(game('in', 0, 0));
    expect(HP.catchUp(game('pre', null, null))).toMatchObject({ state: 'in', home: { score: 0 } });
  });

  it('never lowers a score or goes back a state', async () => {
    await board(game('in', 2, 1));
    for (const page of [game('in', 2, 1), game('in', 1, 2), game('post', 2, 1), game('in', 3, 1)]) expect(HP.catchUp(page)).toBe(page);
  });

  it('ignores an old answer, another league’s, and a game synced to a stream', async () => {
    vi.useFakeTimers({ now: 1_000_000, toFake: ['Date'] });
    const page = game('in', 0, 0);
    await board(game('in', 0, 1), 'nba');
    expect(HP.catchUp(page)).toBe(page);
    await board(game('in', 0, 1));
    vi.setSystemTime(1_000_000 + 61000);
    expect(HP.catchUp(page)).toBe(page);
    await board(game('in', 0, 1));
    HP.sync.set('nhl', '1', 30000);
    expect(HP.catchUp(page)).toBe(page);
  });
});

describe('cache: answers still on their way when their entry is thrown out', () => {
  const late = () => { let answer; return { loader: () => new Promise((res) => { answer = res; }), send: (v) => answer(v) }; };
  it.each([['pruned', (HP) => HP.cache.prune((k) => k.startsWith('weather:'))], ['cleared', (HP) => HP.cache.clear()]])('are handed back but not saved once %s', async (_, drop) => {
    const HP = loadHP();
    const req = late();
    const got = HP.cache.wrap('weather:1,2', 60000, req.loader);
    drop(HP);
    req.send('old city');
    expect(await got).toBe('old city');
    expect(HP.cache.stale('weather:1,2')).toBeUndefined();
    expect(Object.keys(localStorage).filter((k) => k.includes('weather:'))).toEqual([]);
    expect(await HP.cache.wrap('weather:1,2', 60000, async () => 'asked again')).toBe('asked again');
    expect(HP.cache.stale('weather:1,2')).toBe('asked again');
  });
});

describe('cache: a thrown-out answer for a viewer synced to a stream', () => {
  it('still arrives as the stream sees it', async () => {
    const HP = loadHP();
    const w = Date.now() - 3600e3;
    localStorage.setItem('hp:sync', JSON.stringify({ 'nhl:9005': { lag: 120000, at: Date.now(), tl: [{ w, n: 2, period: 2, s: 492, clock: '8:12', away: 1, home: 2 }] } }));
    HP.sync.reload();
    let send;
    const late = HP.cache.wrap('nhl:sb:x', 0, () => new Promise((res) => { send = res; }));
    HP.cache.clear();
    send([{ id: '9005', league: 'nhl', state: 'in', away: { id: '16', score: 1, linescores: [] }, home: { id: '29', score: 5, linescores: [] } }]);
    expect((await late)[0].home.score).toBe(2); // not the live five
  });
});

describe('an address with another kind of scheme', () => {
  it('is not turned into a web link', () => {
    for (const v of ['mailto:x@y.com', 'tel:123', 'javascript:1@evil.example', 'data:text/html,x']) expect(HP.linkUrl(v)).toBe('');
    expect(HP.linkUrl('nas.local:5000')).toBe('https://nas.local:5000/');
  });
});
