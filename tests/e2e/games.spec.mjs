import { test, expect, ui } from './fixtures.mjs';

test.describe('games and the date strip', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the strip covers the chosen range and marks today', async ({ page }) => {
    const days = ui(page).games.locator('[data-act="date-pick"]');
    await expect(days).toHaveCount(11); // 3 back + today + 7 ahead
    await expect(days.first()).toHaveAttribute('data-v', '20260112');
    await expect(days.last()).toHaveAttribute('data-v', '20260122');
    await expect(ui(page).games.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(ui(page).games.locator('[data-v="20260115"] .dot')).toBeVisible();
  });

  test('next, previous and Today move between days', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Next day' }).click();
    await expect(g).toContainText('Tomorrow');
    await expect(g).toContainText('1 game');
    await expect(ui(page).gameRow('9008')).toContainText('Edmonton Oilers');
    await expect(ui(page).gameRow('9008')).toContainText('7:00 PM');

    await g.getByRole('button', { name: 'Previous day' }).click();
    await g.getByRole('button', { name: 'Previous day' }).click();
    await expect(g).toContainText('Yesterday');
    await expect(ui(page).gameRow('9003')).toContainText('Final');
    await expect(ui(page).gameRow('9003').locator('.tm.lost')).toContainText('New York Rangers');

    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(g).toContainText('4 games');
  });

  test('picking a day with no games says so', async ({ page }) => {
    const g = ui(page).games;
    await g.locator('[data-act="date-pick"][data-v="20260117"]').click();
    await expect(g).toContainText('No games scheduled.');
    await expect(g).toContainText('0 games');
    await expect(g.locator('[data-v="20260117"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('the strip grows when you step past its end', async ({ page }) => {
    const g = ui(page).games;
    await g.locator('[data-act="date-pick"][data-v="20260122"]').click();
    await g.getByRole('button', { name: 'Next day' }).click();
    await expect(g.locator('[data-v="20260123"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(g.locator('[data-v="20260124"]')).toBeVisible();
  });

  test('the Favorites filter shows only favorite teams', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Favorites', exact: true }).click();
    await expect(g.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(g.locator('.game')).toHaveCount(1);
    await expect(g).toContainText('1 game');
    await g.locator('[data-act="date-pick"][data-v="20260119"]').click();
    await expect(g).toContainText('None of your teams play this day.');

    // The choice is remembered after a reload.
    await page.reload();
    await expect(ui(page).games.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('game details', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('a finished game shows scoring, three stars, and an ESPN link', async ({ page }) => {
    const row = ui(page).gameRow('9004');
    await row.getByRole('button').first().click();
    await expect(row.locator('.game-main')).toHaveAttribute('aria-expanded', 'true');
    const detail = row.locator('.detail');
    await expect(detail).toContainText('Scoring');
    await expect(detail.locator('.goal')).toHaveCount(5);
    await expect(detail).toContainText('1st Period 10:00');
    // Line score with overtime and shootout columns.
    await expect(detail.locator('table.ls thead th')).toHaveText(['', '1', '2', '3', 'OT', 'SO', 'T']);
    await expect(detail.locator('table.ls tbody tr').nth(1)).toHaveText('TOR011013');
    await expect(detail).toContainText('Three stars');
    await expect(detail).toContainText('Star Player');
    await expect(detail).toContainText('Season series: Series tied 1-1');
    await expect(detail.getByRole('link', { name: /Full game page on ESPN/ })).toHaveAttribute('href', 'https://www.espn.com/nhl/game/_/gameId/9004');

    await row.locator('.game-main').click();
    await expect(row.locator('.detail')).toHaveCount(0);
  });

  test('an upcoming game shows venue, TV, odds and probable starters', async ({ page }) => {
    const row = ui(page).gameRow('9007');
    await row.locator('.game-main').click();
    const detail = row.locator('.detail');
    await expect(detail).toContainText('Oilers Arena, Testville');
    await expect(detail).toContainText('ESPN+');
    await expect(detail).toContainText('Line: EDM -150 · O/U 6.5');
    await expect(detail).toContainText('Probable starters');
    await expect(detail).toContainText('NYR: NYR Goalie');
  });

  test('a live game shows goals so far and team leaders', async ({ page }) => {
    const row = ui(page).gameRow('9005');
    await row.locator('.game-main').click();
    const detail = row.locator('.detail');
    await expect(detail.locator('.goal')).toHaveCount(3);
    await expect(detail).toContainText('CBJ leaders');
    await expect(detail).toContainText('PIT leaders');
  });

  test('details stay open when the games list refreshes', async ({ page }) => {
    const row = ui(page).gameRow('9004');
    await row.locator('.game-main').click();
    await expect(row.locator('.goal')).toHaveCount(5);
    await ui(page).games.getByRole('button', { name: 'All', exact: true }).click();
    await expect(ui(page).gameRow('9004').locator('.goal')).toHaveCount(5);
  });
});
