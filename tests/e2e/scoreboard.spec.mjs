import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const board = (page) => page.locator('#board');

test.describe('scoreboard mode', () => {
  test('shows today\'s games large and closes with Escape, returning focus', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('#open-board');
    await expect(ui(page).gameRow('9004')).toBeVisible();
    await btn.click();
    await expect(board(page)).toBeVisible();
    await expect(board(page).locator('.bt').first()).toBeVisible();
    expect(await board(page).locator('.bt .sc').allTextContents()).toContain('3');
    await page.keyboard.press('Escape');
    await expect(board(page)).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test('passes the accessibility checks', async ({ page }) => {
    await page.goto('/');
    await page.locator('#open-board').click();
    await expect(board(page).locator('.bt').first()).toBeVisible();
    await expectAccessible(page, 'scoreboard mode', '#board');
  });

  test('Esc closes only the scoreboard, not a team page underneath', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#detail')).toBeVisible();
    await page.locator('#open-board').click();
    await expect(board(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(board(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('the [ and ] tab shortcuts do nothing while the scoreboard is open', async ({ page }) => {
    await page.goto('/');
    await page.locator('#open-board').click();
    await expect(board(page)).toBeVisible();
    const before = await page.evaluate(() => location.href);
    await page.keyboard.press(']');
    await page.keyboard.press('[');
    expect(await page.evaluate(() => location.href)).toBe(before);
  });

  test('the close button leaves scoreboard mode', async ({ page }) => {
    await page.goto('/');
    await page.locator('#open-board').click();
    await page.locator('#board-close').click();
    await expect(board(page)).toBeHidden();
  });
});

test.describe('scoreboard mode in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('keeps scores hidden', async ({ page }) => {
    await page.goto('/');
    await page.locator('#open-board').click();
    await expect(board(page).locator('.bt').first()).toBeVisible();
    expect(await board(page).locator('.bt .sc').allTextContents()).not.toContain('3');
  });
});
