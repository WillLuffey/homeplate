import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { espnRespond, NOW } from '../fixtures/espn.mjs';

const at = (minutesAgo) => new Date(new Date(NOW).getTime() - minutesAgo * 60000).toISOString();
/* The fake live game (Penguins 1, Blue Jackets 2, 8:12 left in the 2nd) with times on its plays. Hockey's plays count up:
   the period began 14 minutes ago, and the Blue Jackets went ahead a minute ago, 11:48 in. */
const goal = (id, side, period, clock, away, home, minutesAgo) => ({ id, type: { text: 'Goal' }, scoringPlay: true, team: { id: side }, period: { number: period, displayValue: `${period}${period === 1 ? 'st' : 'nd'} Period` }, clock: { displayValue: clock }, text: `Goal ${id}`, awayScore: away, homeScore: home, wallclock: at(minutesAgo) });
const PLAYS = [
  goal('1', '16', 1, '5:00', 1, 0, 50),
  goal('2', '29', 1, '15:00', 1, 1, 35),
  { id: '3', type: { text: 'Period Start' }, period: { number: 2, displayValue: '2nd Period' }, clock: { displayValue: '0:00' }, text: 'Start of the 2nd', awayScore: 1, homeScore: 1, wallclock: at(14) },
  goal('4', '29', 2, '11:48', 1, 2, 1),
];
const timed = (page) => page.route(/\/summary\?event=9005/, (route) => {
  const { status, body } = espnRespond(route.request().url());
  body.plays = PLAYS;
  return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
});

async function sync(page, minutes, seconds) {
  const game = page.locator('#detail');
  await game.getByRole('button', { name: 'Sync to your stream' }).click();
  await game.getByRole('combobox', { name: 'Period' }).selectOption('2');
  await game.getByLabel('Minutes').fill(String(minutes));
  await game.getByLabel('Seconds').fill(String(seconds));
  await game.getByRole('button', { name: 'Sync', exact: true }).click();
  return game;
}
const scores = (game) => game.locator('.dt-score');

test.describe('syncing a live game to a stream', () => {
  test.use({ savedSettings: { leagues: ['nhl'] } });
  test.beforeEach(async ({ page }) => {
    await timed(page);
    await page.goto('/#/game/nhl/9005');
    await expect(scores(page.locator('#detail'))).toHaveText(['1', '2']);
  });

  test('shows the game as the stream has it, on its page and the dashboard, until turned off', async ({ page }) => {
    // 10:00 left on the stream is 10:00 in, which was four minutes ago: before the last goal.
    const game = await sync(page, 10, 0);
    await expect(game.locator('.dt-synced')).toContainText(/4 min [0-2] s behind live/);
    await expect(scores(game)).toHaveText(['1', '1']);
    await expect(game.getByText('Goal 4')).toHaveCount(0);
    await expect(game.getByRole('region', { name: 'Game summary' })).toContainText('2nd');
    await expectAccessible(page, 'a synced game page', '#detail');
    await game.getByRole('button', { name: 'Sync to your stream' }).click();
    await expectAccessible(page, 'the stream sync form', '#detail');
    await game.getByRole('button', { name: 'Cancel' }).click();

    await game.getByRole('button', { name: 'Close' }).click();
    const card = ui(page).widget('myteams').locator('.hero', { hasText: 'Columbus Blue Jackets' });
    await expect(card.locator('.hero-score')).toContainText('1');
    await expect(card.locator('.hero-score')).not.toContainText('2');

    await page.goto('/#/game/nhl/9005');
    await game.getByRole('button', { name: 'Back to live' }).click();
    await expect(scores(game)).toHaveText(['1', '2']);
    await expect(game.locator('.dt-synced')).toHaveCount(0);
  });

  test('catches up as the stream does, and is remembered over a reload', async ({ page }) => {
    const game = await sync(page, 10, 0);
    await expect(game.locator('.dt-synced')).toBeVisible();
    await page.reload();
    await expect(scores(game)).toHaveText(['1', '1']);
    await page.clock.runFor(4 * 60000);
    await expect(scores(game)).toHaveText(['1', '2']);
    await expect(game.getByRole('region', { name: 'Play by play' }).getByText('Goal 4')).toBeVisible();
  });

  test('counts the clock on from the time entered', async ({ page }) => {
    const game = await sync(page, 10, 0);
    const clock = game.locator('[data-sclock]');
    await expect(clock).toHaveText(/^(10:00|9:5\d) - 2nd$/);
    await page.clock.runFor(60000);
    await expect(clock).toHaveText(/^(9:0\d|8:5\d) - 2nd$/);
  });

  test('stands the clock where the scoreboard has it, before the plays say it stopped', async ({ page }) => {
    await page.route(/\/nhl\/scoreboard\?/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      const live = body.events.find((e) => e.id === '9005');
      if (live) live.competitions[0].status.displayClock = '9:30';
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    // The scoreboard saved on the first load is dropped: its clock (8:12) is not this one's.
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes(':sb:')).forEach((k) => localStorage.removeItem(k)));
    await page.reload();
    const game = await sync(page, 10, 0);
    const clock = game.locator('[data-sclock]');
    await page.clock.runFor(60000);
    await expect(clock).toHaveText('9:30 - 2nd');
  });

  test('asks for the plays every few seconds while synced, so a whistle is seen in time', async ({ page }) => {
    const game = await sync(page, 10, 0);
    await expect(game.locator('.dt-synced')).toBeVisible();
    let asked = 0;
    page.on('request', (r) => { if (/summary\?event=9005/.test(r.url())) asked++; });
    for (let i = 0; i < 6; i++) await page.clock.runFor(5000);
    await expect.poll(() => asked).toBeGreaterThanOrEqual(4);
  });

  test('keeps the form as typed while the page would refresh, and can be cancelled', async ({ page }) => {
    const game = page.locator('#detail');
    const button = game.getByRole('button', { name: 'Sync to your stream' });
    await button.click();
    await expect(game.getByLabel('Minutes')).toHaveValue('8');
    await game.getByLabel('Minutes').fill('15');
    await page.clock.runFor(65000);
    await expect(game.getByLabel('Minutes')).toHaveValue('15');
    await game.getByRole('button', { name: 'Cancel' }).click();
    await expect(game.locator('.dt-sync')).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('does not sync from a saved copy when the plays cannot be fetched', async ({ page }) => {
    await page.route(/\/summary\?event=9005/, (route) => route.abort());
    const game = await sync(page, 10, 0);
    await expect(ui(page).toast).toContainText("Couldn't get the plays");
    await expect(game.locator('.dt-synced')).toHaveCount(0);
  });

  test('offers the same periods whatever the feed has reached', async ({ page }) => {
    const game = page.locator('#detail');
    await game.getByRole('button', { name: 'Sync to your stream' }).click();
    await expect(game.getByRole('combobox', { name: 'Period' }).locator('option')).toHaveCount(10);
  });

  test('says so when the stream is level with live', async ({ page }) => {
    const game = await sync(page, 0, 0);
    await expect(ui(page).toast).toContainText('level with live');
    await expect(game.locator('.dt-synced')).toHaveCount(0);
  });
});

test('a finished game offers no sync', async ({ page }) => {
  await page.goto('/#/game/nhl/9003');
  await expect(page.locator('#dt-h')).toContainText('Rangers');
  await expect(page.locator('#detail').getByRole('button', { name: 'Sync to your stream' })).toHaveCount(0);
});

/* Other sports ask for their own moment: baseball by inning, soccer by the match clock. */
const recent = (minutesAgo) => new Date(new Date(NOW).getTime() - minutesAgo * 60000).toISOString();
const feed = (page, id, change) => page.route(new RegExp(`/summary\\?event=${id}`), (route) => {
  const url = route.request().url();
  const { status, body } = espnRespond(url);
  change(body);
  return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
});

test.describe('syncing other sports', () => {
  test('baseball asks for the inning, half and outs, up to half an hour after the end', async ({ page }) => {
    await feed(page, '9301', (body) => {
      body.plays = [[90, 1, 'Top', 0, 0, 0], [60, 5, 'Bottom', 1, 1, 2], [5, 9, 'Top', 2, 3, 5]].map(([ago, n, type, outs, away, home], i) => ({ id: `b${i}`, wallclock: recent(ago), period: { number: n, type }, outs, awayScore: away, homeScore: home, text: `Pitch ${i}` }));
    });
    await page.goto('/#/game/mlb/9301');
    const game = page.locator('#detail');
    await game.getByRole('button', { name: 'Sync to your stream' }).click();
    await game.getByRole('combobox', { name: 'Inning' }).selectOption('5');
    await game.getByRole('combobox', { name: 'Half' }).selectOption('bottom');
    await game.getByRole('combobox', { name: 'Outs' }).selectOption('1');
    await game.getByRole('button', { name: 'Sync', exact: true }).click();
    await expect(game.locator('.dt-synced')).toContainText(/1 h 0 min behind live/);
    await expect(game.locator('.dt-score')).toHaveText(['1', '2']);
    await expect(game.getByRole('button', { name: 'Load spray chart' })).toHaveCount(0);
  });

  test('soccer asks for the half and the match clock', async ({ page }) => {
    await feed(page, '9301', (body) => {
      body.plays = [];
      body.keyEvents = [[20, 1, 0], [10, 1, 600], [2, 1, 1080]].map(([ago, n, value], i) => ({ id: `k${i}`, wallclock: recent(ago), period: { number: n }, clock: { value, displayValue: `${value / 60}'` }, type: { text: 'Kickoff' } }));
    });
    await page.goto('/#/game/eredivisie/9301');
    const game = page.locator('#detail');
    await game.getByRole('button', { name: 'Sync to your stream' }).click();
    await expect(game.getByRole('combobox', { name: 'Period' }).locator('option')).toHaveCount(4);
    await game.getByRole('combobox', { name: 'Period' }).selectOption('1');
    await game.getByLabel('Minutes').fill('10');
    await game.getByLabel('Seconds').fill('30');
    await game.getByRole('button', { name: 'Sync', exact: true }).click();
    await expect(game.locator('.dt-synced')).toContainText(/9 min 3\d s behind live/);
  });
});

test.describe('a synced game on the dashboard', () => {
  test.use({ savedSettings: { leagues: ['nhl'] } });

  test('opens with no goal the stream has not reached, and Reset forgets the sync', async ({ page }) => {
    await timed(page);
    await page.goto('/#/game/nhl/9005');
    const game = await sync(page, 10, 0);
    await expect(game.locator('.dt-synced')).toBeVisible();
    await game.getByRole('button', { name: 'Close' }).click();
    await page.locator('[data-act="game-toggle"][data-id="nhl:9005"]').click();
    const detail = page.locator('[data-detail="nhl:9005"]');
    await expect(detail).toContainText('Full game page');
    await expect(detail.getByText('Goal 4')).toHaveCount(0);
    await page.getByRole('button', { name: 'Customize HomePlate' }).click();
    await page.locator('[data-act="reset"]').click();
    await page.locator('[data-act="reset-yes"]').click();
    await expect(page.locator('.toast')).toContainText('reset');
    expect(await page.evaluate(() => localStorage.getItem('hp:sync'))).toBeNull();
  });
});
