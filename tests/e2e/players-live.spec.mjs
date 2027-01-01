/* My players during the day: what each player's team is doing, and their own numbers once the game is on.
   The fake day has the Blue Jackets playing Pittsburgh (live), the Rangers at Edmonton (still to come),
   Toronto's shootout win (final), the Celtics at the Knicks (live) and Ajax at PSV (final). */
import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

const CORS = { 'access-control-allow-origin': '*' };
const LAYOUT = [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], ['players']] }];
const player = (id, name, teamId, pos = 'C') => ({ id, name, teamId, pos, jersey: '1', headshot: '' });
const card = (page, name) => ui(page).widget('players').locator('.player', { hasText: name });
const following = (favorites, extra) => ({ savedSettings: { layout: LAYOUT, favorites, ...extra } });

test.describe('hockey', () => {
  // The fake box score lists players "<team>01" and "<team>02" with 1 goal, 2 assists and 3 shots.
  test.use(following({ nhl: { teams: ['29'], players: [player('2901', 'Live Skater', '29'), player('2999', 'Quiet Skater', '29'), player('601', 'Later Skater', '6'), player('2101', 'Done Skater', '21'), player('1201', 'Idle Skater', '12')] } }));

  test('shows the live game and stats, the next start and the final', async ({ page }) => {
    await page.goto('/');
    const live = card(page, 'Live Skater').locator('.p-today');
    await expect(live).toContainText('Live');
    await expect(live).toContainText('2–1 vs PIT · 08:12 - 2nd');
    await expect(live.locator('.p-nums')).toHaveText('G 1 · A 2 · SOG 3');
    await expect(card(page, 'Quiet Skater').locator('.p-nums')).toHaveText('No stats yet');
    await expect(card(page, 'Later Skater').locator('.p-today')).toHaveText('Tonight vs NYR · 9:00 PM');
    await expect(card(page, 'Done Skater').locator('.p-today')).toContainText('Final/SO · W 3–2 vs BOS');
    await expect(card(page, 'Done Skater').locator('.p-nums')).toHaveText('G 1 · A 2 · SOG 3');
    await expect(card(page, 'Done Skater')).toContainText('Last game:');
    await expect(card(page, 'Idle Skater').locator('.p-today')).toHaveCount(0); // postponed
    await expectAccessible(page, 'My players with live games', '[data-w="players"]');
    await live.getByText('2–1 vs PIT').click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005/);
  });

  test('the numbers move while the game is on', async ({ page }) => {
    let goals = '1';
    await page.route(/\/summary\?event=9005/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.boxscore.players[1].statistics[0].athletes[0].stats = [goals, '2', '3'];
      return route.fulfill({ status, json: body, headers: CORS });
    });
    await page.goto('/');
    const nums = card(page, 'Live Skater').locator('.p-nums');
    await expect(nums).toHaveText('G 1 · A 2 · SOG 3');
    goals = '2';
    await page.clock.runFor(61000);
    await expect(nums).toHaveText('G 2 · A 2 · SOG 3');
  });

  test('a game feed that fails still leaves the score', async ({ page }) => {
    await page.route(/\/summary\?event=9005/, (route) => route.fulfill({ status: 500, json: {}, headers: CORS }));
    await page.goto('/');
    const live = card(page, 'Live Skater').locator('.p-today');
    await expect(live).toContainText('2–1 vs PIT');
    await expect(live.locator('.p-nums')).toHaveCount(0);
  });
});

test.describe('a game ending', () => {
  // The player's last game in the log is pointed at today's final with Toronto, as ESPN does once a game is over.
  const logToday = (page) => page.route(/\/athletes\/2101\/overview/, (route) => {
    const { status, body } = espnRespond(route.request().url());
    const log = body.gameLog;
    log.events = { 9004: log.events[9003] };
    log.statistics[0].events[0].eventId = '9004';
    return route.fulfill({ status, json: body, headers: CORS });
  });
  test.use(following({ nhl: { teams: ['29'], players: [player('2901', 'Live Skater', '29'), player('2101', 'Done Skater', '21')] } }));

  test('the final replaces the live line, though the saved game feed is from during the game', async ({ page }) => {
    let over = false;
    const ended = (c) => {
      c.status.type = { ...c.status.type, state: 'post', name: 'STATUS_FINAL', shortDetail: 'Final' };
      c.competitors.forEach((x) => { x.winner = x.homeAway === 'home'; });
    };
    await page.route(/\/(scoreboard\?|summary\?event=9005)/, (route) => {
      const url = route.request().url();
      const { status, body } = espnRespond(url);
      if (over) {
        if (url.includes('summary')) ended(body.header.competitions[0]);
        else (body.events || []).filter((e) => e.id === '9005').forEach((e) => ended(e.competitions[0]));
      }
      return route.fulfill({ status, json: body, headers: CORS });
    });
    await page.goto('/');
    const line = card(page, 'Live Skater').locator('.p-today');
    await expect(line).toContainText('Live');
    over = true;
    await page.clock.runFor(61000);
    await expect(line).toContainText('Final · W 2–1 vs PIT');
    await expect(line).not.toContainText('Live');
  });

  test('a final with numbers stands in for the last game', async ({ page }) => {
    await logToday(page);
    await page.goto('/');
    await expect(card(page, 'Done Skater').locator('.p-nums')).toHaveText('G 1 · A 2 · SOG 3');
    await expect(card(page, 'Done Skater')).not.toContainText('Last game');
  });

  test('a final whose feed has no players claims nothing and keeps the last game', async ({ page }) => {
    await logToday(page);
    await page.route(/\/summary\?event=9004/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.boxscore = { teams: [], players: [] };
      return route.fulfill({ status, json: body, headers: CORS });
    });
    await page.goto('/');
    const done = card(page, 'Done Skater');
    await expect(done).toContainText('Last game:');
    await expect(done.locator('.p-today')).toContainText('W 3–2 vs BOS');
    await expect(done).not.toContainText('Did not play');
    await expect(done.locator('.p-nums')).toHaveCount(0);
  });
});

test.describe('a traded player', () => {
  // Followed while on Toronto (21), and ESPN now has them on Columbus (29), whose game is on.
  test.use(following({ nhl: { teams: [], players: [player('2901', 'Moved Skater', '21')] } }));

  test('shows the new team\'s game and keeps the new team', async ({ page }) => {
    await page.route(/\/athletes\/2901$/, (route) => route.fulfill({ status: 200, json: { athlete: { id: '2901', jersey: '63', team: { id: '29' } } }, headers: CORS }));
    await page.goto('/');
    const moved = card(page, 'Moved Skater');
    await expect(moved.locator('.p-today')).toContainText('2–1 vs PIT');
    await expect(moved.locator('.p-nums')).toHaveText('G 1 · A 2 · SOG 3');
    await expect(moved).toContainText('CBJ · C · #63');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).favorites.nhl.players[0]);
    expect(saved).toMatchObject({ teamId: '29', jersey: '63' });
  });
});

test.describe('spoiler-free', () => {
  test.use(following({ nhl: { teams: ['29'], players: [player('2901', 'Live Skater', '29')] } }, { hideScores: true }));

  test('keeps the score and stats until asked', async ({ page }) => {
    await page.goto('/');
    const live = card(page, 'Live Skater').locator('.p-today');
    await expect(live).toContainText('Hidden in spoiler-free mode');
    await expect(live).not.toContainText('2–1');
    await expect(live.locator('.p-nums')).toHaveCount(0);
    await live.getByRole('button', { name: 'Show' }).click();
    await expect(live).toContainText('2–1 vs PIT');
    await expect(live.locator('.p-nums')).toHaveText('G 1 · A 2 · SOG 3');
  });
});

test.describe('basketball and soccer', () => {
  test.use(following({
    nba: { teams: [], players: [player('201', 'Road Guard', '2', 'G'), player('299', 'Bench Guard', '2', 'G')] },
    eredivisie: { teams: [], players: [player('1489', 'Home Forward', '148', 'F'), player('1481', 'Home Keeper', '148', 'G'), player('14812', 'Spare Defender', '148', 'D')] },
  }));

  test('uses each sport\'s own numbers', async ({ page }) => {
    await page.route(/basketball\/nba\/summary\?event=9101/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      const group = body.boxscore.players[0].statistics[0];
      group.labels = ['MIN', 'PTS', 'REB', 'AST'];
      group.athletes[0].stats = ['30', '21', '5', '7'];
      return route.fulfill({ status, json: body, headers: CORS });
    });
    await page.goto('/');
    await expect(card(page, 'Road Guard').locator('.p-today')).toContainText('78–81 @ NY · 4:12 - 3rd');
    await expect(card(page, 'Road Guard').locator('.p-nums')).toHaveText('PTS 21 · REB 5 · AST 7 · MIN 30');
    await expect(card(page, 'Bench Guard').locator('.p-nums')).toHaveText('No stats yet');
    await expect(card(page, 'Home Forward').locator('.p-today')).toContainText('FT · W 2–1 vs AJA');
    await expect(card(page, 'Home Forward').locator('.p-nums')).toHaveText('G 1 · A 0 · Shots 3 · On target 2');
    await expect(card(page, 'Home Keeper').locator('.p-nums')).toHaveText('SV 4 · GA 1');
    await expect(card(page, 'Spare Defender').locator('.p-nums')).toHaveText('On the bench');
  });
});
