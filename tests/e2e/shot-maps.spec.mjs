import { test, expect, expectAccessible } from './fixtures.mjs';

test.describe('shot maps', () => {
  test('a finished hockey game shows a map for each team, with the shots turned to one end and a text summary', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const card = page.locator('#detail').getByRole('region', { name: 'Shot map' });
    await expect(card).toBeVisible();
    await expect(card.locator('.sm-fig')).toHaveCount(2);
    // Away: 4 charted shots (blocks are left out of the home team's 3): 1 goal, 2 saved, 1 missed.
    await expect(card).toContainText('CBJ: 4 shots charted, 1 goals, 2 saved, 1 missed.');
    await expect(card).toContainText('NJ: 3 shots charted, 0 goals, 2 saved, 1 missed.');
    // A shot taken in the half marked "-" is turned: every dot sits in the attacking half (x from the centre line on).
    const xs = await card.locator('.sm-svg circle.sm-dot, .sm-svg circle.sm-goal').evaluateAll((els) => els.map((e) => +e.getAttribute('cx')));
    expect(xs.length).toBe(5);
    expect(xs.every((x) => x > 25)).toBe(true);
    await expect(card.locator('svg[role="img"]').first()).toHaveAttribute('aria-label', /Shot map\./);
    await expectAccessible(page, 'a game page with shot maps', '#detail');
  });

  test('a game without charted shots has no shot map', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Shot map' })).toHaveCount(0);
  });
});
