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

  test('every tile is outlined all round, and only your team\'s adds a stripe', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await expect(board(page).locator('.bt')).toHaveCount(4);
    const tiles = await board(page).locator('.bt').evaluateAll((els) => els.map((el) => {
      const s = getComputedStyle(el);
      return { fav: el.classList.contains('fav'), left: `${s.borderLeftWidth} ${s.borderLeftColor}`, top: `${s.borderTopWidth} ${s.borderTopColor}` };
    }));
    for (const t of tiles.filter((x) => !x.fav)) expect(t.left).toBe(t.top);
    for (const t of tiles.filter((x) => x.fav)) {
      expect(t.left).toMatch(/^5px /);
      expect(t.left).not.toContain('rgba(0, 0, 0, 0)');
    }
    expect(tiles.filter((x) => x.fav)).toHaveLength(1);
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
    // The same "minimize" picture as the dashboard view's button.
    const path = (sel) => page.locator(sel).getAttribute('d');
    expect(await path('#board-close path')).toBe(await path('#full-screen .fs-out path'));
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
    await page.locator('#tabs').getByRole('link', { name: 'Teams', exact: true }).click();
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

test.describe('full screen: moving between its parts', () => {
  test('the Scoreboard stays open when pressed over a full screen widget', async ({ page }) => {
    await page.goto('/');
    await fullScreen(page).click();
    await ui(page).widget('standings').getByRole('button', { name: /full screen/i }).click();
    await expect(page.locator('#wfull')).toBeVisible();
    await page.locator('#open-board').click();
    await expect(page.locator('#wfull')).toBeHidden();
    await expect.poll(() => page.evaluate(() => !!(history.state && history.state.hpFull))).toBe(false); // the Back it made has landed
    await expect(board(page)).toBeVisible();
  });

  test('leaving full screen leaves focus on an open game page', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toHaveText(/Blue Jackets/);
    await fullScreen(page).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await page.locator('#dt-h').focus();
    await page.evaluate(() => document.exitFullscreen());
    await expect(page.locator('body')).not.toHaveClass(/\bscreen-on\b/);
    await expect(page.locator('#dt-h')).toBeFocused();
  });

  test('a redraw keeps keyboard focus on the same game, and the TV channel is not a link', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await expect(board(page).locator('.bt-tv').first()).toContainText('ESPN+');
    await expect(board(page).locator('.bt a')).toHaveCount(0); // a new tab would end the browser's full screen
    const chevron = board(page).locator('[data-g="nhl:9005"] .dt-chev');
    await chevron.focus();
    await chevron.evaluate((el) => { el.dataset.before = '1'; });
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(board(page).locator('.dt-chev[data-before]')).toHaveCount(0);
    await expect(chevron).toBeFocused();
  });

  test('closing a game opened from a tile returns focus to the Scoreboard button', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    await board(page).locator('[data-g="nhl:9005"] .dt-chev').press('Enter');
    await expect(page.locator('#dt-h')).toBeFocused();
    await expect(page.locator('#screen-dash')).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Escape');
    await expect(page.locator('#detail')).toBeHidden();
    await expect(page.locator('#open-board')).toBeFocused();
  });

  for (const from of ['header', 'scoreboard']) {
    test(`Dashboard in the ${from} leaves an open game page`, async ({ page }) => {
      await page.goto('/#/game/nhl/9005');
      await expect(page.locator('#dt-h')).toHaveText(/Blue Jackets/);
      await fullScreen(page).click();
      if (from === 'scoreboard') await page.locator('#open-board').click();
      await page.locator(from === 'header' ? '#screen-dash' : '#board-dash').click();
      await expect(page.locator('#detail')).toBeHidden();
      await expect(board(page)).toBeHidden();
      await expect(page.locator('#screen-dash')).toHaveAttribute('aria-pressed', 'true');
    });
  }

  test('opening the Scoreboard ends Rearrange, so its games still open', async ({ page }) => {
    await page.goto('/');
    await fullScreen(page).click();
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.locator('#open-board').click();
    await expect(page.locator('body')).not.toHaveClass(/\bediting\b/);
    await board(page).locator('[data-g="nhl:9005"]').click();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('the sports menu lines up with the wider header', async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 800 });
    await page.goto('/');
    await fullScreen(page).click();
    await page.locator('#tabs-all').click();
    const left = (sel) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().left);
    expect(Math.abs((await left('#tabs-menu .tab')) - (await left('.brand')))).toBeLessThan(2);
  });

  test('opening the game whose page is already underneath still closes the Scoreboard', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toHaveText(/Blue Jackets/);
    await openBoard(page);
    await page.evaluate(() => window.HP.ui.openGame('nhl', '9005')); // what a game alert's Open button does
    await expect(board(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });
});

test.describe('full screen Reveal', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('keeps keyboard focus on the game', async ({ page }) => {
    await page.goto('/');
    await openBoard(page);
    const tile = board(page).locator('[data-g="nhl:9005"]');
    await tile.getByRole('button', { name: 'Reveal' }).press('Enter');
    await expect(tile.locator('.dt-chev')).toBeFocused();
  });
});

test('leaving full screen with a game open from the Scoreboard still leaves focus somewhere on close', async ({ page }) => {
  await page.goto('/');
  await openBoard(page);
  await board(page).locator('[data-g="nhl:9005"] .dt-chev').press('Enter');
  await expect(page.locator('#dt-h')).toBeFocused();
  await page.evaluate(() => document.exitFullscreen());
  await expect(page.locator('body')).not.toHaveClass(/\bscreen-on\b/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#detail')).toBeHidden();
  await expect(fullScreen(page)).toBeFocused();
});

test.describe('full screen on the smallest phones', () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test('the header keeps its two rows', async ({ page }) => {
    await page.goto('/');
    const height = () => page.locator('.top').evaluate((el) => el.getBoundingClientRect().height);
    const before = await height();
    await fullScreen(page).click();
    await expect(page.locator('#screen-view')).toBeVisible();
    expect(await height()).toBeLessThanOrEqual(before + 2);
    await page.addStyleTag({ content: '.screen-view button { letter-spacing: .2em; }' }); // a much wider font than this machine's
    expect(await height()).toBeLessThanOrEqual(before + 2);
  });
});

test('a sport that fails to load is not read as your teams being off', async ({ page }) => {
  await page.route(/hockey\/nhl\/scoreboard/, (route) => route.fulfill({ status: 500, body: '', headers: { 'access-control-allow-origin': '*' } }));
  await page.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('hp:settings:v1'));
    s.favorites.nfl = { teams: ['23'], players: [] };
    localStorage.setItem('hp:settings:v1', JSON.stringify(s));
  });
  await page.goto('/');
  await openBoard(page);
  await board(page).getByRole('button', { name: 'Favorites' }).click();
  await expect(board(page).locator('.board-warn')).toContainText('NHL');
  await expect(board(page).locator('.empty')).toHaveText('No games for your teams in the sports that loaded.');
});
