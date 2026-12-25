/* Files fetched after the page: one dropped request must not switch a feature off until the next reload. */
import { test, expect, ui } from './fixtures.mjs';

/** Fails the first `times` requests for a file and counts them all. */
async function drop(page, pattern, times = 1) {
  const asked = { count: 0 };
  await page.route(pattern, (route) => (++asked.count <= times ? route.abort() : route.continue()));
  return asked;
}

test('drag and drop comes back after its code fails to load, with nothing else redrawing', async ({ page }) => {
  const asked = await drop(page, '**/vendor/sortable.min.js');
  await page.goto('/');
  await expect(ui(page).games).toBeVisible();
  await page.locator('#edit-layout').click();
  await expect.poll(() => asked.count).toBe(1);
  await page.clock.runFor(16000);
  await page.waitForFunction(() => !!window.Sortable);
  expect(asked.count).toBe(2);
});

test.describe('celebrations', () => {
  test.use({ savedSettings: { celebrate: true } });
  test('are asked for again after one failed request', async ({ page }) => {
    const asked = await drop(page, '**/js/celebrate.js');
    await page.goto('/');
    await page.waitForFunction(() => !!window.HP.fx);
    expect(asked.count).toBe(2);
  });
});

test.describe('alerts', () => {
  test.use({ savedSettings: { alertFinal: true } });
  test('are asked for again after one failed request', async ({ page }) => {
    const asked = await drop(page, '**/js/alerts.js');
    await page.goto('/');
    await page.waitForFunction(() => !!window.HP.alerts);
    expect(asked.count).toBe(2);
  });
});

test('a clock font that failed to load is asked for again later', async ({ page }) => {
  const asked = await drop(page, '**/css/fonts/monoton.css');
  await page.goto('/');
  await page.evaluate(() => window.HP.loadFont('monoton'));
  await expect.poll(() => asked.count).toBe(1);
  await expect(page.locator('link[href="css/fonts/monoton.css"]')).toHaveCount(0);
  await page.clock.runFor(31000);
  await page.evaluate(() => window.HP.loadFont('monoton'));
  await expect.poll(() => asked.count).toBe(2);
});

test('the dashboard behind a linked page is drawn even if the page code never arrives', async ({ page }) => {
  await page.route('**/js/detail.js', () => { /* never answered */ });
  await page.goto('/#/game/nhl/9005', { waitUntil: 'commit' });
  await page.waitForFunction(() => !!window.HP && !!window.HP.ui);
  await page.clock.runFor(4500);
  await expect(ui(page).games.locator('.game').first()).toBeVisible();
});
