/* The page keeps itself current: the timers and events that ask for scores again, and the settings that stop them.
   Each test changes what the fake feed says (or counts what it is asked) and lets the clock run. */
import { test, expect, ui } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

const SCOREBOARD = /^https:\/\/site(\.web)?\.api\.espn\.com\/.*\/scoreboard\?/;
const CORS = { 'access-control-allow-origin': '*' };

/** The fake feed, with the Blue Jackets' goals in their live game set by `feed.goals`. */
async function liveFeed(page) {
  const feed = { goals: 2, asked: 0 };
  await page.route(SCOREBOARD, (route) => {
    feed.asked++;
    const { status, body } = espnRespond(route.request().url());
    for (const ev of body.events || []) {
      if (ev.id === '9005') ev.competitions[0].competitors.find((c) => c.homeAway === 'home').score = String(feed.goals);
    }
    return route.fulfill({ status, json: body, headers: CORS });
  });
  return feed;
}
/** Lets a test put the page in the background and bring it back. */
const controlHidden = (page) => page.addInitScript(() => {
  window.__hidden = false;
  Object.defineProperty(document, 'hidden', { get: () => window.__hidden });
});

// Auto-refresh is off, so only the event under test can bring the new score in.
test.describe('coming back to the page', () => {
  test.use({ savedSettings: { autoRefresh: false } });

  test('a tab brought back to the front asks for scores again', async ({ page }) => {
    await controlHidden(page);
    const feed = await liveFeed(page);
    await page.goto('/');
    const score = ui(page).widget('myteams').locator('.hero-score');
    await expect(score).toHaveText('1 – 2');
    feed.goals = 3;
    await page.evaluate(() => { window.__hidden = true; document.dispatchEvent(new Event('visibilitychange')); });
    await page.clock.runFor(61000);
    await expect(score).toHaveText('1 – 2');
    await page.evaluate(() => { window.__hidden = false; document.dispatchEvent(new Event('visibilitychange')); });
    await expect(score).toHaveText('1 – 3');
  });

  test('after a while away, the new score does not wait for slow standings and schedules', async ({ page }) => {
    await controlHidden(page);
    const feed = await liveFeed(page);
    await page.goto('/');
    const score = ui(page).widget('myteams').locator('.hero-score');
    await expect(score).toHaveText('1 – 2');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => { window.__hidden = true; document.dispatchEvent(new Event('visibilitychange')); });
    await page.clock.runFor(2 * 3600e3);
    feed.goals = 3;
    await page.route(/\/(standings|schedule)(\?|$)/, () => {}); // never answered
    await page.evaluate(() => { window.__hidden = false; document.dispatchEvent(new Event('visibilitychange')); });
    await expect(score).toHaveText('1 – 3');
  });

  test('with auto-refresh off, a window that gets focus asks for nothing', async ({ page }) => {
    const feed = await liveFeed(page);
    await page.goto('/');
    const score = ui(page).widget('myteams').locator('.hero-score');
    await expect(score).toHaveText('1 – 2');
    await page.waitForLoadState('networkidle');
    await page.clock.runFor(61000);
    const before = feed.asked;
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.waitForTimeout(500);
    expect(feed.asked).toBe(before);
  });

  test('getting the connection back asks for scores again', async ({ page }) => {
    const feed = await liveFeed(page);
    await page.goto('/');
    const score = ui(page).widget('myteams').locator('.hero-score');
    await expect(score).toHaveText('1 – 2');
    feed.goals = 3;
    await page.clock.runFor(61000);
    await expect(score).toHaveText('1 – 2');
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect(score).toHaveText('1 – 3');
  });

  test('with auto-refresh off, time passing asks for nothing', async ({ page }) => {
    const feed = await liveFeed(page);
    await page.goto('/');
    await expect(ui(page).games.locator('.game')).toHaveCount(4);
    await page.waitForLoadState('networkidle');
    const before = feed.asked;
    await page.clock.runFor(11 * 60000); // past both the live timer and the quiet one
    await page.waitForLoadState('networkidle');
    expect(feed.asked).toBe(before);
  });
});

test.describe('widgets that draw at once, right after coming back', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['links']] }] } });

  test('quick links can still be edited right after coming back', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const links = ui(page).widget('links');
    await links.locator('#link-url').fill('example.com');
    await links.locator('[data-act="link-add"]').click();
    await page.clock.runFor(70000);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await links.locator('[data-act="links-edit"]').click();
    await expect(links.locator('[data-act="link-remove"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});

test.describe('a page that was never hidden', () => {
  test.use({ savedSettings: { celebrate: false } });

  for (const [what, back] of [
    ['its window getting focus again', () => window.dispatchEvent(new Event('focus'))],
    ['coming back from the back button cache', () => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))],
  ]) {
    test(`asks for scores on ${what}`, async ({ page }) => {
      const feed = await liveFeed(page);
      await page.goto('/');
      const score = ui(page).widget('myteams').locator('.hero-score');
      await expect(score).toHaveText('1 – 2');
      await page.waitForLoadState('networkidle');
      feed.goals = 3;
      await page.clock.setSystemTime(new Date(await page.evaluate(() => Date.now()) + 70000)); // time passes with no timer running
      await page.evaluate(back);
      await expect(score).toHaveText('1 – 3');
    });
  }

  test('asks for scores when the computer wakes from sleep', async ({ page }) => {
    const feed = await liveFeed(page);
    await page.goto('/');
    const score = ui(page).widget('myteams').locator('.hero-score');
    await expect(score).toHaveText('1 – 2');
    await page.waitForLoadState('networkidle');
    feed.goals = 3;
    // Asleep, the clock moves on while the timers stand still.
    await page.clock.setSystemTime(new Date(await page.evaluate(() => Date.now()) + 3 * 3600e3));
    await page.clock.runFor(2000);
    await expect(score).toHaveText('1 – 3');
  });
});

test.describe('the scoreboard on its own', () => {
  // Nothing else reads scores (no score widgets underneath, no celebrations), so only the scoreboard's own timer can.
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['clock']] }], celebrate: false } });

  test('keeps its scores current', async ({ page }) => {
    const feed = await liveFeed(page);
    await page.goto('/');
    await page.locator('#full-screen').click();
    await page.locator('#open-board').click();
    const scores = page.locator('#board [data-g="nhl:9005"] .sc');
    await expect(scores).toHaveText(['1', '2']);
    feed.goals = 3;
    await page.clock.runFor(31000);
    await expect(scores).toHaveText(['1', '3']);
  });
});

test.describe('alerts in a background tab', () => {
  test.use({ savedSettings: { alertLead: true } });

  test('are still being looked for minutes later', async ({ page }) => {
    await controlHidden(page);
    let away = 1;
    await page.route(SCOREBOARD, (route) => {
      const { status, body } = espnRespond(route.request().url());
      for (const ev of body.events || []) {
        if (ev.id === '9005') ev.competitions[0].competitors.find((c) => c.homeAway === 'away').score = String(away);
      }
      return route.fulfill({ status, json: body, headers: CORS });
    });
    await page.goto('/');
    await expect(ui(page).games.locator('.game')).toHaveCount(4);
    await page.evaluate(() => { window.__hidden = true; });
    await page.clock.runFor(95000);
    away = 3;
    await page.clock.runFor(31000);
    await expect(page).toHaveTitle(/🔔 Lead change/);
  });
});

test.describe('motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('with reduced motion, switching tabs does not fade the page in', async ({ page }) => {
    await page.addInitScript(() => {
      window.__animated = 0;
      const real = Element.prototype.animate;
      Element.prototype.animate = function (...args) { window.__animated++; return real.apply(this, args); };
    });
    await page.goto('/');
    await ui(page).tab('NHL').click();
    await expect(ui(page).tab('NHL')).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => window.__animated)).toBe(0);
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a followed team’s card still leads to its game and team', async ({ page }) => {
    await page.goto('/');
    const hero = ui(page).widget('myteams').locator('.hero').first();
    await expect(hero.getByRole('button', { name: 'Game details' })).toBeAttached(); // for the keyboard: the card itself is pressed
    await expect(hero.locator('.lbl').getByRole('button', { name: /team page/ })).toBeVisible();
  });
});

test.describe('feed text on screens with their own drawing', () => {
  const evil = '<img src=x onerror="window.__pwned=1">';
  const hostile = (page, state) => page.route(SCOREBOARD, (route) => {
    const { status, body } = espnRespond(route.request().url());
    for (const ev of body.events || []) Object.assign(ev.competitions[0].status.type, { shortDetail: evil }, state);
    return route.fulfill({ status, json: body, headers: CORS });
  });

  test.describe('the countdown', () => {
    test.use({ savedSettings: { layout: [{ cols: '1', items: [['countdown']] }] } });
    test('shows a live game’s status as text', async ({ page }) => {
      await hostile(page);
      await page.route(/\/schedule(\?|$)/, (route) => {
        const { status, body } = espnRespond(route.request().url());
        for (const ev of body.events || []) ev.competitions[0].status.type.shortDetail = evil;
        return route.fulfill({ status, json: body, headers: CORS });
      });
      await page.goto('/');
      const card = ui(page).widget('countdown').locator('.cd-live');
      await expect(card).toContainText(evil);
      await expect(card.locator('img')).toHaveCount(0);
    });
  });

  // A live game and a postponed one take their status from the feed by different routes.
  for (const [name, state] of [['live', {}], ['postponed', { name: 'STATUS_POSTPONED' }]]) {
    test(`the scoreboard shows a ${name} game’s status as text`, async ({ page }) => {
      await hostile(page, state);
      await page.goto('/');
      await page.locator('#full-screen').click();
      await page.locator('#open-board').click();
      const status = page.locator('#board [data-g="nhl:9005"] .bt-st');
      await expect(status).toContainText(evil);
      await expect(status.locator('img')).toHaveCount(0);
    });
  }

  test('a detail page that fails shows the error as text', async ({ page }) => {
    // The browser quotes the start of a bad answer in its error message.
    await page.route(/\/summary\?/, (route) => route.fulfill({ status: 200, body: '<img src=x>', contentType: 'application/json', headers: CORS }));
    await page.goto('/#/game/nhl/9005');
    const error = page.locator('#detail .err');
    await expect(error).toContainText('<img');
    await expect(error.locator('img')).toHaveCount(0);
  });
});
