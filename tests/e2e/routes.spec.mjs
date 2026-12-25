/* Every tab has an address that can be bookmarked: /nhl opens the NHL tab. */
import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const view = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).view);

test.describe('tab addresses', () => {
  test('opening /nhl shows the NHL tab', async ({ page }) => {
    await page.goto('/nhl');
    await expect(ui(page).tab('NHL')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/nhl');
    await expect(page.locator('link[rel=stylesheet]').first()).toHaveAttribute('href', 'css/style.css');
  });

  test('the address is case-insensitive', async ({ page }) => {
    await page.goto('/NBA');
    await expect(ui(page).tab('NBA')).toHaveAttribute('aria-selected', 'true');
  });

  test('clicking a tab changes the address, and back and forward follow it', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.tab('MLB').click();
    expect(new URL(page.url()).pathname).toBe('/mlb');
    await u.tab('NHL').click();
    expect(new URL(page.url()).pathname).toBe('/nhl');
    await page.goBack();
    await expect(u.tab('MLB')).toHaveAttribute('aria-selected', 'true');
    await page.goBack();
    await expect(u.tab('My Sports')).toHaveAttribute('aria-selected', 'true');
    await page.goForward();
    await expect(u.tab('MLB')).toHaveAttribute('aria-selected', 'true');
    await page.reload();
    await expect(u.tab('MLB')).toHaveAttribute('aria-selected', 'true');
  });

  test('My Sports is the bare address', async ({ page }) => {
    await page.goto('/nhl');
    await ui(page).tab('My Sports').click();
    expect(new URL(page.url()).pathname).toBe('/');
    expect(await view(page)).toBe('home');
  });

  test('an unknown address leaves the page as it is', async ({ page }) => {
    await page.goto('/nowhere');
    await expect(ui(page).tab('My Sports')).toHaveAttribute('aria-selected', 'true');
  });

  test('names that only look like leagues are ignored', async ({ page }) => {
    await page.goto('/constructor');
    await expect(ui(page).tab('My Sports')).toHaveAttribute('aria-selected', 'true');
    expect(await view(page)).toBe('home');
  });

  test('a league that was switched off is turned on by its address', async ({ page }) => {
    await page.goto('/ncaaw');
    await expect(ui(page).tab('NCAAW')).toHaveAttribute('aria-selected', 'true');
  });

  test('switching off the league you are on moves to My Sports and fixes the address', async ({ page }) => {
    await page.goto('/nhl');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.locator('[data-act="league-toggle"][data-id="nhl"]').uncheck();
    await expect(u.tab('My Sports')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/');
  });
});

test.describe('tab addresses, saved view', () => {
  test.use({ savedSettings: { view: 'nba' } });
  test('the bare address keeps the tab used last, and an address wins over it', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).tab('NBA')).toHaveAttribute('aria-selected', 'true');
    await page.goto('/mlb');
    await expect(ui(page).tab('MLB')).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('keyboard shortcuts for tabs', () => {
  test('] and [ move between tabs, wrap around, and change the address', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await page.keyboard.press(']');
    await expect(u.tab('NFL')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/nfl');
    await page.keyboard.press(']');
    await expect(u.tab('NBA')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/nba');
    await page.keyboard.press('[');
    await expect(u.tab('NFL')).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('[');
    await expect(u.tab('My Sports')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/');
    await page.keyboard.press('[');
    await expect(u.tab('Players')).toHaveAttribute('aria-selected', 'true'); // the last tab
    await page.keyboard.press('[');
    await page.keyboard.press('[');
    await expect(page.locator('#tabs [aria-selected="true"]')).toHaveText('NCAAM'); // the last sport, before the two pages
    await page.keyboard.press(']');
    await page.keyboard.press(']');
    await page.keyboard.press(']');
    await expect(u.tab('My Sports')).toHaveAttribute('aria-selected', 'true');
    // The tab chosen with the keys is the one remembered, and back works like it does for clicks.
    await page.keyboard.press(']');
    await page.reload();
    await expect(u.tab('NFL')).toHaveAttribute('aria-selected', 'true');
    await page.goBack();
    await expect(u.tab('My Sports')).toHaveAttribute('aria-selected', 'true');
  });

  test('they do nothing while typing, with a modifier key, or while Customize is open', async ({ page }) => {
    await page.goto('/nhl');
    const u = ui(page);
    await u.openSettings();
    await page.keyboard.press(']');
    await page.keyboard.press('Escape');
    await expect(u.tab('NHL')).toHaveAttribute('aria-selected', 'true');

    await u.openSettings();
    const field = u.drawer.locator('input[type="text"], input:not([type])').first();
    await field.focus();
    await page.keyboard.type('[]');
    await page.keyboard.press('Escape');
    await expect(u.tab('NHL')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/nhl');

    await page.keyboard.press('Control+]');
    await page.keyboard.press('Alt+[');
    await page.keyboard.press('Meta+]');
    await expect(u.tab('NHL')).toHaveAttribute('aria-selected', 'true');
    expect(new URL(page.url()).pathname).toBe('/nhl');
  });

  test('the shortcut is mentioned in Customize and the page still passes the accessibility checks', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await expect(u.drawer).toContainText('press [ and ] to move to the previous and next tab');
    await expectAccessible(page, 'Customize with the shortcut note');
  });
});
