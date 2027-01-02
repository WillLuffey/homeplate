/* The service worker's activate and fetch steps, run in a fake worker scope (no browser can see inside a real one
   for coverage). Its install step is in site.test.mjs; the real thing in a browser is tests/e2e/service-worker.spec.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE = fs.readFileSync(path.join(ROOT, 'site/sw.js'), 'utf8');
const SCOPE = 'https://x.test/';
const ASSETS = ['./', 'js/app.js', 'css/fonts/dseg7.css'];

/** Starts sw.js with a cache holding `held` (path → body) and returns its handlers and what it did. */
function worker({ stamped = true, held = {}, names = [], network = () => ({ ok: true, redirected: false, body: 'network', clone() { return this; } }) } = {}) {
  const src = stamped ? SOURCE.replace("'__HP_VERSION__'", '"v2"').replace("['__HP_ASSETS__']", JSON.stringify(ASSETS)) : SOURCE;
  const did = { fetched: [], put: [], deleted: [], matched: [] };
  const handlers = {};
  const caches = {
    keys: async () => names,
    delete: async (k) => { did.deleted.push(k); },
    match: async (p, options) => { did.matched.push(`${options?.cacheName} ${p}`); return held[p]; },
    open: async (name) => ({ put: async (p) => { did.put.push(`${name} ${p}`); }, keys: async () => [] }),
  };
  const self = { location: { origin: 'https://x.test' }, registration: { scope: SCOPE }, addEventListener: (type, fn) => { handlers[type] = fn; }, skipWaiting: async () => {} };
  new Function('self', 'caches', 'fetch', 'Request', src)(self, caches, async (req) => { did.fetched.push(req.url); return network(req); }, class {});

  /** Sends one request through; `response` is undefined when the worker leaves it to the browser. */
  async function request(url, { method = 'GET', mode = 'no-cors' } = {}) {
    let response;
    const waits = [];
    handlers.fetch({ request: { url: new URL(url, SCOPE).href, method, mode }, respondWith: (p) => { response = p; }, waitUntil: (p) => waits.push(p) });
    const res = await response;
    await Promise.all(waits);
    return res;
  }
  async function activate() {
    let done;
    handlers.activate({ waitUntil: (p) => { done = p; } });
    await done;
  }
  return { handlers, did, request, activate };
}

describe('service worker activate', () => {
  it('deletes its older caches, and nothing else', async () => {
    const w = worker({ names: ['homeplate-shell-v1', 'homeplate-shell-v2', 'homeplate-shell-v0', 'someone-else'] });
    await w.activate();
    expect(w.did.deleted.sort()).toEqual(['homeplate-shell-v0', 'homeplate-shell-v1']);
  });
});

describe('service worker fetch', () => {
  const held = { './': 'the page', 'js/app.js': 'the script' };

  it('answers its own files from this version\'s cache without the network', async () => {
    const w = worker({ held });
    expect(await w.request('js/app.js')).toBe('the script');
    expect(w.did.matched).toEqual(['homeplate-shell-v2 js/app.js']);
    expect(w.did.fetched).toEqual([]);
  });

  it.each(['', 'index.html', 'nhl', '?tab=nhl', 'ncaam'])('answers a page load of "%s" with the page', async (url) => {
    const w = worker({ held });
    expect(await w.request(url, { mode: 'navigate' })).toBe('the page');
  });

  it.each(['docs/', 'a/b', 'robots.txt', 'NHL'])('leaves a page load of "%s" to the network', async (url) => {
    expect(await worker({ held }).request(url, { mode: 'navigate' })).toBeUndefined();
  });

  it('leaves other sites alone, even for a path it keeps', async () => {
    const w = worker({ held });
    expect(await w.request('https://site.api.espn.com/js/app.js')).toBeUndefined();
    expect(w.did.matched).toEqual([]);
  });

  it.each(['POST', 'HEAD'])('leaves a %s request alone', async (method) => {
    expect(await worker({ held }).request('js/app.js', { method })).toBeUndefined();
  });

  it('leaves a file it does not keep to the network', async () => {
    expect(await worker({ held }).request('img/other.png')).toBeUndefined();
  });

  it('fetches a kept file that is missing from the cache, without saving it', async () => {
    const w = worker();
    expect((await w.request('js/app.js')).body).toBe('network');
    expect(w.did.put).toEqual([]);
  });

  it('saves a clock font the first time it is used', async () => {
    const w = worker();
    expect((await w.request('css/fonts/monoton.css')).body).toBe('network');
    expect(w.did.put).toEqual(['homeplate-shell-v2 css/fonts/monoton.css']);
  });

  it.each([['an error', { ok: false, redirected: false }], ['a redirect', { ok: true, redirected: true }]])('does not save a font answered with %s', async (_, answer) => {
    const w = worker({ network: () => answer });
    await w.request('css/fonts/monoton.css');
    expect(w.did.put).toEqual([]);
  });

  it('does nothing at all in the repository\'s unstamped copy', async () => {
    const w = worker({ stamped: false, held, names: ['homeplate-shell-v1'] });
    expect(await w.request('js/app.js')).toBeUndefined();
    w.handlers.activate({ waitUntil: () => { throw new Error('should not run'); } });
    w.handlers.install({ waitUntil: () => { throw new Error('should not run'); } });
  });
});

describe('a missing file answered with the page itself', () => {
  it('is handed on but never kept under the file\'s name', async () => {
    const page = { ok: true, redirected: false, headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }), body: 'the page', clone() { return this; } };
    const w = worker({ network: () => page });
    expect(await w.request('js/fx-ncaa/194.js')).toBe(page);
    expect(w.did.put).toEqual([]);
  });
});
