import { test, expect, expectAccessible } from './fixtures.mjs';

test.describe('shot quality estimate', () => {
  test('a hockey game page compares each team\'s expected goals with its goals, and says it is an estimate', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const card = page.locator('#detail').getByRole('region', { name: 'Shot quality (estimate)' });
    await expect(card).toBeVisible();
    await expect(card.locator('.xq')).toHaveAttribute('aria-label', /^CBJ: \d+\.\d expected goals, 1 scored, from 6 charted shots\. NJ: \d+\.\d expected goals, 0 scored, from 5 charted shots\.$/);
    await expect(card).toContainText('An estimate from where each shot was taken');
    await expectAccessible(page, 'a game page with the shot quality estimate', '#detail');
  });
  test('a basketball game has none', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Shot quality (estimate)' })).toHaveCount(0);
  });
});
