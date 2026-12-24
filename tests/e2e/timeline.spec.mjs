import { test, expect, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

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
  test('the arrow keys step through the scores', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const card = page.locator('#detail').getByRole('region', { name: 'Scoring timeline' });
    await card.locator('svg').focus();
    await page.keyboard.press('ArrowRight');
    await expect(card.getByRole('status')).toContainText(/CBJ \d–\d NJ · 1st Period/);
  });
  test('of two scores at the same moment, pointing there tells the later one', async ({ page }) => {
    await page.route(/\/summary\?event=9003/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.plays = [['5:00', 6, 0], ['5:00', 7, 0], ['15:00', 7, 3]].map(([clock, away, home], i) => (
        { id: `t${i}`, period: { number: 1, displayValue: '1st Period' }, clock: { displayValue: clock }, awayScore: away, homeScore: home, scoringPlay: true, text: `Score ${i}` }));
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nhl/9003');
    const card = page.locator('#detail').getByRole('region', { name: 'Scoring timeline' });
    await card.scrollIntoViewIfNeeded();
    const dot = await card.locator('circle').first().boundingBox();
    await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
    await expect(card.getByRole('status')).toContainText('Score 1');
  });
  test('a game with fewer than three scores has none', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Scoring timeline' })).toHaveCount(0);
  });
});
