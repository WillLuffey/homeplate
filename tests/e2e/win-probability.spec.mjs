import { test, expect, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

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

  test('pointing at the chart, tapping it or using the arrow keys tells about that moment', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    const card = page.locator('#detail').getByRole('region', { name: 'Win probability' });
    const chart = card.locator('svg.wp-svg'), tip = card.getByRole('status');
    await chart.scrollIntoViewIfNeeded();
    const box = await chart.boundingBox();
    await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2);
    await expect(tip).toContainText('NY 70%');
    await expect(tip).toContainText('3rd Quarter');
    await expect(tip).not.toContainText('Play '); // the numbers only, no play description
    await page.mouse.move(box.x + 2, box.y + box.height / 2);
    await expect(tip).toContainText('NY 50%');
    await page.mouse.move(box.x + 2, box.y - 60);
    await expect(tip).toHaveCount(0);

    await chart.focus();
    await page.keyboard.press('End');
    await expect(tip).toContainText('NY 70%');
    await page.keyboard.press('ArrowLeft');
    await expect(tip).not.toContainText('NY 70%');
    await page.keyboard.press('Home');
    await expect(tip).toContainText('NY 50%');
    await expectAccessible(page, 'a win probability chart with its details open', '#detail');
    await page.keyboard.press('Escape'); // closes the details, not the page
    await expect(tip).toHaveCount(0);
    await expect(card).toBeVisible();
  });

  test('a live refresh keeps the reader on the chart, details and all', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    const card = page.locator('#detail').getByRole('region', { name: 'Win probability' });
    await card.locator('svg.wp-svg').focus();
    await page.keyboard.press('End');
    await expect(card.getByRole('status')).toContainText('NY 70%');
    await page.route(/\/summary\?event=9101/, (route) => { // the score moves, so the page is drawn again
      const { status, body } = espnRespond(route.request().url());
      body.header.competitions[0].competitors[0].score = '99';
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.clock.runFor(61000);
    await expect(page.locator('#detail .dt-teams')).toContainText('99');
    await expect(card.locator('svg.wp-svg')).toBeFocused();
    await expect(card.getByRole('status')).toContainText('NY 70%');
  });

  test('hockey, which ESPN has no win probability for, shows none', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Win probability' })).toHaveCount(0);
  });
});
