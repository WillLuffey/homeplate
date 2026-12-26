/* What shows when an update fails, which page loads first, and the phone's My Sports style switch. */
import { test, expect, ui } from './fixtures.mjs';

const API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;
/** Takes ESPN offline; call what it returns to bring it back. The route stays in place: removing it while it is
    handling a request makes Playwright answer that request twice ("Route is already handled"). */
const drop = async (page) => {
  let down = true;
  await page.route(API, (r) => (down ? r.abort('internetdisconnected') : r.fallback()));
  return () => { down = false; };
};

test('a game page says how old its copy is, shows no Live mark, and recovers on its own', async ({ page }) => {
  await page.goto('/#/game/nhl/9005');
  const game = page.locator('#detail');
  await expect(game.locator('.chip.live')).toHaveText('Live');
  await page.evaluate(() => { // make every saved answer half a day old
    for (const k of Object.keys(localStorage).filter((x) => x.startsWith('hp:c3:'))) {
      const hit = JSON.parse(localStorage.getItem(k));
      hit.t -= 12 * 3600e3;
      localStorage.setItem(k, JSON.stringify(hit));
    }
  });
  const restore = await drop(page);
  await page.reload();
  const note = game.locator('.stale-warn');
  await expect(note).toContainText(/Couldn't update\. Showing a copy saved 12h ago/);
  await expect(game.locator('.chip.live')).toHaveCount(0);
  restore();
  await page.clock.runFor(61000);
  await expect(note).toHaveCount(0);
  await expect(game.locator('.chip.live')).toHaveText('Live');
});

test('a stat table that recovers on its own leaves the keyboard on its filter', async ({ page }) => {
  await page.goto('/#/stats/nhl/scoring');
  const detail = page.locator('#detail');
  await expect(detail.locator('.dt-full')).toBeVisible();
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage).filter((x) => x.startsWith('hp:c3:'))) {
      const hit = JSON.parse(localStorage.getItem(k));
      hit.t -= 12 * 3600e3;
      localStorage.setItem(k, JSON.stringify(hit));
    }
  });
  const restore = await drop(page);
  await page.reload();
  await expect(detail.locator('.stale-warn')).toBeVisible();
  await detail.getByLabel('Position', { exact: true }).focus();
  restore();
  await page.clock.runFor(61000);
  await expect(detail.locator('.stale-warn')).toHaveCount(0);
  await expect(detail.getByLabel('Position', { exact: true })).toBeFocused();
});

test('a link to a game loads that page before the dashboard', async ({ page }) => {
  const asked = [];
  page.on('request', (r) => { if (API.test(r.url())) asked.push(r.url()); });
  await page.goto('/#/game/nhl/9005');
  await expect(page.locator('#detail h1')).toContainText('Columbus Blue Jackets');
  await expect.poll(() => asked.some((u) => u.includes('/standings'))).toBe(true); // the dashboard follows
  expect(asked[0]).toContain('/summary?event=9005');
  await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
  await expect(ui(page).widget('myteams').locator('.hero')).toHaveCount(1);
});

test.describe('on a phone with many teams', () => {
  test.use({ viewport: { width: 390, height: 844 }, savedSettings: { favorites: { nhl: { teams: ['29', '6', '13', '16'], players: [] } } } });

  test('My Sports switches to a compact list and back', async ({ page }) => {
    await page.goto('/');
    const mine = ui(page).widget('myteams');
    await mine.getByRole('button', { name: 'Compact list' }).click();
    await expect(mine.locator('.hero')).toHaveCount(0);
    await expect(mine.getByRole('button', { name: 'Compact list' })).toHaveAttribute('aria-pressed', 'true');
    await mine.getByRole('button', { name: 'Cards' }).click();
    await expect(mine.locator('.hero').first()).toBeVisible();
  });
});

test('scoreboard mode takes the Live mark off scores it could not update', async ({ page }) => {
  await page.goto('/');
  await expect(ui(page).games.locator('.chip.live').first()).toBeVisible();
  await drop(page);
  await page.clock.runFor(61000);
  await page.locator('#full-screen').click();
  await page.locator('#open-board').click();
  const board = page.locator('#board');
  await expect(board.locator('.board-warn')).toBeVisible();
  await expect(board.locator('.chip', { hasText: 'Last seen' }).first()).toBeVisible();
  await expect(board.locator('.is-live')).toHaveCount(0);
});

test.describe('the calendar', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['calendar']] }] } });
  test('keeps saying it is out of date until an update works', async ({ page }) => {
    await page.goto('/');
    const cal = ui(page).widget('calendar');
    await expect(cal).toBeVisible();
    await page.evaluate(() => {
      for (const k of Object.keys(localStorage).filter((x) => x.startsWith('hp:c3:'))) {
        const hit = JSON.parse(localStorage.getItem(k));
        hit.t -= 12 * 3600e3;
        localStorage.setItem(k, JSON.stringify(hit));
      }
    });
    await drop(page);
    await page.reload();
    await expect(cal.locator('.stale-warn')).toBeVisible();
    await page.clock.runFor(8000); // past the first retry
    await expect(cal.locator('.stale-warn')).toBeVisible();
  });
});
