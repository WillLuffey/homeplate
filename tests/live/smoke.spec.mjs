/* Live smoke test: loads a deployed copy of HomePlate (a pull request
   preview or homeplate.page). It checks what the local end-to-end tests
   can't: that the host serves every file, that its headers and the page's
   Content-Security-Policy don't block anything, and that the published
   app renders scores and standings with no errors.

   ESPN's API refuses requests from headless browsers like this one, so
   the ESPN feeds are answered from the same fake feed the end-to-end tests
   use (tests/fixtures/espn.mjs). The page's CSP still applies to those
   requests, so a policy that blocked ESPN would still fail here.

   Run: SMOKE_URL=https://homeplate.page npm run test:live */
import { test, expect } from '@playwright/test';
import { NOW, espnRespond } from '../fixtures/espn.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

const ESPN_API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;
// ESPN's image hosts (also listed in img-src of the page's Content-Security-Policy).
const ESPN_IMG = /^https:\/\/(([a-z0-9-]+\.)*espncdn\.com|espnmedia-cdn\.akamaized\.net|sportshub\.cbsistatic\.com)\//;

// The one other publisher the page may ask for news (also in connect-src); the test answers it with a tiny fake feed.
const CBS_FEED = /^https:\/\/www\.cbssports\.com\/rss\/headlines\//;
const CBS_RSS = '<?xml version="1.0"?><rss version="2.0"><channel><item><title>Fake headline</title><link>https://www.cbssports.com/x/</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate><guid>f1</guid></item></channel></rss>';

/** Watch the page for anything going wrong while it loads. */
function watch(page, origin) {
  const problems = [];
  const stray = [];
  const own = (u) => u.startsWith(origin + '/');
  page.on('pageerror', (e) => problems.push(`script error: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // A missing ESPN logo is handled by the page (it shows a badge instead).
    if (ESPN_IMG.test(m.location().url || '')) return;
    problems.push(`console error: ${m.text()}`);
  });
  page.on('requestfailed', (r) => {
    if (own(r.url()) || ESPN_API.test(r.url())) problems.push(`request failed: ${r.url()} (${r.failure()?.errorText})`);
  });
  page.on('response', (r) => {
    if ((own(r.url()) || ESPN_API.test(r.url())) && r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  page.on('request', (r) => {
    const u = r.url();
    if (!own(u) && !ESPN_API.test(u) && !CBS_FEED.test(u) && !ESPN_IMG.test(u) && !/^(data|blob):/.test(u)) stray.push(u);
  });
  return { problems, stray };
}

test('the deployed site loads and shows ESPN data', async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin;
  const { problems, stray } = watch(page, origin);
  await page.context().route(ESPN_API, (route) => {
    const { status, body } = espnRespond(route.request().url());
    return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.context().route(CBS_FEED, (route) => route.fulfill({ status: 200, body: CBS_RSS, contentType: 'text/xml', headers: { 'access-control-allow-origin': '*' } }));
  await page.context().route(ESPN_IMG, (route) => route.fulfill({ status: 200, body: PNG, contentType: 'image/png' }));
  await page.clock.install({ time: NOW });

  const res = await page.goto('/', { waitUntil: 'load' });
  expect(res.status(), 'home page status').toBe(200);

  // Security headers from _headers reached the browser. (The local test
  // server doesn't send them, so this is skipped for localhost.)
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(baseURL)) {
    const h = res.headers();
    expect(h['content-security-policy'] || '').toContain("frame-ancestors 'none'");
    expect(h['content-security-policy'] || '').toContain("default-src 'self'");
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBe('no-referrer');
    expect(h['strict-transport-security'] || '').toContain('max-age=31536000');
    expect(h['permissions-policy'] || '').toContain('geolocation=()');
    expect(h['cross-origin-opener-policy']).toBe('same-origin');
  }

  // The app booted.
  await expect(page.locator('#tabs [data-v="home"]')).toHaveText('My Sports'); // found by its data-v, so the check holds whatever element the tab is
  await expect(page.locator('#tabs [data-v="home"]')).toBeVisible();

  // A browser that has never been here is offered the team picker, with no team followed yet: pick one.
  // The picker either opens by itself or from a "Pick teams" strip above the dashboard. This test runs from main against
  // pull request previews, so it has to handle both the deployed page and one that is about to change it.
  const strip = page.getByRole('button', { name: 'Pick teams' });
  const welcome = page.getByRole('dialog', { name: /^(Welcome to HomePlate|Pick your teams)$/ });
  await expect(strip.or(welcome).first()).toBeVisible();
  if (await strip.isVisible()) await strip.click();
  await expect(welcome).toBeVisible();
  await welcome.getByRole('searchbox').fill('columbus blue jackets');
  await welcome.locator('.team-opt[data-lg="nhl"][data-id="29"]').click();
  await welcome.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);

  // The data rendered: every widget finished loading, and the main ones
  // show real content rather than an error.
  await expect(page.locator('[data-w] .skeleton')).toHaveCount(0, { timeout: 45_000 });
  // Name any widget that shows an error, with what went wrong, so a failure
  // in CI says why without needing the report.
  const widgetErrors = await page.locator('[data-w]:has(.err)').evaluateAll((ws) =>
    ws.map((w) => `${w.dataset.w}: ${[...w.querySelectorAll('.err')].map((e) => e.textContent.trim()).join(' | ')}`));
  expect(widgetErrors, `widgets showing an error (other problems: ${problems.join('; ') || 'none'})`).toEqual([]);
  const games = page.locator('[data-w="games"]');
  await expect(games.locator('.err'), 'games feed error').toHaveCount(0);
  await expect(games.locator('.game, .empty').first()).toBeVisible();
  await expect(page.locator('[data-w="myteams"] .hero').first()).toBeVisible();
  await expect(page.locator('[data-w="myteams"] .err')).toHaveCount(0);
  const standings = page.locator('[data-w="standings"]');
  await expect(standings.locator('.err'), 'standings feed error').toHaveCount(0);
  await expect(standings.locator('tbody tr, .empty').first()).toBeVisible();

  // The settings drawer opens (exercises the rest of the bundled scripts).
  await page.getByRole('button', { name: 'Customize HomePlate' }).click();
  await expect(page.locator('#drawer .theme-opt').first()).toBeVisible();
  await page.keyboard.press('Escape');

  // Fonts and our own images loaded.
  const badFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family);
  });
  expect(badFonts, 'fonts that failed to load').toEqual([]);
  const badImages = await page.evaluate((o) => [...document.images]
    .filter((i) => i.currentSrc.startsWith(o + '/') && i.complete && i.naturalWidth === 0)
    .map((i) => i.currentSrc), origin);
  expect(badImages, 'images that failed to load').toEqual([]);

  // The page registers its service worker only over https, so no local test can see whether it still does.
  if (origin.startsWith('https:')) {
    await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.scriptURL || ''),
      { message: 'the service worker is registered and active', timeout: 45_000 }).toBe(`${origin}/sw.js`);
  }

  expect(problems, 'problems while loading').toEqual([]);
  expect(stray, 'requests to unexpected hosts').toEqual([]);
});

test('the host serves files as files and does not publish tooling', async ({ request, baseURL }) => {
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(baseURL);
  const home = await request.get('/');
  expect(home.headers()['content-type']).toMatch(/^text\/html/);
  const js = await request.get('/js/app.js');
  expect(js.status()).toBe(200);
  expect(js.headers()['content-type']).toMatch(/javascript/);
  const sw = await request.get('/sw.js');
  expect(sw.status()).toBe(200);
  if (!local) expect(sw.headers()['cache-control'] || '').toContain('no-cache');
  const manifest = await request.get('/site.webmanifest');
  expect(manifest.status()).toBe(200);
  expect(manifest.headers()['content-type']).toMatch(/application\/manifest\+json/);
  const nfl = await request.get('/nfl');
  expect(nfl.status()).toBe(200);
  expect(nfl.headers()['content-type']).toMatch(/^text\/html/);
  if (!local) {
    expect(await nfl.text()).toContain('NFL Scores, Schedule and Standings');
    const redir = await request.get('/nhl/', { maxRedirects: 0 });
    expect(redir.status()).toBe(301);
    expect(redir.headers().location || '').toMatch(/\/nhl$/);
  }
  expect((await request.get('/LICENSE')).status()).toBe(200);
  // Tab addresses such as /nhl are answered with the home page (not_found_handling is
  // single-page-application in wrangler.jsonc), so a missing path comes back as HTML, not a 404.
  // What must hold: a missing script never comes back as a script, and files that are not
  // published (tests, tooling) are never served as themselves.
  const missing = await request.get('/no-such-file-' + Date.now() + '.js');
  expect(missing.headers()['content-type']).toMatch(/^text\/html/);
  expect(missing.headers()['content-type']).not.toMatch(/javascript/);
  const pkg = await request.get('/package.json');
  expect(pkg.headers()['content-type']).not.toMatch(/json/);
  expect(await pkg.text()).not.toContain('"devDependencies"');
});
