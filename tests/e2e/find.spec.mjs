import { test, expect, expectAccessible } from './fixtures.mjs';

const dlg = (page) => page.getByRole('dialog', { name: 'Find' });

test.describe('find a team or player', () => {
  test('the header button opens it, typing finds a team, and Enter opens its page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await expect(dlg(page)).toBeVisible();
    await expect(page.locator('#find-q')).toBeFocused();
    await expect(dlg(page).getByRole('heading', { name: 'Your teams' })).toBeVisible();
    await page.keyboard.type('lakers');
    await expect(dlg(page).locator('.find-row').first()).toContainText('Los Angeles Lakers'); // the pro team ranks first
    await expect(dlg(page).locator('.find-row').first()).toContainText('NBA');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/team\/nba\/13$/);
    await expect(dlg(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('the slash key opens it, arrow keys move through results, and Escape closes and returns focus', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await expect(dlg(page)).toBeVisible();
    await page.keyboard.type('new york');
    const rows = dlg(page).locator('.find-row');
    expect(await rows.count()).toBeGreaterThan(2);
    await page.keyboard.press('ArrowDown');
    await expect(rows.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(rows.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
    await expect(page.locator('#find-q')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dlg(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Find a team or player' })).toBeFocused();
    await expect(page.locator('.wrap')).toBeVisible();
  });

  test('slash typed in another box does not open it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Customize HomePlate' }).click();
    await page.getByRole('button', { name: 'Close settings' }).focus();
    await page.keyboard.press('/');
    await expect(dlg(page)).toBeHidden();
  });

  test('players are looked up only when Search is pressed, then open the player page', async ({ page }) => {
    const searches = [];
    page.on('request', (r) => { if (/\/common\/v3\/search\?/.test(r.url())) searches.push(r.url()); });
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await expect(dlg(page)).toContainText('go to ESPN when you press Search');
    await page.locator('#find-q').fill('lebron');
    await page.waitForTimeout(500);
    expect(searches).toEqual([]); // nothing is sent while typing
    await page.keyboard.press('Enter');
    const rows = dlg(page).locator('.find-row');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('LeBron James');
    await expect(rows.first()).toContainText('NBA');
    await expect(page.locator('#find-status')).toContainText('2 players');
    expect(searches).toHaveLength(1);
    await expectAccessible(page, 'the find box with players', '#find');
    await rows.first().click();
    await expect(page).toHaveURL(/#\/player\/nba\/1966$/);
    await expect(dlg(page)).toBeHidden();
  });

  test('says so when no player matches or the lookup fails', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await page.locator('#find-q').fill('zzzzqq');
    await page.keyboard.press('Enter');
    await expect(page.locator('#find-status')).toContainText('No players found');
    await page.route(/\/common\/v3\/search\?/, (route) => route.fulfill({ status: 500, body: '{}', headers: { 'access-control-allow-origin': '*' } }));
    await page.locator('#find-q').fill('lebron');
    await page.keyboard.press('Enter');
    await expect(page.locator('#find-status')).toContainText("Couldn't search for players");
  });

  test('works on a phone, in every theme', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await page.locator('#find-q').fill('new york');
    const box = await dlg(page).locator('.modal-box').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(375);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const theme of await page.evaluate(() => window.HP.THEMES.map((t) => t.id))) {
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await expectAccessible(page, `the find box, theme ${theme}`, '#find');
    }
  });
});
