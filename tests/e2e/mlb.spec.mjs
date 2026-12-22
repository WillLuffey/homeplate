import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('MLB Stats API extras: opt-in', () => {
  test('a fresh dashboard and an MLB game page make no request to MLB until asked', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/statsapi\.mlb\.com/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(ui(page).widget('war')).toHaveCount(0);
    await page.goto('/#/game/mlb/9301');
    const card = page.locator('#detail').getByRole('region', { name: 'Spray chart' });
    await expect(card).toContainText('statsapi.mlb.com');
    await expect(card.getByRole('button', { name: 'Load spray chart' })).toBeVisible();
    expect(seen).toEqual([]);
  });

  test('the spray chart loads on request, one field per team, with a sentence for each', async ({ page }) => {
    await page.goto('/#/game/mlb/9301');
    const card = page.locator('#detail').getByRole('region', { name: 'Spray chart' });
    await card.getByRole('button', { name: 'Load spray chart' }).click();
    await expect(card.locator('.sm-fig')).toHaveCount(2);
    await expect(card).toContainText('BOS: 3 balls in play, 2 hits, 1 home run. Hardest hit: 104.1 mph by Red Sox Slugger.');
    await expect(card).toContainText('NYY: 2 balls in play, 1 hits, 0 home runs. Hardest hit: 101.7 mph by Yankee Hitter.');
    await expectAccessible(page, 'a baseball game page with a spray chart', '#detail');
  });
});

test.describe('MLB WAR leaders widget', () => {
  test.use({ savedSettings: { gamesFilter: 'all', layout: [{ cols: '1-1', items: [['games'], ['war']] }] } });
  test('lists the top hitters, and pitchers from the menu', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('war');
    await expect(w).toContainText('Slugger One');
    await expect(w).toContainText('wRC+ 160');
    await expect(w.getByRole('list', { name: /Hitters by WAR/ })).toBeVisible();
    await w.getByLabel('WAR leaders for').selectOption('pitching');
    await expect(ui(page).widget('war')).toContainText('Ace Pitcher');
    await expect(ui(page).widget('war')).toContainText('FIP 2.10');
    await expectAccessible(page, 'the WAR leaders widget');
  });
});
