import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const full = (page) => page.locator('#wfull');
const expandBtn = (page, id) => ui(page).widget(id).getByRole('button', { name: /full screen/ });

test.describe('full screen widgets', () => {
  test('Standings opens big with the whole team names and extra columns, and Esc closes it and returns focus', async ({ page }) => {
    await page.goto('/');
    const btn = expandBtn(page, 'standings');
    await btn.click();
    await expect(full(page)).toBeVisible();
    await expect(page.locator('#wfull-close')).toBeFocused();
    await expect(full(page).locator('#wfull-t')).toHaveText('Standings');
    await expect(full(page).locator('thead th')).toContainText(['GP', 'W', 'L', 'OTL', 'PTS', 'P%', 'DIFF', 'GF', 'GA', 'Home', 'Away', 'L10']);
    await expect(full(page).locator('tbody tr').first()).toContainText('Hurricanes'); // the whole name, not CAR
    await expect(ui(page).widget('standings').locator('thead th')).not.toContainText(['GF']); // the card keeps its compact table
    await page.keyboard.press('Escape');
    await expect(full(page)).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test('the browser Back button closes it and stays on the dashboard', async ({ page }) => {
    await page.goto('/');
    const url = page.url();
    await expandBtn(page, 'standings').click();
    await expect(full(page)).toBeVisible();
    expect(page.url()).toBe(url);
    await page.goBack();
    await expect(full(page)).toBeHidden();
    expect(page.url()).toBe(url);
    await expect(ui(page).widget('standings')).toBeVisible();
  });

  test('the ✕ button closes it, and the page behind it cannot be reached while it is open', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await expect(page.locator('.wrap')).toHaveAttribute('inert', '');
    await page.locator('#wfull-close').click();
    await expect(full(page)).toBeHidden();
    await expect(page.locator('.wrap')).not.toHaveAttribute('inert', '');
  });

  test('the group menu works in it and the card behind follows', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    const pick = full(page).locator('#st-group-full');
    await pick.selectOption('all');
    await expect(pick).toHaveValue('all');
    await expect(pick).toBeFocused();
    await expect(ui(page).widget('standings').locator('#st-group')).toHaveValue('all');
  });

  test('after a reload the ✕ button still just closes it', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await page.reload();
    await expect(full(page)).toBeHidden();
    await expandBtn(page, 'standings').click();
    await page.locator('#wfull-close').click();
    await expect(full(page)).toBeHidden();
    await expect(ui(page).widget('standings')).toBeVisible();
  });

  test('Esc closes a panel opened over it first, not the full screen view', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await page.evaluate(() => document.querySelector('#open-settings').click());
    await expect(page.locator('#drawer')).toHaveClass(/on/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#drawer')).not.toHaveClass(/on/);
    await expect(full(page)).toBeVisible();
  });

  test('a team link inside it opens that team page', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await full(page).locator('tbody .team button').first().click();
    await expect(full(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('passes the accessibility checks', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await expect(full(page).locator('tbody tr').first()).toBeVisible();
    await expectAccessible(page, 'full screen standings', '#wfull');
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 360, height: 740 } });
    test('fills the screen, scrolls its table sideways with the team name pinned, and Back closes it', async ({ page }) => {
      await page.goto('/');
      await expandBtn(page, 'standings').click();
      const box = await full(page).boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(340); expect(box.height).toBe(740);
      const body = full(page).locator('#wfull-b');
      await expect(body.locator('tbody tr').first()).toBeVisible();
      expect(await body.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
      await body.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
      await expect(body.locator('tbody tr').first().locator('td').first()).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goBack();
      await expect(full(page)).toBeHidden();
    });
  });

  test('widgets with live game state keep their card (no full screen button)', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('games').getByRole('button', { name: /full screen/ })).toHaveCount(0);
  });
});
