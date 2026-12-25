import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const board = (page) => page.locator('#board');
const fullScreen = (page) => page.locator('#full-screen');
/** Full screen starts on the dashboard; the scoreboard is one press further. */
async function openBoard(page) {
  await fullScreen(page).click();
  await page.locator('#open-board').click();
  await expect(board(page)).toBeVisible();
}

test.describe('scoreboard mode', () => {
  test('shows today\'s games large and closes with Escape, returning focus', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).gameRow('9004')).toBeVisible();
    await openBoard(page);
    await expect(board(page).locator('.bt').first()).toBeVisible();
    expect(await board(page).locator('.bt .sc').allTextContents()).toContain('3');
    await page.keyboard.press('Escape');
    await expect(board(page)).toBeHidden();
    await expect(page.locator('body')).not.toHaveClass(/\bscreen-on\b/);
    await expect(fullScreen(page)).toBeFocused();
  });

  test('passes the accessibility checks', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await expect(board(page).locator('.bt').first()).toBeVisible();
    await expectAccessible(page, 'scoreboard mode', '#board');
  });

  test('Esc closes only the scoreboard, not a team page underneath', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#detail')).toBeVisible();
    await openBoard(page);
    await page.keyboard.press('Escape');
    await expect(board(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('the [ and ] tab shortcuts do nothing while the scoreboard is open', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    const before = await page.evaluate(() => location.href);
    await page.keyboard.press(']');
    await page.keyboard.press('[');
    expect(await page.evaluate(() => location.href)).toBe(before);
  });

  test('the exit button leaves full screen', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await page.locator('#board-close').click();
    await expect(board(page)).toBeHidden();
    await expect(page.locator('body')).not.toHaveClass(/\bscreen-on\b/);
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  });

  test('the Favorites filter keeps only your teams\' games', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await expect(board(page).locator('.bt')).toHaveCount(4);
    const favorites = board(page).getByRole('button', { name: 'Favorites' });
    await favorites.click();
    await expect(board(page).locator('.bt')).toHaveCount(1);
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    await board(page).getByRole('button', { name: 'All', exact: true }).click();
    await expect(board(page).locator('.bt')).toHaveCount(4);
  });

  test('a game opens its page, still in full screen, and records and TV are on the tile', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    const tile = board(page).locator('[data-g="nhl:9005"]');
    await expect(tile).toContainText('24-15-5');
    await expect(tile).toContainText('ESPN+');
    await tile.getByRole('button', { name: /^Game details/ }).press('Enter');
    await expect(board(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page.locator('body')).toHaveClass(/\bscreen-on\b/);
  });
});

test.describe('scoreboard mode in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('keeps scores hidden', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await expect(board(page).locator('.bt').first()).toBeVisible();
    expect(await board(page).locator('.bt .sc').allTextContents()).not.toContain('3');
  });
});

test.describe('full screen', () => {
  test('starts on the dashboard, switches to the scoreboard and back, and exits', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#screen-view')).toBeHidden();
    await fullScreen(page).click();
    await expect(board(page)).toBeHidden();
    await expect(page.locator('#screen-view')).toBeVisible();
    await expect(page.locator('.about')).toBeHidden();
    await expect(fullScreen(page)).toHaveAccessibleName('Exit full screen');
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === document.documentElement)).toBe(true);
    await expectAccessible(page, 'full screen dashboard', '.top');
    await page.locator('#open-board').click();
    await board(page).getByRole('button', { name: 'Dashboard' }).click();
    await expect(board(page)).toBeHidden();
    await expect(page.locator('#open-board')).toBeFocused();
    await expect(page.locator('body')).toHaveClass(/\bscreen-on\b/);
    await fullScreen(page).click();
    await expect(page.locator('#screen-view')).toBeHidden();
    await expect(page.locator('.about')).toBeVisible();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  });

  test('leaving the browser\'s full screen leaves the mode too', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await page.evaluate(() => document.exitFullscreen());
    await expect(board(page)).toBeHidden();
    await expect(page.locator('body')).not.toHaveClass(/\bscreen-on\b/);
  });

  test('a tab with no games offers no scoreboard', async ({ page }) => {
    await page.goto('/');
    await fullScreen(page).click();
    await page.getByRole('tab', { name: 'Teams', exact: true }).click();
    await expect(page.locator('#screen-view')).toBeHidden();
    await expect(fullScreen(page)).toBeVisible();
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 780 } });
    test('the header stays on one row', async ({ page }) => {
      await page.goto('/');
      await fullScreen(page).click();
      const top = (sel) => page.locator(sel).evaluate((el) => el.getBoundingClientRect().top);
      expect(await top('#open-settings')).toBeLessThan(await top('.brand') + 20);
    });
  });
});

test.describe('full screen without the browser\'s help', () => {
  test('still works in the window where the browser has no full screen, and keeps the screen awake', async ({ page }) => {
    await page.addInitScript(() => {
      Element.prototype.requestFullscreen = undefined; // as on an iPhone
      window.wake = { asked: 0, released: 0 };
      Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => {
        window.wake.asked++;
        const lock = new EventTarget();
        lock.release = async () => { window.wake.released++; lock.dispatchEvent(new Event('release')); };
        return lock;
      } } });
    });
    await page.goto('/');
    await openBoard(page);
    await expect.poll(() => page.evaluate(() => window.wake.asked)).toBe(1);
    await page.keyboard.press('Escape');
    await expect(board(page)).toBeHidden();
    await expect(page.locator('body')).not.toHaveClass(/\bscreen-on\b/);
    expect(await page.evaluate(() => window.wake.released)).toBe(1);
  });
});
