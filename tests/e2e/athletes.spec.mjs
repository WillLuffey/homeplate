/* Following golfers, tennis players, fighters and drivers, and their dashboard cards. */
import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const ALL = { leagues: ['nhl'], layout: [{ cols: '1-1', items: [['golf', 'tennis'], ['ufc', 'nascar']] }] };
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));

test.describe('following athletes', () => {
  test('from a leaderboard: the star follows, stays after a reload and unfollows', async ({ page }) => {
    await page.goto('/golf');
    const star = page.locator('.f1-page table').getByRole('button', { name: 'Follow Rory McIlroy' });
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    await star.click();
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    await expect(star).toBeFocused();
    await expect(page.getByText('Following Rory McIlroy. Add widget has a Golf card')).toBeVisible();
    expect((await saved(page)).favorites.golf.players).toMatchObject([{ id: '102', name: 'Rory McIlroy' }]);
    await page.reload();
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    await star.click();
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    expect((await saved(page)).favorites.golf.players).toEqual([]);
  });

  test('from the header search, which stays open for the next one and turns the tab on', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await page.keyboard.press('/');
    const box = page.locator('#gsearch');
    await box.locator('#gs-q').fill('scheffler');
    const row = box.getByRole('option', { name: /Scottie Scheffler/ });
    await expect(row).toContainText('Choose to follow');
    await row.click();
    await expect(row).toContainText('Choose to unfollow');
    await expect(box).toBeVisible();
    await expect(page.locator('#tabs [data-v="golf"]')).toHaveCount(1);
    await row.click();
    await expect(row).toContainText('Choose to follow');
    await row.click();
    await page.keyboard.press('Escape');
    await ui(page).openSettings();
    await expect(ui(page).drawer.getByRole('button', { name: 'Players', exact: true })).toBeVisible(); // athletes are not counted there
  });

  test('from the Players page, where the row follows and no team widget is added', async ({ page }) => {
    await page.goto('/players');
    await page.getByRole('searchbox', { name: 'Player name' }).fill('scheffler');
    const row = page.locator('#browse-res .find-row', { hasText: 'Scottie Scheffler' }).first();
    await row.click();
    await expect(page.getByRole('button', { name: 'Follow Scottie Scheffler (Golf)' })).toHaveAttribute('aria-pressed', 'true');
    await expect(row).toBeFocused();
    await page.getByRole('searchbox', { name: 'Player name' }).fill('');
    await expect(page.locator('#browse-res [data-sec="mine"]')).toContainText('Scottie Scheffler');
    await expect(page).toHaveURL(/players/);
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(page.locator('[data-w="players"]')).toHaveCount(0);
  });
});

test.describe('golf, tennis, UFC and NASCAR widgets', () => {
  test.use({ savedSettings: ALL });

  test('show each sport, accessibly, and open its tab', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.widget('golf')).toContainText('Sony Open in Hawaii');
    await expect(u.widget('tennis')).toContainText('Taylor Fritz');
    await expect(u.widget('ufc')).toContainText('Alpha Main');
    await expect(u.widget('nascar')).toContainText('Daytona 500');
    await expectAccessible(page, 'the sport widgets', '#layout');
    await u.widget('golf').getByRole('button', { name: 'Golf tab ›' }).click();
    await expect(page.locator('.f1-page')).toContainText('Sony Open in Hawaii');
  });

  test('lead with followed athletes, chosen from the card’s own search', async ({ page }) => {
    await page.goto('/');
    const golf = ui(page).widget('golf');
    await expect(golf).toContainText('Rory McIlroy');
    await golf.getByRole('button', { name: 'Follow golfers' }).click();
    const box = page.locator('#gsearch');
    await expect(box.getByRole('button', { name: 'Golf' })).toHaveAttribute('aria-pressed', 'true');
    await box.locator('#gs-q').fill('scheffler');
    await box.getByRole('option', { name: /Scottie Scheffler/ }).click();
    await page.keyboard.press('Escape');
    await expect(golf).toContainText('-2 today');
    await expect(golf).not.toContainText('Rory McIlroy');
    // the card's filters were for that visit only
    await page.keyboard.press('/');
    await expect(box.getByRole('button', { name: 'Golf' })).toHaveAttribute('aria-pressed', 'false');
    await expect(box.getByRole('button', { name: 'Everything' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('keep results back in spoiler-free mode until revealed', async ({ page }) => {
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, hideScores: true })); });
    await page.goto('/');
    const golf = ui(page).widget('golf');
    await expect(golf).toContainText('Results are hidden');
    await expect(golf).not.toContainText('Scheffler');
    await golf.getByRole('button', { name: 'Reveal' }).click();
    await expect(golf).toContainText('Scheffler');
  });

  test('fit a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/');
    await expect(ui(page).widget('nascar')).toContainText('Daytona 500');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
