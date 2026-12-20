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
