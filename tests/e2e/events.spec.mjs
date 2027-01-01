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
    await expect(body.getByRole('region', { name: 'News' })).toContainText('ufc headline');
  });
});

test.describe('photos and countdowns on the event tabs', () => {
  test('a countdown ticks, and the page is redrawn once when it runs out', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/ufc');
    const clock = page.locator('.f1-page .cd-clock[data-countdown]').first();
    await expect(clock).toContainText(/1\s*day/);
    // past the start without any refresh in between, so the clock itself is what notices
    await page.clock.setSystemTime(new Date('2026-01-18T00:00:00Z'));
    await page.clock.runFor(1500);
    await expect(page.locator('.f1-page [data-countdown]')).toHaveCount(0);
    await expect(page.locator('.f1-page')).toContainText('Alpha Main');
    expect(errors).toEqual([]);
  });

  test('show initials where ESPN has no photo', async ({ page }) => {
    await page.route(/\/i\/headshots\/mma\/players\/full\/301\.png/, (route) => route.fulfill({ status: 404, body: '' }));
    await page.goto('/ufc');
    const corners = page.locator('.f1-page .ev-corner .ev-face');
    await expect(corners.nth(0).locator('img')).toHaveCount(0);
    await expect(corners.nth(0).locator('i')).toBeVisible();
    await expect(corners.nth(1).locator('img')).toHaveCount(1);
    await expect(corners.nth(1).locator('i')).toBeHidden();
  });

  test('stay accessible on a light theme at phone width, with no sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1') || '{}'); localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, theme: 'daylight' })); });
    for (const [id, , shows] of TABS) {
      await page.goto(`/${id}`);
      await expect(page.locator('.f1-page')).toContainText(shows);
      await expect(page.locator('.f1-page .skel')).toHaveCount(0);
      await expectAccessible(page, `the ${id} tab, light`, '#layout');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), id).toBeLessThanOrEqual(0);
    }
  });

  test('name the country when its flag will not load', async ({ page }) => {
    await page.route(/teamlogos\/countries\//, (route) => route.fulfill({ status: 404, body: '' }));
    await page.goto('/ufc');
    await expect(page.locator('.f1-page .ev-corner small').first()).toHaveText('Brazil');
  });

  test('fit three faces side by side in a narrow leaderboard', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/golf');
    const faces = page.locator('.f1-page .ev-podium').first().locator('.ev-face');
    await expect(faces).toHaveCount(3);
    const boxes = await faces.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    for (let i = 1; i < 3; i++) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].right);
  });
});
