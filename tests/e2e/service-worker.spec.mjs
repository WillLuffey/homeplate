/* The service worker in the published copy (`npm run test:site`): it keeps the page's own files
   so the page opens without the network, and leaves ESPN alone. The page only registers it on
   https, so these tests register it by hand on the local server. The repository's own sw.js is
   unstamped and does nothing, so outside test:site these tests are skipped. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stampServiceWorker } from '../../tools/build-site.mjs';
import { test, expect, ui } from './fixtures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test.describe('service worker', () => {
  test.beforeEach(async ({ request }) => {
    const src = await (await request.get('/sw.js')).text();
    test.skip(src.includes("'__HP_VERSION__'"), 'needs the built site (npm run test:site)');
  });

  test('service worker keeps the page so it opens offline', async ({ page, context }) => {
    await page.goto('/');
    await expect(ui(page).games.locator('.game')).toHaveCount(4);
    const cached = await page.evaluate(async () => {
      await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      await navigator.serviceWorker.ready;
      const names = (await caches.keys()).filter((k) => k.startsWith('homeplate-shell-'));
      const keys = await (await caches.open(names[0])).keys();
      return { names, paths: keys.map((r) => new URL(r.url).pathname), origins: [...new Set(keys.map((r) => new URL(r.url).origin))] };
    });
    expect(cached.names).toHaveLength(1);
    expect(cached.paths).toEqual(expect.arrayContaining(['/', '/js/app.js', '/css/style.css', '/css/fonts/dseg7.css', '/img/logo-mark.png']));
    expect(cached.origins).toEqual([new URL(page.url()).origin]); // only this site's own files

    // With this site unreachable, the page and its files still come from the cache, and
    // ESPN's feeds still go to the network (answered here by the fake feed).
    await context.route(/^http:\/\/localhost[:/]/, (r) => r.abort('internetdisconnected'));
    await page.reload();
    await expect(page.locator('.brand')).toContainText('HomePlate');
    await expect(ui(page).games.locator('.game')).toHaveCount(4);
    expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  });

  test('a clock font or a school\'s art that is not downloaded up front is kept once it has been used', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready; });
    await page.reload(); // the worker now controls the page
    const has = () => page.evaluate(async () => !!(await caches.match('css/fonts/monoton.css')));
    expect(await has()).toBe(false);
    await page.evaluate(() => window.HP.loadFont('monoton')); // the way the page asks for it (its CSP allows no fetch of its own files)
    await expect.poll(has).toBe(true);
    const school = () => page.evaluate(async () => !!(await caches.match('js/fx-ncaa/194.js'))); // and so is a school's celebration
    expect(await school()).toBe(false);
    await page.evaluate(() => window.HP.loadScript('js/fx-ncaa/194.js').catch(() => {}));
    await expect.poll(school).toBe(true);
  });

  test('a tab address opens offline too', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready; });
    await context.route(/^http:\/\/localhost[:/]/, (r) => r.abort('internetdisconnected'));
    await page.goto('/nhl');
    await expect(ui(page).tab('NHL')).toHaveAttribute('aria-current', 'page');
  });
});

/** A copy of the published site on its own server, so a test can deploy a change to it without touching the one the others use. */
async function ownSite() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-deploy-'));
  fs.cpSync(process.env.SITE_DIR, dir, { recursive: true });
  const port = 4300 + test.info().parallelIndex;
  const server = spawn(process.execPath, ['tools/serve.mjs'], { cwd: ROOT, env: { ...process.env, SITE_DIR: dir, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => { server.stdout.once('data', resolve); server.once('exit', () => reject(new Error('the server did not start'))); });
  return { dir, url: `http://localhost:${port}/`, stop: () => { server.kill(); fs.rmSync(dir, { recursive: true, force: true }); } };
}

/** Publishes a changed stylesheet and stamps the worker again, as `npm run build:site` would. */
function deploy(dir) {
  fs.appendFileSync(path.join(dir, 'css/style.css'), '\n:root { --deployed: yes; }\n');
  fs.copyFileSync(path.join(ROOT, 'site/sw.js'), path.join(dir, 'sw.js'));
  stampServiceWorker(dir);
}

test.describe('service worker update', () => {
  test.skip(!process.env.SITE_DIR, 'needs the built site (npm run test:site)');

  test('a new deploy takes over an open tab, and the old files are deleted', async ({ page }) => {
    const site = await ownSite();
    try {
      await page.goto(site.url);
      await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready; });
      await page.reload(); // the worker now controls the page
      const caches_ = () => page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('homeplate-shell-')));
      const deployed = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--deployed').trim());
      const before = await caches_();
      expect(before).toHaveLength(1);
      expect(await deployed()).toBe('');

      deploy(site.dir);
      await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
      // Without the new worker taking over at once it would wait for this tab to close, and both caches would stay.
      await expect.poll(async () => { const now = await caches_(); return now.length === 1 && now[0] !== before[0]; }).toBe(true);
      await page.reload();
      expect(await deployed()).toBe('yes');
    } finally {
      site.stop();
    }
  });
});
