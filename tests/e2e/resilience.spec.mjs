import { test, expect, ui } from './fixtures.mjs';
import { scoreboard, espnRespond } from '../fixtures/espn.mjs';

const API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;
/** Makes everything this browser saved an hour old, so a reload has to refresh it. (The fake
    clock starts again at the same time after a reload.) */
const ageSaved = (page) => page.evaluate(() => {
  for (const k of Object.keys(localStorage).filter((x) => x.startsWith('hp:c3:'))) {
    const hit = JSON.parse(localStorage.getItem(k));
    hit.t -= 3600e3;
    localStorage.setItem(k, JSON.stringify(hit));
  }
});
const espnRespondJson = (url) => { const { status, body } = espnRespond(url); return { status, json: body, headers: { 'access-control-allow-origin': '*' } }; };

test.describe('when ESPN refuses one of its hosts', () => {
  const NAMED = /^https:\/\/site\.api\.espn\.com\//;
  const WEB = /^https:\/\/site\.web\.api\.espn\.com\/apis\/(site\/)?v[23]\//; // the feeds both hosts serve

  test('site.api refused, as some VPN addresses are: it is never needed', async ({ page }) => {
    const asked = [];
    await page.route(NAMED, (r) => { asked.push(r.request().url()); return r.fulfill({ status: 403, body: 'Access Denied' }); });
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.game')).toHaveCount(4);
    await expect(u.widget('standings').locator('tbody tr')).toHaveCount(8);
    await expect(u.games).not.toHaveAttribute('data-stale', 'offline');
    expect(asked).toEqual([]);
  });

  test('site.web refused: the feeds come from site.api instead', async ({ page }) => {
    await page.route(WEB, (r) => r.abort('failed'));
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.game')).toHaveCount(4);
    await expect(u.widget('standings').locator('tbody tr')).toHaveCount(8);
    await expect(u.games.locator('.err')).toHaveCount(0);
  });
});

test.describe('when ESPN is down', () => {
  test('the page still loads and explains what went wrong', async ({ page }) => {
    await page.route(API, (r) => r.fulfill({ status: 503, body: 'down' }));
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.err')).toContainText("Couldn't load this right now (HTTP 503)");
    await expect(u.widget('standings').locator('.err')).toBeVisible();
    await expect(u.widget('myteams')).toContainText("Couldn't load games right now");
    await expect(u.widget('myteams')).not.toContainText('No upcoming games scheduled');
    await expect(u.widget('news')).toContainText('No news right now.');
    // Settings and the team picker still work offline.
    await u.openThemes();
    await u.themes.locator('.theme-opt[data-v="rink"]').click();
    await u.themes.getByRole('button', { name: 'Light', exact: true }).click();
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
    await ageSaved(page);
    await page.route(API, (r) => r.abort('internetdisconnected'));
    await page.reload();
    const u = ui(page);
    await expect(u.widget('standings').locator('tbody tr')).toHaveCount(8);
    await expect(u.widget('schedule')).toContainText('vs Pittsburgh Penguins');
    // Today's games were saved too. They stay on screen, labelled as saved data, so old
    // scores never pass for live.
    await expect(u.games.locator('.game')).toHaveCount(4);
    await expect(u.games).toHaveAttribute('data-stale', 'offline');
    await expect(u.games.locator('.card-h h2')).toHaveCSS('opacity', '1');
    expect(await u.games.locator('.card-h h2').evaluate((h) => getComputedStyle(h, '::after').content)).toMatch(/Saved data/);
  });

  test('reopening the page shows saved data at once, marked as updating', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.game')).toHaveCount(4);
    await expect(u.widget('standings').locator('tbody tr')).toHaveCount(8);
    await ageSaved(page);
    // Hold every ESPN answer until the saved data is checked.
    let release;
    const held = new Promise((r) => { release = r; });
    await page.route(API, async (r) => { await held; r.fulfill({ ...espnRespondJson(r.request().url()) }); });
    await page.reload();
    for (const id of ['myteams', 'games', 'standings', 'schedule', 'news']) {
      await expect(u.widget(id)).toHaveAttribute('data-stale', 'updating');
      await expect(u.widget(id).locator('.skeleton')).toHaveCount(0);
    }
    await expect(u.games.locator('.game')).toHaveCount(4);
    // The greeting doesn't claim a game is on from old data.
    await expect(page.locator('#greet-p')).toHaveText(/\S{3}/);
    await expect(page.locator('#greet-p')).not.toHaveText(/playing right now|\d+-[1-9]|\d:\d\d|\b(beat|fell to|lead|trail)\b/); // a general line, not about a game
    await expect(u.games.locator('[data-body]')).toHaveAttribute('aria-busy', 'true');
    await expect(u.widget('standings').locator('tbody tr')).toHaveCount(8);
    expect(await u.games.locator('.card-h h2').evaluate((h) => getComputedStyle(h, '::after').content)).toMatch(/Updating/);
    // Live pulses stop while the score may be old.
    expect(await u.games.locator('.chip.live').first().evaluate((c) => getComputedStyle(c, '::before').animationName)).toBe('none');
    release();
    for (const id of ['myteams', 'games', 'standings', 'schedule', 'news']) {
      await expect(u.widget(id)).not.toHaveAttribute('data-stale', /./);
    }
    await expect(u.games.locator('[data-body]')).not.toHaveAttribute('aria-busy', /./);
    await expect(page.locator('#greet-p')).toHaveText(/Blue Jackets.*2-1/);
  });

  test('a first visit shows loading placeholders until data arrives', async ({ page }) => {
    let release;
    const held = new Promise((r) => { release = r; });
    await page.route(API, async (r) => { await held; r.fulfill({ ...espnRespondJson(r.request().url()) }); });
    await page.goto('/');
    const u = ui(page);
    await expect(u.games.locator('.skeleton')).toHaveCount(3);
    await expect(u.games.locator('.sk-wrap')).toHaveText('Loading');
    await expect(u.games).not.toHaveAttribute('data-stale', /./);
    release();
    await expect(u.games.locator('.game')).toHaveCount(4);
    await expect(page.locator('#layout .skeleton')).toHaveCount(0);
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
    await g.locator('.day[data-v="20260115"]').click(); // Thursday, yesterday there
    await expect.poll(ids).toEqual(['9003', '9004']);
  });
});
