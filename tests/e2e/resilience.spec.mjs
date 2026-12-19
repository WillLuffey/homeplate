import { test, expect, ui } from './fixtures.mjs';
import { scoreboard, espnRespond } from '../fixtures/espn.mjs';

const API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;

test.describe('when ESPN is down', () => {
  test('the page still loads and explains what went wrong', async ({ page }) => {
    await page.route(API, (r) => r.fulfill({ status: 503, body: 'down' }));
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.err')).toContainText("Couldn't load this right now (HTTP 503)");
    await expect(u.widget('standings').locator('.err')).toBeVisible();
    await expect(u.widget('myteams')).toContainText('No upcoming games scheduled');
    await expect(u.widget('news')).toContainText('No news right now.');
    // Settings and the team picker still work offline.
    await u.openSettings();
    await u.drawer.locator('.theme-opt[data-v="ice"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'ice');
  });

  test('games already on screen stay when the connection drops', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.game')).toHaveCount(4);
    await page.clock.fastForward('30:00'); // every cached feed is now stale
    await page.route(API, (r) => r.abort('internetdisconnected'));
    await u.games.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(u.games.locator('.game')).toHaveCount(4);
    await expect(u.games.locator('.err')).toHaveCount(0);
  });

  test('after a reload offline, saved standings and schedules still show', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('standings').locator('tbody tr')).toHaveCount(8);
    await page.clock.fastForward('30:00');
    await page.route(API, (r) => r.abort('internetdisconnected'));
    await page.reload();
    const u = ui(page);
    await expect(u.widget('standings').locator('tbody tr')).toHaveCount(8);
    await expect(u.widget('schedule')).toContainText('vs Pittsburgh Penguins');
    // Scoreboards are kept in memory only (college slates are too big to save),
    // so the games list explains the problem instead.
    await expect(u.games.locator('.err')).toBeVisible();
  });

});

test('live scores refresh on their own', async ({ page }) => {
  let goals = 2;
  await page.route(/scoreboard\?dates=20260115/, (r) => {
    const body = scoreboard('20260115');
    const live = body.events.find((e) => e.id === '9005');
    live.competitions[0].competitors.find((c) => c.homeAway === 'home').score = String(goals);
    r.fulfill({ json: body });
  });
  await page.goto('/');
  const hero = ui(page).widget('myteams').locator('.hero-score');
  await expect(hero).toHaveText('1 – 2');
  goals = 3;
  await page.clock.runFor(31_000);
  await expect(hero).toHaveText('1 – 3');
  await expect(ui(page).gameRow('9005').locator('.sc').nth(1)).toHaveText('3');
});

test('auto-refresh can be turned off', async ({ page }) => {
  let goals = 2;
  await page.route(/scoreboard\?dates=20260115/, (r) => {
    const body = scoreboard('20260115');
    body.events.find((e) => e.id === '9005').competitions[0].competitors.find((c) => c.homeAway === 'home').score = String(goals);
    r.fulfill({ json: body });
  });
  await page.goto('/');
  const u = ui(page);
  await u.openSettings();
  await u.drawer.locator('input[data-set="autoRefresh"]').uncheck();
  await page.keyboard.press('Escape');
  await expect(u.widget('myteams').locator('.hero-score')).toHaveText('1 – 2');
  goals = 3;
  await page.clock.runFor(95_000);
  await expect(u.widget('myteams').locator('.hero-score')).toHaveText('1 – 2');
});

test('text from the feed is shown as text, never as HTML', async ({ page }) => {
  const evil = '<img src=x onerror="window.__pwned=1">';
  await page.route(API, (r) => {
    const { status, body } = espnRespond(r.request().url());
    for (const ev of body.events || []) {
      ev.competitions[0].status.type.shortDetail = evil;
      ev.competitions[0].venue.fullName = evil;
    }
    for (const a of body.articles || []) a.headline = evil;
    r.fulfill({ status, json: body });
  });
  await page.goto('/');
  await expect(ui(page).gameRow('9005')).toContainText(evil);
  await expect(ui(page).widget('myteams').locator('.hero')).toContainText(evil);
  await expect(ui(page).widget('news')).toContainText(evil);
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
  await expect(page.locator('main img[src="x"]')).toHaveCount(0);
});

test.describe('outside US Eastern time', () => {
  test.use({ timezoneId: 'Europe/London' });

  test('games land on the local calendar day', async ({ page }) => {
    // It's 1:30 AM Friday in London; the 7 PM, 7:30 PM and 9 PM Eastern games
    // from Thursday night all start "today" for this fan.
    await page.goto('/');
    const g = ui(page).games;
    await expect(g).toContainText('Today');
    const ids = async () => (await ui(page).gameIds()).sort();
    await expect.poll(ids).toEqual(['9005', '9006', '9007']);
    await expect(ui(page).gameRow('9007')).toContainText('2:00 AM');
    await g.getByRole('button', { name: 'Previous day' }).click();
    await expect.poll(ids).toEqual(['9003', '9004']);
  });
});
