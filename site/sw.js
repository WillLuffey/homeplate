/* HomePlate's service worker: keeps the page's own files (HTML, styles, scripts, icons) in this
   browser so the dashboard opens before the network answers. It never touches ESPN's feeds or
   images, never sees anything but this site's own files, and sends nothing anywhere.

   Versioning: `npm run build:site` stamps VERSION with a hash of every file in ASSETS, so each
   deploy that changes a file is a new worker with its own cache. A new worker downloads the
   whole set before it takes over, then takes over at once (so a deploy is never held back by
   tabs left open) and deletes older caches. Every page load gets one deploy's files: pages
   already open keep the scripts and styles they loaded, and the next load uses the new set.
   The unstamped copy in the repository (local testing) does nothing. */
'use strict';

const VERSION = '__HP_VERSION__';
const ASSETS = ['__HP_ASSETS__'];
const PREFIX = 'homeplate-shell-';
const CACHE = PREFIX + VERSION;
const STAMPED = !VERSION.startsWith('__');
// Clock fonts that aren't in ASSETS are kept the first time the page asks for one (the clock's own font, or all of them once
// its style picker has been opened), so someone who never does downloads none of them. A new version takes them along.
// So is each school's celebration art, which comes one file per school.
const KEEP_ON_USE = /^(?:css\/fonts\/[a-z0-9]+\.css|js\/fx-ncaa\/\d+\.js)$/;

// The host answers a missing file with the page itself and status 200, which must never be kept under the file's name.
const isFallback = (path, res) => path !== './' && !path.endsWith('.html') && /^text\/html/i.test(res.headers?.get('content-type') || '');

self.addEventListener('install', (event) => {
  if (!STAMPED) return;
  event.waitUntil((async () => {
    // A deploy that changes only this file keeps the cache name, so that cache may be serving the active worker.
    const existed = await caches.has(CACHE);
    const cache = await caches.open(CACHE);
    try {
      // cache: 'reload' skips the browser's HTTP cache, so the set matches this deploy exactly.
      await Promise.all(ASSETS.map(async (path) => {
        const res = await fetch(new Request(path, { cache: 'reload', credentials: 'omit' }));
        if (!res.ok || res.redirected || isFallback(path, res)) throw new Error(`Couldn't cache ${path}: ${res.status}`);
        await cache.put(path, res);
      }));
      // Fonts kept on use are fetched again for this version, so they still work offline once the old cache is gone.
      for (const name of (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE)) {
        for (const old of await (await caches.open(name)).keys()) {
          const path = old.url.slice(self.registration.scope.length);
          if (!KEEP_ON_USE.test(path) || ASSETS.includes(path)) continue;
          const res = await fetch(new Request(path, { cache: 'reload', credentials: 'omit' })).catch(() => null);
          if (res && res.ok && !res.redirected && !isFallback(path, res)) await cache.put(path, res); // one that fails is fetched again when next used
        }
      }
    } catch (err) {
      if (!existed) await caches.delete(CACHE);
      throw err;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  if (!STAMPED) return;
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)),
  )));
});

self.addEventListener('fetch', (event) => {
  if (!STAMPED) return;
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // ESPN feeds and images go straight to the network
  const scope = new URL(self.registration.scope);
  let path = url.pathname.startsWith(scope.pathname) ? url.pathname.slice(scope.pathname.length) : null;
  if (path === null) return;
  if (req.mode === 'navigate') {
    // The page itself, whatever its query string, and its tab addresses (/nhl): one word that is
    // not a file. Anything else (a folder, a made-up path) goes to the network.
    if (path !== '' && path !== 'index.html' && !/^[a-z0-9-]+$/.test(path)) return;
    path = './';
  }
  const onUse = !ASSETS.includes(path) && KEEP_ON_USE.test(path);
  if (!onUse && !ASSETS.includes(path)) return;
  event.respondWith((async () => {
    const hit = await caches.match(path, { cacheName: CACHE });
    if (hit) return hit;
    const res = await fetch(req);
    if (onUse && res.ok && !res.redirected && !isFallback(path, res)) {
      const copy = res.clone();
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(path, copy)).catch(() => { /* no room: fetched again next time */ }));
    }
    return res;
  })());
});
