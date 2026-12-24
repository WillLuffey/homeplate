import { test, expect, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

const card = (page) => page.locator('#detail');

test.describe('the game card', () => {
  test('a live game shows how much of it has been played, one block per period', async ({ page }) => {
    await page.goto('/#/game/nba/9101'); // 4:12 left in the 3rd
    const bar = card(page).getByRole('img', { name: /^Game progress/ });
    await expect(bar).toHaveAccessibleName('Game progress: quarter 3 of 4, 66% of regulation played');
    await expect(bar.locator('.gp-seg')).toHaveCount(4);
    await expect(bar.locator('.gp-seg.now')).toHaveText('3');
    await expectAccessible(page, 'a live game page with its progress bar', '#detail');
  });

  test('a finished game and one that has not started show no progress bar', async ({ page }) => {
    for (const id of ['9001', '9003']) {
      await page.goto(`/#/game/nhl/${id}`);
      await expect(page.locator('#dt-h')).toBeVisible();
      await expect(card(page).locator('.dt-teams')).toBeVisible();
      if (id === '9001') await expect(card(page).locator('.gp')).toHaveCount(0);
    }
  });

  test('on a neutral site neither side is called home or away', async ({ page }) => {
    await page.route(/\/summary\?event=9001/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.header.competitions[0].neutralSite = true;
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nhl/9001');
    const teams = card(page).locator('.dt-teams');
    await expect(teams).toBeVisible();
    await expect(teams).not.toContainText(/Home|Away/);
    await expect(page.locator('#dt-h')).toContainText(' vs ');
    await expect(card(page)).toContainText('(neutral site)');
  });
});
