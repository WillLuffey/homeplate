import { test, expect, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

test.describe('shot maps', () => {
  test('a finished hockey game shows a map for each team, with the shots turned to one end and a text summary', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const card = page.locator('#detail').getByRole('region', { name: 'Shot map' });
    await expect(card).toBeVisible();
    await expect(card.locator('.sm-fig')).toHaveCount(2);
    // Away: 6 charted shots; home: 5 (its block is left out).
    await expect(card).toContainText('CBJ: 6 shots charted, 1 goal, 4 saved, 1 missed.');
    await expect(card).toContainText('NJ: 5 shots charted, 0 goals, 4 saved, 1 missed.');
    // A shot taken in the half marked "-" is turned: every dot sits in the attacking half (x from the centre line on).
    const xs = await card.locator('.sm-svg circle.sm-dot, .sm-svg circle.sm-goal').evaluateAll((els) => els.map((e) => +e.getAttribute('cx')));
    expect(xs.length).toBe(9);
    expect(xs.every((x) => x > 25)).toBe(true);
    await expect(card.locator('svg[role="img"]').first()).toHaveAttribute('aria-label', /Shot map\./);
    await expectAccessible(page, 'a game page with shot maps', '#detail');
  });

  test('a shot says who took it when pointed at, and nothing shows away from the shots', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const fig = page.locator('#detail').getByRole('region', { name: 'Shot map' }).locator('.sm-fig').first();
    await fig.scrollIntoViewIfNeeded();
    await fig.locator('[data-t]').first().hover({ force: true });
    await expect(fig.getByRole('status')).toContainText(/Shooter \d+.*(Goal|Shot on goal|Missed) · /s);
    const box = await fig.locator('svg').boundingBox();
    await page.mouse.move(box.x + 2, box.y + 2);
    await expect(fig.getByRole('status')).toHaveCount(0);
  });

  test('each kind of shot can be taken off the maps and put back', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    const card = page.locator('#detail').getByRole('region', { name: 'Shot map' });
    const marks = card.locator('.sm-svg [data-t]');
    await expect(marks).toHaveCount(11);
    const saved = card.getByRole('button', { name: 'Saved' });
    await saved.click();
    await expect(saved).toHaveAttribute('aria-pressed', 'false');
    await expect(saved).toBeFocused();
    await expect(marks).toHaveCount(3); // 1 goal and 2 misses
    await expect(card).toContainText('CBJ: 6 shots charted, 1 goal, 4 saved, 1 missed.'); // the counts stay whole
    await card.getByRole('button', { name: 'Missed' }).click();
    await card.getByRole('button', { name: 'Goal' }).click();
    await expect(marks).toHaveCount(0);
    await expect(card.locator('.sm-fig')).toHaveCount(2); // the empty rinks stay
    await expectAccessible(page, 'shot maps with every kind off', '#detail');
    await page.evaluate(() => { window.HP.settings.set({ mode: 'light' }); window.HP.applyTheme(); }); // fading would fail contrast here
    await expectAccessible(page, 'shot maps with every kind off, light', '.sm-toggles');
    await saved.click();
    await expect(marks).toHaveCount(8);
  });

  test('a basketball shot chart switches made and missed', async ({ page }) => {
    await page.route('**/basketball/nba/summary**', (route) => {
      const { body } = espnRespond(route.request().url());
      const shot = (i, made) => ({ id: `b${i}`, shootingPlay: true, pointsAttempted: 2, scoringPlay: made, team: { id: i % 2 ? '13' : '9' }, period: { number: 1, displayValue: '1st Quarter' }, clock: { displayValue: `${i}:00` }, coordinate: { x: 10 + i * 4, y: 8 + i }, text: `Shot ${i}` });
      body.plays = [...(body.plays || []), ...[0, 1, 2, 3, 4, 5].map((i) => shot(i, i < 4))];
      return route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nba/9102');
    const card = page.locator('#detail').getByRole('region', { name: 'Shot map' });
    const marks = card.locator('.sm-svg [data-t]');
    await expect(marks).toHaveCount(6);
    await card.getByRole('button', { name: 'Missed' }).click();
    await expect(marks).toHaveCount(4);
    await card.getByRole('button', { name: 'Made' }).click();
    await expect(marks).toHaveCount(0);
  });

  test('a game without charted shots has no shot map', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Shot map' })).toHaveCount(0);
  });
});
