import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { golfLive } from '../fixtures/events.mjs';

const TABS = [['golf', 'Golf', 'Sony Open in Hawaii'], ['tennis', 'Tennis', 'Jannik Sinner'], ['ufc', 'UFC', 'Alpha Main'], ['nascar', 'NASCAR', 'Daytona 500']];
const FEEDS = /sports\/(golf|tennis|mma|racing)\//;

test.describe('golf, tennis, UFC and NASCAR tabs', () => {
  test('are off until switched on in Customize, and ask ESPN for nothing before that', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (FEEDS.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    const u = ui(page);
    await expect(u.games).toBeVisible();
    for (const [id] of TABS) await expect(page.locator(`#tabs [data-v="${id}"]`)).toHaveCount(0);
    expect(seen).toEqual([]);
    await u.openSettings();
    await u.drawer.getByRole('checkbox', { name: 'Golf' }).check();
    await page.keyboard.press('Escape');
    await page.locator('#tabs [data-v="golf"]').click();
    await expect(page.locator('.f1-page')).toContainText('Sony Open in Hawaii');
    await expect(page.getByRole('table', { name: 'Sony Open in Hawaii leaderboard' })).toContainText('T2');
  });

  test('load their code only when opened, and say so when it cannot be had', async ({ page }) => {
    let asked = 0, broken = true;
    await page.route(/\/js\/events\.js$/, (route) => { asked++; return broken ? route.abort() : route.fallback(); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await page.waitForLoadState('load');
    expect(asked).toBe(0);
    await page.goto('/golf');
    await expect(page.locator('.f1-page .err')).toContainText('Could not load js/events.js');
    broken = false;
    await page.reload();
    await expect(page.locator('.f1-page')).toContainText('Sony Open in Hawaii');
  });

  for (const [id, name, shows] of TABS) {
    test(`/${id} opens the ${name} tab, accessibly`, async ({ page }) => {
      await page.goto(`/${id}`);
      await expect(page.locator(`#tabs [data-v="${id}"]`)).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('.f1-page')).toContainText(shows);
      await expect(page.locator('.f1-page .skel')).toHaveCount(0);
      await expectAccessible(page, `the ${name} tab`, '#layout');
    });
  }

  test('keep their place in a long list when a refresh brings new scores', async ({ page }) => {
    let score = '-9';
    await page.route(/golf\/pga\/scoreboard$/, (route) => {
      const e = golfLive();
      const first = e.competitions[0].competitors[0];
      first.score = score;
      for (let i = 0; i < 40; i++) e.competitions[0].competitors.push({ ...first, order: 10 + i, score: '+1', athlete: { displayName: `Golfer ${i}` } });
      return route.fulfill({ json: { events: [e] }, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/golf');
    const box = page.getByRole('group', { name: 'Sony Open in Hawaii leaderboard' });
    await expect(box).toContainText('Golfer 39');
    await box.focus();
    await box.evaluate((el) => { el.scrollTop = 200; });
    score = '-12';
    await page.clock.runFor(90000);
    await expect(box).toContainText('-12');
    expect(await box.evaluate((el) => el.scrollTop)).toBe(200);
    await expect(box).toBeFocused();
  });

  test('go on refreshing quickly while something is live, even with a card that fails', async ({ page }) => {
    let asked = 0;
    page.on('request', (r) => { if (/golf\/pga\/scoreboard$/.test(r.url())) asked++; });
    await page.route(/golf\/lpga\//, (route) => route.fulfill({ status: 500, body: '', headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/golf');
    await expect(page.locator('.f1-page')).toContainText('Sony Open in Hawaii');
    await expect(page.locator('.f1-page .err').first()).toBeVisible();
    for (let i = 0; i < 8; i++) { await page.clock.runFor(30000); await page.waitForTimeout(100); }
    expect(asked).toBeGreaterThanOrEqual(3);
  });

  test('hide results in spoiler-free mode until revealed', async ({ page }) => {
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); if (!sessionStorage.getItem('hid')) { localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, hideScores: true })); sessionStorage.setItem('hid', '1'); } });
    await page.goto('/ufc');
    const body = page.locator('.f1-page');
    await expect(body).toContainText('Alpha Main');
    await expect(body).toContainText('Results are hidden in spoiler-free mode.');
    await expect(body).not.toContainText('Delta Champ');
    await body.getByRole('button', { name: 'Reveal' }).click();
    await expect(body).toContainText('Delta Champ');
  });
});
