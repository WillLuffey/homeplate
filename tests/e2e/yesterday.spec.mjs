import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const BLUE_JACKETS_AND_KNICKS = { leagues: ['nhl', 'nba'], favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['18'], players: [] } }, mainTeam: 'nhl:29' };
const withYesterday = (extra = {}) => ({ layout: [{ cols: '1-1', items: [['games'], ['yesterday']] }], ...BLUE_JACKETS_AND_KNICKS, ...extra });

test.describe("Yesterday's scores widget", () => {
  test.use({ savedSettings: withYesterday() });

  test("lists last night's finals for your teams only", async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('yesterday');
    await expect(w).toContainText('Blue Jackets at Rangers');
    await expect(w).toContainText('Win · Final');
    await expect(w).toContainText('4 – 1');
    await expect(w.locator('.hl-row')).toHaveCount(1); // the Warriors game was not one of your teams
    // Each mark sits beside its own number, away first as in the title.
    const score = w.locator('.final');
    await expect(score.locator(':scope > *')).toHaveCount(3);
    await expect(score.locator(':scope > :first-child')).toHaveAttribute('src', /\/cbj\.png/);
    await expect(score.locator(':scope > b')).toHaveText('4 – 1');
    await expect(score.locator(':scope > :last-child')).toHaveAttribute('src', /\/nyr\.png/);
    await expect(w).not.toContainText('Penguins at Blue Jackets'); // today's game
  });

  test('a row opens the game page', async ({ page }) => {
    await page.goto('/');
    await ui(page).widget('yesterday').locator('.hl-row').first().getByRole('button', { name: 'Game details' }).click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9003$/);
  });

  test('is accessible', async ({ page }) => {
    await page.goto('/');
    await expectAccessible(page, 'yesterday', '[data-w="yesterday"]');
  });
});

test.describe("Yesterday's scores across two sports", () => {
  test.use({ savedSettings: withYesterday({ favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['9'], players: [] } } }) });
  test('names each game\u2019s league and keeps a mark on each side of its score', async ({ page }) => {
    await page.goto('/');
    const rows = ui(page).widget('yesterday').locator('.hl-row');
    await expect(rows).toHaveCount(2);
    await expect(rows.locator('.lg-tag')).toHaveCount(2);
    await expect(rows.locator('.final > *')).toHaveCount(6);
  });
});

test.describe("Yesterday's scores in spoiler-free mode", () => {
  test.use({ savedSettings: withYesterday({ hideScores: true }) });
  test('hides the score and whether your team won', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('yesterday');
    await expect(w).toContainText('Blue Jackets at Rangers');
    await expect(w).toContainText('• – •');
    await expect(w).not.toContainText('4 – 1');
    await expect(w).not.toContainText('Win');
  });
});

test.describe("Yesterday's scores is opt-in", () => {
  test('is not in the default layout', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-w="yesterday"]')).toHaveCount(0);
  });
});
