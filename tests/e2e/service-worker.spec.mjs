/* The service worker in the published copy (`npm run test:site`): it keeps the page's own files
   so the page opens without the network, and leaves ESPN alone. The page only registers it on
   https, so these tests register it by hand on the local server. The repository's own sw.js is
   unstamped and does nothing, so outside test:site these tests are skipped. */
import { test, expect, ui } from './fixtures.mjs';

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

  test('a clock font that is not downloaded up front is kept once it has been used', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready; });
    await page.reload(); // the worker now controls the page
    const has = () => page.evaluate(async () => !!(await caches.match('css/fonts/monoton.css')));
    expect(await has()).toBe(false);
    await page.evaluate(() => window.HP.loadFont('monoton')); // the way the page asks for it (its CSP allows no fetch of its own files)
    await expect.poll(has).toBe(true);
  });

  test('a tab address opens offline too', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready; });
    await context.route(/^http:\/\/localhost[:/]/, (r) => r.abort('internetdisconnected'));
    await page.goto('/nhl');
    await expect(ui(page).tab('NHL')).toHaveAttribute('aria-selected', 'true');
  });
});
