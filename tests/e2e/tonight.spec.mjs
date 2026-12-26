import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const KNICKS = { leagues: ['nhl', 'nba'], favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['18'], players: [] } }, mainTeam: 'nhl:29' };
const withTonight = (extra = {}) => ({ layout: [{ cols: '1-1', items: [['games'], ['tonight']] }], ...KNICKS, ...extra });

test.describe('Watch tonight widget', () => {
  test.use({ savedSettings: withTonight() });

  test('lists your live games and close games first, with the reason for each', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('tonight');
    const rows = w.locator('.hl-row');
    await expect(rows.first()).toContainText('Penguins at Blue Jackets');
    await expect(rows.first()).toContainText('Live · Your main team');
    await expect(w).toContainText('Celtics at Knicks');
    await expect(w).toContainText('Live · Your team · Close game');
  });

  test('a row opens the game page', async ({ page }) => {
    await page.goto('/');
    await ui(page).widget('tonight').locator('.hl-row').first().getByRole('button', { name: 'Game details' }).click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
  });

  test('is accessible', async ({ page }) => {
    await page.goto('/');
    await expectAccessible(page, 'watch tonight', '[data-w="tonight"]');
  });
});

test.describe('Watch tonight in spoiler-free mode', () => {
  test.use({ savedSettings: withTonight({ hideScores: true }) });
  test('hides scores and never says a game is close', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('tonight');
    await expect(w).toContainText('Penguins at Blue Jackets');
    await expect(w).not.toContainText('Close game');
    await expect(w).not.toContainText('1 – 2');
    await expect(w).toContainText('• – •');
  });
});

test.describe('on a quiet night', () => {
  test.use({ savedSettings: withTonight() });

  test('the card stays as tall as it was while loading, then takes its own size on the next visit', async ({ page }) => {
    let answer;
    const held = new Promise((resolve) => { answer = resolve; });
    await page.route(/\/scoreboard/, async (route) => {
      await held;
      await route.fulfill({ json: { events: [] }, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/');
    const card = ui(page).widget('tonight');
    await expect(card.locator('.skeleton')).toHaveCount(3);
    const loading = (await card.boundingBox()).height;
    answer();
    await expect(card.locator('.empty')).toBeVisible();
    expect(Math.abs((await card.boundingBox()).height - loading)).toBeLessThanOrEqual(8);
    await page.reload(); // drawn from what was just saved, with no loading rows to keep the height of
    await expect(card.locator('.empty')).toBeVisible();
    expect((await card.boundingBox()).height).toBeLessThan(loading - 80);
  });
});

test.describe('when the scores cannot be loaded', () => {
  test.use({ savedSettings: withTonight() });

  test('the card keeps the loading height for the error too', async ({ page }) => {
    let answer;
    const held = new Promise((resolve) => { answer = resolve; });
    await page.route(/\/scoreboard/, async (route) => {
      await held;
      await route.fulfill({ status: 503, json: {}, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/');
    const card = ui(page).widget('tonight');
    await expect(card.locator('.skeleton')).toHaveCount(3);
    const loading = (await card.boundingBox()).height;
    answer();
    await expect(card.locator('.err')).toBeVisible();
    expect(Math.abs((await card.boundingBox()).height - loading)).toBeLessThanOrEqual(8);
  });
});
