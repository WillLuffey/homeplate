import { test, expect, expectAccessible } from './fixtures.mjs';

test.describe('lineups and game previews', () => {
  test('an upcoming game shows the win prediction and each team\'s last five games', async ({ page }) => {
    await page.goto('/#/game/nba/9103');
    const d = page.locator('#detail');
    await expect(d.getByRole('region', { name: 'Win prediction' })).toContainText('62%');
    const form = d.getByRole('region', { name: 'Last five games' });
    await expect(form.locator('.dt-ld')).toHaveCount(10);
    await expect(d.getByRole('region', { name: 'Starting lineups' })).toHaveCount(0);
    await expectAccessible(page, 'the game preview', '#detail');
  });

  test('spoiler-free mode holds back recent results until asked', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('hp:settings:v1', JSON.stringify({ hideScores: true })));
    await page.goto('/#/game/nba/9103');
    const form = page.locator('#detail').getByRole('region', { name: 'Last five games' });
    await expect(form).toContainText('hidden in spoiler-free mode');
    await expect(form.locator('.dt-ld')).toHaveCount(0);
    await form.getByRole('button', { name: 'Show recent results' }).click();
    await expect(form.locator('.dt-ld')).toHaveCount(10);
  });

  test('a soccer game shows both formations, and says when lineups are not out yet', async ({ page }) => {
    await page.goto('/#/game/eredivisie/9301');
    const lineups = page.locator('#detail').getByRole('region', { name: 'Starting lineups' });
    await expect(lineups).toContainText('4-2-3-1');
    await expect(lineups.locator('.lu-pitch')).toHaveCount(2);
    await expect(lineups.locator('.lu-pitch li')).toHaveCount(22);
    await expect(lineups.getByRole('button', { name: 'PSV1', exact: true })).toBeVisible();
    await expect(lineups).toContainText('came on');
    await expectAccessible(page, 'the lineups', '#detail');
    await page.goto('/#/game/eredivisie/9302');
    await expect(lineups).toContainText("hasn't posted the lineups yet");
  });

  test('a baseball game shows the batting orders, without substitutions in spoiler-free mode', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('hp:settings:v1', JSON.stringify({ hideScores: true })));
    await page.goto('/#/game/mlb/9301');
    const lineups = page.locator('#detail').getByRole('region', { name: 'Starting lineups' });
    await expect(lineups.locator('.lu-order li')).toHaveCount(18);
    await expect(lineups).not.toContainText('then');
    await page.locator('#detail').getByRole('button', { name: 'Reveal score & details' }).click();
    await expect(lineups).toContainText('then NYY Batter 10 (PH)');
    await expectAccessible(page, 'the batting orders', '#detail');
  });
});
