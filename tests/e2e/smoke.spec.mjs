import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test('first visit shows the dashboard with live and upcoming games', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);

  // Greeting and hero card for the default favorite team (Columbus).
  await expect(page.locator('#greet-h')).toHaveText('Good evening');
  await expect(page.locator('#greet-p')).toHaveText(/Blue Jackets.*2-1/);
  const hero = u.widget('myteams').locator('.hero', { hasText: 'Columbus Blue Jackets' });
  await expect(hero).toContainText('Live');
  await expect(hero).toContainText('Columbus Blue Jackets');
  await expect(hero.locator('.hero-score')).toHaveText('1 – 2');

  // Games widget: today, with the favorite's game first.
  await expect(u.games).toContainText('Today');
  await expect(u.games).toContainText('4 games');
  expect((await u.gameIds())[0]).toBe('9005');
  await expect(u.gameRow('9005')).toHaveClass(/\bfav\b/);
  await expect(u.gameRow('9005')).toContainText('Live');
  await expect(u.gameRow('9007')).toContainText('9:00 PM');
  await expect(u.gameRow('9006')).toContainText('Postponed');

  // Only leagues with favorites show on My Sports, so no league headings here.
  await expect(u.tab('My Sports')).toHaveAttribute('aria-current', 'page');
  await expect(u.games.locator('.lg-head')).toHaveCount(0);

  // Side widgets.
  await expect(u.widget('myteams')).toContainText('4th in Metropolitan');
  await expect(u.widget('schedule')).toContainText('vs Pittsburgh Penguins');
  await expect(u.widget('standings').locator('#st-group')).toHaveValue('g:Metropolitan');
  await expect(u.widget('standings').locator('tr.fav')).toContainText('CBJ');
  await expect(u.widget('news')).toContainText('Top story (nhl team 29)');
  // News thumbnails come from both ESPN image hosts, and the page's CSP allows both.
  await expect(u.widget('news').locator('img')).toHaveCount(2);
  await u.widget('news').scrollIntoViewIfNeeded(); // thumbnails load lazily
  await expect.poll(() => u.widget('news').locator('img').evaluateAll((els) => els.every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
  await expect(u.widget('news')).not.toContainText('Unsafe story');
  await expect(u.widget('leaders').locator('.ld-row').first()).toBeVisible();

  await expect(page.locator('#updated')).toContainText('Updated');
  await expect(page.locator('#clock-t')).toHaveText(/8:3\d PM/);
  // Checked from the top: a link left part way under the sticky header by the scroll above reads as a crowded touch target.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expectAccessible(page, 'the dashboard on first visit');
});

test('the page holds its room until drawn, so the footer does not jump, and the clock is not rebuilt every second', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html.ready')).toHaveCount(1);
  const clock = page.locator('[data-bigclock]').first();
  await clock.waitFor();
  await clock.evaluate((el) => { el.__same = el.firstElementChild; });
  await page.clock.runFor(3000); // three ticks of the page's timer
  expect(await clock.evaluate((el) => el.firstElementChild === el.__same)).toBe(true); // same picture, same elements
});

test('works when opened straight from disk (file://)', async ({ page }) => {
  const { pathToFileURL } = await import('node:url');
  const path = await import('node:path');
  await page.goto(pathToFileURL(path.resolve('site/index.html')).href);
  await expect(ui(page).games.locator('.game')).toHaveCount(4);
  await expect(ui(page).widget('myteams').locator('.hero-score')).toHaveText('1 – 2');
});

test('the manifest asks for no browser permissions', async () => {
  const fs = await import('node:fs/promises');
  const manifest = JSON.parse(await fs.readFile('site/manifest.json', 'utf8'));
  expect(manifest.permissions ?? []).toEqual([]);
  expect(manifest.host_permissions ?? []).toEqual([]);
  expect(manifest.chrome_url_overrides.newtab).toBe('index.html');
});

test('the greeting wording is chosen once per visit and stays put', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#greet-p')).toHaveText(/Blue Jackets.*2-1/);
  const first = await page.locator('#greet-p').textContent();
  expect(await page.evaluate(() => sessionStorage.getItem('hp:seed'))).toBeTruthy();
  await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
  await page.locator('#tabs').getByRole('link', { name: 'My Sports' }).click();
  await expect(page.locator('#greet-p')).toHaveText(/Blue Jackets.*2-1/);
  expect(await page.locator('#greet-p').textContent()).toBe(first);
});
