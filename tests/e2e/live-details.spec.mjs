import { test, expect, expectAccessible } from './fixtures.mjs';
import { espnRespond, espnEvent, summary, GAMES } from '../fixtures/espn.mjs';

const card = (page) => page.locator('#detail .dt-hero');
const json = (body) => ({ status: 200, json: body, headers: { 'access-control-allow-origin': '*' } });

/** The fake NHL game in progress, served as a football or baseball game whose scoreboard says how play stands. */
async function liveGame(page, path, situation) {
  const g = GAMES.find((x) => x.id === '9005');
  await page.route(new RegExp(`${path}/(scoreboard|summary)\\b`), (route) => {
    const url = route.request().url();
    if (url.includes('/summary')) return route.fulfill(json(summary('9005')));
    const ev = espnEvent(g);
    ev.competitions[0].situation = situation;
    return route.fulfill(json({ events: url.includes('dates=20260115') ? [ev] : [] }));
  });
}

test.describe('live details on the game card', () => {
  test('football shows the ball, down and distance, and timeouts left', async ({ page }) => {
    await liveGame(page, 'football/nfl', { possession: '29', downDistanceText: '3rd & 4 at CBJ 38', isRedZone: true, homeTimeouts: 2, awayTimeouts: 1 });
    await page.goto('/#/game/nfl/9005');
    await expect(card(page)).toContainText('3rd & 4 at CBJ 38');
    await expect(card(page)).toContainText('Red zone');
    await expect(card(page).getByRole('img', { name: 'Has the ball' })).toHaveCount(1);
    await expect(card(page).getByRole('img', { name: /2 timeouts left/ })).toHaveCount(1);
    await expect(card(page).getByRole('img', { name: /1 timeout left/ })).toHaveCount(1);
    await expectAccessible(page, 'a live football card', '#detail');
  });

  test('baseball shows the runners, count and outs', async ({ page }) => {
    await liveGame(page, 'baseball/mlb', { balls: 2, strikes: 1, outs: 1, onFirst: true, onSecond: false, onThird: true });
    await page.goto('/#/game/mlb/9005');
    await expect(card(page).getByRole('img', { name: 'Runners on 1st, 3rd' })).toBeVisible();
    await expect(card(page)).toContainText('2-1 count · 1 out');
    await expectAccessible(page, 'a live baseball card', '#detail');
  });

  test('hockey shows the power play and how long is left, and the last score', async ({ page }) => {
    await page.route(/hockey\/nhl\/summary\?event=9005/, (route) => {
      const { body } = espnRespond(route.request().url());
      // 08:12 left in the 2nd, and a two-minute minor called with 9:12 left (10:48 played).
      body.plays = [...(body.plays || []).filter((p) => p.period.number < 2), { id: 'pen', period: { number: 2 }, clock: { displayValue: '10:48' }, team: { id: '16' }, type: { text: 'Tripping', penaltyMinutes: 2 }, text: 'Tripping' }];
      return route.fulfill(json(body));
    });
    await page.goto('/#/game/nhl/9005');
    await expect(card(page)).toContainText('CBJ power play · 1:00');
    await expect(card(page).locator('.dt-last')).toContainText('Last score');
    await expectAccessible(page, 'a live hockey card', '#detail');
  });

  test('a finished game shows none of it', async ({ page }) => {
    await page.goto('/#/game/nhl/9001');
    await expect(card(page)).toBeVisible();
    await expect(card(page).locator('.dt-last, .dt-wpnow, .dt-badge, .dt-bases')).toHaveCount(0);
  });

  test('a live basketball game shows where the win probability stands', async ({ page }) => {
    await page.route(/basketball\/nba\/summary\?event=9101/, (route) => {
      const { body } = espnRespond(route.request().url());
      body.winprobability = Array.from({ length: 10 }, (_, i) => ({ playId: String(i), homeWinPercentage: i === 9 ? 0.82 : 0.5 }));
      return route.fulfill(json(body));
    });
    await page.goto('/#/game/nba/9101');
    await expect(card(page).getByRole('img', { name: 'Win probability: BOS 18%, NY 82%' })).toBeVisible();
    await expect(card(page).locator('.dt-wplabel')).toHaveText('Win probability');
  });
});
