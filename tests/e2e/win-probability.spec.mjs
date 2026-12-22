import { test, expect, expectAccessible } from './fixtures.mjs';

test.describe('win probability', () => {
  test('a basketball game page draws the chance of winning, with a sentence about it', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    const card = page.locator('#detail').getByRole('region', { name: 'Win probability' });
    await expect(card).toBeVisible();
    await expect(card.locator('svg.wp-svg')).toHaveAttribute('aria-label', /NY win probability over the game/);
    await expect(card).toContainText('Win chance started at NY 50% and is now NY 70%.');
    await expect(card).toContainText('The favorite changed 2 times.');
    await expect(card).toContainText('Biggest swing: BOS up 33 percentage points in the 2nd Quarter: Big three-pointer ties it up.');
    await expect(card.locator('.wp-tick')).toHaveCount(3);
    await expectAccessible(page, 'a game page with a win probability chart', '#detail');
  });

  test('hockey, which ESPN has no win probability for, shows none', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Win probability' })).toHaveCount(0);
  });
});
