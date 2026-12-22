import { test, expect, expectAccessible } from './fixtures.mjs';

test.describe('scoring timeline', () => {
  test('a game page draws the score margin, with a sentence about the biggest leads', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const card = page.locator('#detail').getByRole('region', { name: 'Scoring timeline' });
    await expect(card).toBeVisible();
    await expect(card.locator('svg.wp-svg')).toHaveAttribute('aria-label', /Score margin over the game/);
    await expect(card).toContainText("CBJ's biggest lead was 3 in the 3rd Period");
    await expect(card).toContainText("NJ never led");
    await expect(card).toContainText('The lead changed hands 0 times.');
    await expectAccessible(page, 'a game page with a scoring timeline', '#detail');
  });
  test('a game with fewer than three scores has none', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Scoring timeline' })).toHaveCount(0);
  });
});
