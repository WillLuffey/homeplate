import fs from 'node:fs';
import { expect, test } from './fixtures.mjs';
import { LEAGUE_PAGES, leaguePage } from '../../tools/league-pages.mjs';

test('the links under About open a sport, and the title follows the tab', async ({ page }) => {
  await page.goto('/');
  await page.locator('.about-sports a[data-v="nfl"]').click();
  await expect(page).toHaveURL(/\/nfl$/);
  await expect(page.locator('#tabs [data-v="nfl"]')).toHaveAttribute('aria-current', 'page');
});

test.describe('a league page', () => {
  test.use({ savedSettings: { liveTitle: false } }); // a live score would take over the tab title

  test("a league's own page keeps its title and heading on its tab, and the home ones elsewhere", async ({ page }) => {
    const html = leaguePage(fs.readFileSync(new URL('../../site/index.html', import.meta.url), 'utf8'), LEAGUE_PAGES.find((p) => p.id === 'nfl'));
    await page.route((url) => url.pathname === '/nfl', (route) => route.fulfill({ body: html, contentType: 'text/html' }));
    await page.goto('/nfl');
    const h1 = page.locator('main h1');
    await expect(page).toHaveTitle('NFL Scores, Schedule and Standings · HomePlate');
    await expect(h1).toHaveText('NFL Scores, Schedule and Standings');
    await page.locator('#tabs [data-v="home"]').click();
    await expect(page).toHaveTitle(/^HomePlate: Sports Homepage/);
    await expect(h1).toHaveText(/^HomePlate:/);
    await expect(page.locator('#about-h')).toBeHidden();
    await page.locator('#tabs [data-v="nfl"]').click();
    await expect(h1).toHaveText('NFL Scores, Schedule and Standings');
    await page.locator('#tabs [data-v="teams"]').click(); // the Teams page, which is about every league
    await expect(page).toHaveURL(/\/teams$/);
    await expect(h1).toHaveText(/^HomePlate:/);
    await expect(page.locator('#about-h')).toBeHidden();
  });
});
