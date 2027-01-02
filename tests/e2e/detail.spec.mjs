import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { summary } from '../fixtures/espn.mjs';

const page404 = '#detail:has-text("could not be loaded")';

test.describe('game, team and player pages', () => {
  test('a click before the page code has loaded still opens the page', async ({ page }) => {
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route('**/js/detail.js', async (route) => { await gate; await route.continue(); });
    await page.goto('/');
    await ui(page).widget('myteams').locator('.hero .hero-mid').click();
    await expect(page.locator('#detail')).toBeHidden();
    release();
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
  });

  test('a page address opened cold shows that page, and the first load failing is retried', async ({ page }) => {
    let fails = 1;
    await page.route('**/js/detail.js', (route) => (fails-- > 0 ? route.abort() : route.continue()));
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toHaveText('Pittsburgh Penguins at Columbus Blue Jackets');
  });

  test('a game card opens the game page, and the pages link to each other', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    // The live game on My Sports (Penguins at Blue Jackets).
    await u.widget('myteams').locator('.hero .hero-mid').click();
    const d = page.locator('#detail');
    await expect(d).toBeVisible();
    await expect(page.locator('.wrap')).toBeHidden();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
    await expect(page.locator('#dt-h')).toHaveText('Pittsburgh Penguins at Columbus Blue Jackets');
    await expect(d.getByRole('table', { name: 'Line score' })).toBeVisible();
    await expect(d.getByRole('table', { name: 'Team stats' })).toContainText('Shots');
    await expect(d.getByRole('region', { name: 'Game leaders' })).toContainText('Leader');
    await expect(d.getByRole('region', { name: 'Box score' })).toBeVisible();
    await expect(d).toContainText('Attendance 12,345');
    await expectAccessible(page, 'the game page', '#detail');

    // The box score has a switch for each team.
    await d.getByRole('button', { name: 'CBJ', exact: true }).click();
    await expect(d.getByRole('button', { name: 'CBJ', exact: true })).toHaveAttribute('aria-pressed', 'true');

    // Team page, from the game.
    await d.locator('.dt-hero').getByRole('button', { name: /Columbus Blue Jackets/ }).click();
    await expect(page).toHaveURL(/#\/team\/nhl\/29$/);
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await expect(d.getByRole('region', { name: 'Schedule' })).toContainText('Recent results');
    await expect(d.getByRole('region', { name: 'Team leaders' })).toContainText('Goals');
    await expect(d.getByRole('region', { name: 'Roster' })).toContainText('Sam Skater');
    await expectAccessible(page, 'the team page', '#detail');

    // Player page, from the roster.
    await d.getByRole('region', { name: 'Roster' }).getByRole('button', { name: 'Sam Skater' }).click();
    await expect(page).toHaveURL(/#\/player\/nhl\/5001$/);
    await expect(page.locator('#dt-h')).toHaveText('Sam Skater');
    await expect(d.getByRole('table', { name: 'Season stats' })).toContainText('Regular Season');
    await expect(d.getByRole('table', { name: 'Recent games' })).toContainText('NYR');
    await expect(d).toContainText('Testville, USA');
    await expectAccessible(page, 'the player page', '#detail');

    // The game log links back to a game.
    await d.getByRole('table', { name: 'Recent games' }).getByRole('button').click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9003$/);

    // Exit goes straight back to the dashboard.
    await d.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(d).toBeHidden();
    await expect(page.locator('.wrap')).toBeVisible();
    expect(page.url()).not.toContain('#/');
  });

  test('the browser’s Back returns to the previous page and Escape exits', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.locator('#detail').getByRole('region', { name: 'Roster' }).getByRole('button', { name: 'Sam Skater' }).click();
    await expect(page.locator('#dt-h')).toHaveText('Sam Skater');
    await page.goBack();
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.keyboard.press('Escape');
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('Escape closes an open overlay without closing the detail page underneath', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await ui(page).openSettings();
    await expect(ui(page).drawer).toHaveClass(/\bon\b/);
    await page.keyboard.press('Escape');
    await expect(ui(page).drawer).not.toHaveClass(/\bon\b/);
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
  });

  test('closing unwinds the pages, so the browser Back button does not reopen them', async ({ page }) => {
    await page.goto('/?before=1'); // somewhere to land if Back leaves the app
    await page.goto('/');
    await ui(page).widget('myteams').locator('.hero .hero-mid').first().click();
    await page.locator('#detail .dt-hero').getByRole('button', { name: /Columbus Blue Jackets/ }).click();
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.locator('.wrap')).toBeVisible();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
    await page.goBack(); // leaves the app instead of reopening a detail page
    await expect(page).toHaveURL(/before=1$/);
    // A page opened from a bookmark clears its own address the same way.
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.keyboard.press('Escape');
    await expect(page.locator('.wrap')).toBeVisible();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
  });

  test('a bookmarked link opens the page, and a bad one is ignored', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    await expect(page.locator('#dt-h')).toHaveText('Boston Celtics at New York Knicks');
    await page.goto('/#/team/constructor/1');
    await expect(page.locator('.wrap')).toBeVisible();
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('injuries show on the team, player and game pages, and salaries where ESPN has them', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    const d = page.locator('#detail');
    const list = d.getByRole('region', { name: 'Injuries' });
    await expect(list).toContainText('Wes Winger');
    await expect(list).toContainText('Injured Reserve');
    await list.getByRole('button', { name: 'Wes Winger' }).click();
    const injury = d.getByRole('region', { name: 'Injury', exact: true });
    await expect(injury).toContainText('Left Knee Sprain');
    await expect(injury).toContainText('Feb 1');
    await expect(injury).toContainText('Hurt a knee in practice');
    await expect(d.getByRole('region', { name: 'Contract' })).toHaveCount(0);
    await expectAccessible(page, 'an injured player page', '#detail');

    await page.goto('/#/player/nba/6001');
    const deal = d.getByRole('region', { name: 'Contract' });
    await expect(deal).toContainText('$12.43M');
    await expect(deal).toContainText('2025-26 salary');
    await expect(deal).toContainText('Years left');
    await expect(injury).toHaveCount(0);

    // This player's own feed leaves the injury out, so the roster's word is used.
    await page.goto('/#/player/nba/6002');
    await expect(injury).toContainText('Day-To-Day');
    await expect(d.locator('.dt-teamhead .chip')).toHaveText('Day-To-Day');

    await page.goto('/#/game/nba/9101');
    await expect(d.getByRole('region', { name: 'Injury report' })).toContainText('Fay Forward');
  });

  // ESPN's game feed can leave a team's injury list empty while that team's roster has them.
  test('the injury report reads both rosters, not only what the game feed lists', async ({ page }) => {
    await page.route(/\/summary\?/, (route) => route.fulfill({ json: { ...summary('9101', 'nba'), injuries: [] } }));
    await page.goto('/#/game/nba/9101');
    const report = page.locator('#detail').getByRole('region', { name: 'Injury report' });
    await expect(report.locator('h3')).toHaveText(['Boston Celtics', 'New York Knicks']);
    await expect(report.getByRole('button', { name: 'Fay Forward' })).toHaveCount(2);
  });

  test('a player page adds the next game, league ranks and splits', async ({ page }) => {
    await page.goto('/#/player/nhl/5001');
    const d = page.locator('#detail');
    await expect(d.getByRole('region', { name: 'Today’s game' })).toContainText('vs Pittsburgh Penguins'); // the game is on at the test's clock
    const ranks = d.getByRole('region', { name: 'League ranks' });
    await expect(ranks).toContainText('PPG · 17th');
    await expect(ranks).not.toContainText('GP'); // a stat with no rank is not one
    const splits = d.getByRole('table', { name: 'Splits' });
    await expect(splits).toContainText('Home');
    await expect(splits).not.toContainText('Monday');
    await expectAccessible(page, 'a player page with splits', '#detail');
  });

  test('spoiler-free mode leaves wins and losses out of a player\'s splits and career, and holds the recap back', async ({ page }) => {
    await page.goto('/');
    await ui(page).openSettings();
    await page.locator('[data-set="hideScores"]').evaluate((el) => el.click());
    await page.keyboard.press('Escape');
    await page.goto('/#/player/nhl/5001');
    const splits = page.locator('#detail').getByRole('table', { name: 'Splits' });
    await expect(splits).toContainText('Home');
    await expect(splits).not.toContainText('Wins');
    await expect(page.locator('#detail').getByRole('table', { name: 'Career Totals' }).getByRole('columnheader', { name: 'W', exact: true })).toHaveCount(0);
    await page.goto('/#/game/nhl/9003');
    await expect(page.locator('#detail .dt-score').first()).toHaveText('•');
    await expect(page.locator('#detail').getByRole('region', { name: 'Recap' })).toHaveCount(0);
  });

  test('a team page adds team stats with league ranks and the latest moves', async ({ page }) => {
    await page.goto('/#/team/nba/2');
    const d = page.locator('#detail');
    const stats = d.getByRole('region', { name: /team stats/ });
    await expect(stats).toContainText('2025-26 team stats');
    await expect(stats).toContainText('Points per game');
    await expect(stats).toContainText('Ranks are out of');
    const moves = d.getByRole('region', { name: 'Transactions' });
    await expect(moves.locator('.dt-ld').first()).toContainText('injured reserve'); // newest first
    await expectAccessible(page, 'a team page with stats', '#detail');
  });

  test('on a phone the roster is folded until asked for', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/#/team/nhl/29');
    const roster = page.locator('#detail').getByRole('region', { name: 'Roster' });
    const show = roster.getByRole('button', { name: 'Show all 4 players' });
    await expect(roster.getByRole('button', { name: 'Sam Skater' })).toHaveCount(0);
    await show.click();
    await expect(roster.getByRole('button', { name: 'Sam Skater' })).toBeVisible();
    await expect(roster.getByRole('button', { name: 'Hide roster' })).toBeFocused();
  });

  test('a game that is not found says so', async ({ page }) => {
    await page.goto('/#/game/nhl/123456');
    await expect(page.locator(page404)).toBeVisible();
    await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.locator('.wrap')).toBeVisible();
  });

  test('spoiler-free mode keeps the score hidden until revealed', async ({ page }) => {
    await page.addInitScript(() => {});
    await page.goto('/');
    await ui(page).openSettings();
    await page.locator('[data-set="hideScores"]').evaluate((el) => el.click());
    await page.keyboard.press('Escape');
    await page.goto('/#/game/nhl/9003');
    const d = page.locator('#detail');
    await expect(d.locator('.dt-score').first()).toHaveText('•');
    await expect(d).not.toContainText('Series tied');
    await expect(d.getByRole('region', { name: 'Box score' })).toHaveCount(0);
    await d.getByRole('button', { name: /Reveal score/ }).click();
    await expect(d.locator('.dt-score').first()).toHaveText('4');
    await expect(d).toContainText('Series tied');
    await expect(d.getByRole('region', { name: 'Box score' })).toBeVisible();
  });

  test('a box score with nobody in it draws no card', async ({ page }) => {
    const { espnRespond } = await import('../fixtures/espn.mjs');
    // As college hockey answers: every group is there, with no players.
    await page.route(/\/summary\?event=9003/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.boxscore.players.forEach((t) => { t.statistics = [{ name: 'forwards', labels: [], athletes: [] }, { name: 'goalies', labels: [], athletes: [] }]; });
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nhl/9003');
    const d = page.locator('#detail');
    await expect(d.getByRole('region', { name: 'Recap' })).toBeVisible();
    await expect(d.getByRole('region', { name: 'Box score' })).toHaveCount(0);
  });

  test('a finished game carries ESPN’s recap', async ({ page }) => {
    await page.goto('/#/game/nhl/9003');
    const recap = page.locator('#detail').getByRole('region', { name: 'Recap' });
    await expect(recap).toContainText('A tidy night at home.');
    await expect(recap.getByRole('link', { name: /full recap/ })).toHaveAttribute('href', 'https://www.espn.com/nhl/recap?gameId=9003');
  });

  test('a player page adds the career: seasons, teams and awards', async ({ page }) => {
    await page.goto('/#/player/nhl/5001');
    const d = page.locator('#detail');
    const career = d.getByRole('table', { name: 'Career Totals' });
    await expect(career.locator('tbody tr').first()).toContainText('2025-26'); // newest first
    await expect(career.locator('tbody tr').last()).toContainText('Career');
    await expect(d.getByRole('region', { name: 'Teams' })).toContainText('2024-CURRENT');
    await expect(d.getByRole('region', { name: 'Awards' })).toContainText('Rookie of the Year');
    await expectAccessible(page, 'a player page with a career', '#detail');
  });

  test('player splits that arrive after the page has closed are dropped without an error', async ({ page }) => {
    let answer;
    const asked = new Promise((resolve) => { page.route(/\/splits/, (route) => { answer = () => route.fallback(); resolve(); }); });
    await page.goto('/#/player/nhl/5001');
    await asked;
    await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.locator('#detail')).toBeHidden();
    const landed = page.waitForResponse(/\/splits/);
    await answer(); await landed; // the fixture fails the test on any uncaught error
    await page.waitForTimeout(200);
  });

  test('an old stat table address opens the table and becomes the new one', async ({ page }) => {
    await page.goto('/#/stats/nhl/offensive');
    await expect(page.locator('#detail').getByRole('table', { name: /player stats/ })).toBeVisible();
    await expect(page).toHaveURL(/#\/stats\/nhl\/scoring$/);
  });

  test('a stat table narrows to a team and a position, and keeps the team on its other tabs', async ({ page }) => {
    await page.goto('/#/stats/nhl/scoring');
    const d = page.locator('#detail');
    const rows = d.getByRole('table', { name: /player stats/ }).locator('tbody tr');
    const team = d.getByLabel('Team', { exact: true }), pos = d.getByLabel('Position', { exact: true });
    await expect(rows).toHaveCount(50);
    await expect(team.locator('optgroup').first()).toContainText('Columbus Blue Jackets'); // followed teams come first
    await pos.selectOption('Defensemen');
    await expect(rows).toHaveCount(20);
    await expect(rows.first()).toContainText('Skater 3');
    await expect(pos).toBeFocused();
    await team.selectOption('Boston Bruins');
    await expect(rows).toHaveCount(7);
    await expect(rows.first()).toContainText('Skater 42');
    await expectAccessible(page, 'a filtered stat table', '#detail');
    await pos.selectOption('Goalies'); // goalies have a table of their own
    await expect(page).toHaveURL(/#\/stats\/nhl\/goalies$/);
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Goalie 2');
    await expect(pos).toHaveValue('G');
    await team.selectOption('All teams');
    await expect(rows).toHaveCount(2);
    await pos.selectOption('Forwards');
    await expect(page).toHaveURL(/scoring$/);
    await expect(rows).toHaveCount(40);
  });

  test('a filter ESPN fails to answer leaves the table and the choice as they were', async ({ page }) => {
    await page.goto('/#/stats/nhl/scoring');
    const d = page.locator('#detail');
    const rows = d.getByRole('table', { name: /player stats/ }).locator('tbody tr');
    await expect(rows).toHaveCount(50);
    await page.route(/byathlete.*position=/, (route) => route.fulfill({ status: 404, body: '{}' }));
    await d.getByLabel('Position', { exact: true }).selectOption('Forwards');
    await expect(page.locator('#toast, .toast').first()).toContainText("couldn't load");
    await expect(d.getByLabel('Position', { exact: true })).toHaveValue('');
    await expect(rows).toHaveCount(50);
    await expect(d.locator('[aria-busy]')).toHaveCount(0);
  });

  test('trying again twice on a table that will not load keeps the team picked on another tab', async ({ page }) => {
    await page.goto('/#/stats/nhl/scoring');
    const d = page.locator('#detail');
    const rows = d.getByRole('table', { name: /player stats/ }).locator('tbody tr');
    await expect(rows).toHaveCount(50);
    await d.getByRole('button', { name: 'Goalies', exact: true }).click();
    await expect(rows).toHaveCount(2);
    await d.getByLabel('Team', { exact: true }).selectOption('Boston Bruins');
    await expect(rows).toHaveCount(1);
    let asked = 0;
    await page.route(/byathlete/, (route) => { asked++; return route.fulfill({ status: 404, body: '{}' }); });
    await d.getByRole('button', { name: 'Scoring', exact: true }).click();
    const again = d.getByRole('button', { name: 'Try again' });
    await expect(again).toBeVisible();
    const before = asked;
    await again.click();
    await expect.poll(() => asked).toBeGreaterThan(before);
    await expect(again).toBeVisible();
    await page.waitForTimeout(200);
    await page.unroute(/byathlete/);
    await again.click();
    await expect(rows).toHaveCount(20);
    await expect(d.getByLabel('Team', { exact: true })).toHaveValue('1');
  });

  test('the full stat table pages and sorts by any column', async ({ page }) => {
    await page.goto('/#/stats/nhl/scoring');
    const d = page.locator('#detail');
    const table = d.getByRole('table', { name: /player stats/ });
    await expect(table.getByRole('button', { name: 'Skater 1', exact: true })).toBeVisible();
    await expectAccessible(page, 'a full stat table', '#detail');
    await d.getByRole('button', { name: 'Next ›' }).click();
    await expect(d).toContainText('Page 2 of 2');
    await table.getByRole('button', { name: 'assists' }).click();
    await expect(table.getByRole('columnheader', { name: /assists/ })).toHaveAttribute('aria-sort', 'descending');
    await expect(table.getByRole('button', { name: /assists/ })).toBeFocused();
    await expect(d).toContainText('Page 1 of 2'); // a new order starts at the top
    await page.goto('/#/player/nhl/5001');
    await expect(d.getByRole('region', { name: 'Player summary' })).toBeVisible();
    await page.goBack();
    await expect(table.getByRole('columnheader', { name: /assists/ })).toHaveAttribute('aria-sort', 'descending'); // and comes back as it was left
  });

  test('following from a team page shows up on the dashboard', async ({ page }) => {
    await page.goto('/#/team/nhl/16');
    const d = page.locator('#detail');
    await d.getByRole('button', { name: 'Follow', exact: true }).click();
    await expect(d.getByRole('button', { name: 'Following', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await d.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(ui(page).widget('myteams').locator('.hero')).toHaveCount(2);
  });

  test('team leaders that fail once come back on their own, and a failure can be retried', async ({ page }) => {
    let n = 0;
    await page.route(/\/leaders\?.*team=/, (r) => { n++; return n === 1 ? r.fulfill({ status: 500, body: 'oops', headers: { 'access-control-allow-origin': '*' } }) : r.fallback(); });
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#detail').getByRole('region', { name: 'Team leaders' })).toContainText('Goals', { timeout: 10000 });
    expect(n).toBe(2);
    // Four failures in a row (the first try, both retries, then ESPN's other host) show the error with a way to try again.
    await page.unroute(/\/leaders\?.*team=/);
    let m = 0;
    await page.route(/\/leaders\?.*team=/, (r) => { m++; return m <= 4 ? r.fulfill({ status: 500, body: 'oops', headers: { 'access-control-allow-origin': '*' } }) : r.fallback(); });
    await page.goto('/#/team/nhl/16');
    const lead = page.locator('#detail').getByRole('region', { name: 'Team leaders' });
    await expect(lead).toContainText("Couldn't load this right now", { timeout: 10000 });
    await lead.getByRole('button', { name: 'Try again' }).click();
    await expect(lead).toContainText('Goals');
  });

  test('the breadcrumb leads back: Dashboard closes, the league opens its tab', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Columbus Blue Jackets');
    // Nothing in the breadcrumb paints a solid box of its own: the items and the list are transparent.
    expect((await crumbs.evaluate((el) => [...el.querySelectorAll('ol, li, button')].map((x) => getComputedStyle(x).backgroundColor))).every((c) => c === 'rgba(0, 0, 0, 0)')).toBe(true);
    await crumbs.getByRole('button', { name: 'NHL tab' }).click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect(ui(page).tab('NHL')).toHaveAttribute('aria-current', 'page');
    expect(new URL(page.url()).pathname).toBe('/nhl');
    await page.goBack(); // the way back to the page it left
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('button', { name: 'Dashboard' }).click();
    await expect(page.locator('.wrap')).toBeVisible();
  });

  test('choosing a league in the header leaves the page', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await ui(page).tab('NBA').click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect(page.locator('.wrap')).toBeVisible();
    await expect(ui(page).tab('NBA')).toHaveAttribute('aria-current', 'page');
    expect(new URL(page.url()).pathname).toBe('/nba');
    expect(new URL(page.url()).hash).toBe('');
    // From a page opened a few steps deep too.
    await page.goto('/#/game/nhl/9005');
    await page.locator('#detail .dt-hero').getByRole('button', { name: /Columbus Blue Jackets/ }).click();
    await ui(page).tab('NHL').click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect(ui(page).tab('NHL')).toHaveAttribute('aria-current', 'page');
  });

  test('the page is a sheet on a backdrop that closes from its edge', async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 900 });
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('.dt-sheet')).toBeVisible();
    await page.locator('#detail').click({ position: { x: 6, y: 300 } });
    await expect(page.locator('#detail')).toBeHidden();
    await expect(page.locator('.wrap')).toBeVisible();
  });

  test.describe('on a touch screen', () => {
    // Wide enough to have a backdrop edge; on a phone the sheet fills the screen.
    test.use({ viewport: { width: 1700, height: 900 }, hasTouch: true });

    test('a tap on plain text does not flash the whole page, and the edge still closes it', async ({ page }) => {
      await page.goto('/#/team/nhl/29');
      await expect(page.locator('.dt-sheet')).toBeVisible();
      const tapColor = (sel) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).webkitTapHighlightColor);
      const usual = await tapColor('body');
      // The page has the pointer cursor for its edge, so its own highlight has to be off.
      expect(await tapColor('#detail')).toBe('rgba(0, 0, 0, 0)');
      // Links and buttons in the sheet keep the browser's feedback.
      expect(await tapColor('#detail .dt-sheet button')).toBe(usual);
      await page.locator('#dt-h').tap();
      await expect(page.locator('#detail')).toBeVisible();
      await page.locator('#detail').tap({ position: { x: 6, y: 300 } });
      await expect(page.locator('#detail')).toBeHidden();
    });
  });
});

test.describe('play by play', () => {
  test('lists the latest plays first, can show all of them or only the scoring plays', async ({ page }) => {
    await page.goto('/#/game/nhl/9005'); // live: Penguins at Blue Jackets, 1-2, with 30 quiet plays and 3 goals
    const card = page.locator('#detail').getByRole('region', { name: 'Play by play' });
    await expect(card).toBeVisible();
    const plays = card.getByRole('listitem');
    await expect(plays).toHaveCount(10);
    await expect(plays.first()).toContainText('Goal 3 by CBJ'); // newest first
    await expect(plays.first()).toHaveClass(/scoring/);
    await card.getByRole('button', { name: 'Show all 33 plays' }).click();
    await expect(plays).toHaveCount(33);
    await expect(card.getByRole('button', { name: 'Show fewer plays' })).toBeFocused();
    await expect(plays.last()).toContainText('Hit number 1');
    await card.getByRole('button', { name: 'Scoring' }).click();
    await expect(plays).toHaveCount(3);
    await expect(card.getByRole('button', { name: 'Scoring' })).toHaveAttribute('aria-pressed', 'true');
    await expectAccessible(page, 'the play by play', '#detail');
  });

  test('is not shown for a game that has not started', async ({ page }) => {
    await page.goto('/#/game/nhl/9007');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.locator('#detail').getByRole('region', { name: 'Play by play' })).toHaveCount(0);
  });
});

test.describe('play by play in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('stays hidden until the score is revealed', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.getByRole('button', { name: /Reveal score/ })).toBeVisible();
    await expect(page.locator('#detail').getByRole('region', { name: 'Play by play' })).toHaveCount(0);
    await page.getByRole('button', { name: /Reveal score/ }).click();
    await expect(page.locator('#detail').getByRole('region', { name: 'Play by play' })).toBeVisible();
  });
});

test.describe('team stats comparison', () => {
  test('does not invert Penalty Kill or Turnover Margin or mis-compare compound ratios', async ({ page }) => {
    const { espnRespond } = await import('../fixtures/espn.mjs');
    await page.route(/\/summary\?event=9003/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      const teams = body.boxscore && body.boxscore.teams;
      if (teams && teams.length === 2) {
        teams[0].statistics = [
          { label: 'Penalty Kill %', displayValue: '75%' },
          { label: 'Turnover Margin', displayValue: '-2' },
          { label: '3rd Down', displayValue: '3-12' },
          { label: 'Fumbles lost', displayValue: '3' },
        ];
        teams[1].statistics = [
          { label: 'Penalty Kill %', displayValue: '90%' },
          { label: 'Turnover Margin', displayValue: '+1' },
          { label: '3rd Down', displayValue: '2-3' },
          { label: 'Fumbles lost', displayValue: '0' },
        ];
      }
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nhl/9003');
    const cmp = page.locator('#detail .dt-cmp');
    await expect(cmp).toBeVisible();
    const pkRow = cmp.locator('tr', { hasText: 'Penalty Kill %' });
    await expect(pkRow.locator('td').nth(0).locator('b')).toHaveCount(0);
    await expect(pkRow.locator('td').nth(1).locator('b')).toHaveText('90%');
    const tmRow = cmp.locator('tr', { hasText: 'Turnover Margin' });
    await expect(tmRow.locator('td').nth(0).locator('b')).toHaveCount(0);
    await expect(tmRow.locator('td').nth(1).locator('b')).toHaveText('+1');
    const tdRow = cmp.locator('tr', { hasText: '3rd Down' });
    await expect(tdRow.locator('b')).toHaveCount(0);
    await expect(cmp.locator('tr', { hasText: 'Fumbles lost' }).locator('b')).toHaveText('0');
  });

  test('the hockey scoring timeline reads the clock as time played, with ticks where periods start', async ({ page }) => {
    const { espnRespond } = await import('../fixtures/espn.mjs');
    await page.route(/\/summary\?event=9003/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      // ESPN's hockey clock counts up: 1:00 of the 3rd is 41 minutes into the game.
      body.plays = [['1st', 1, '5:00', 1, 0], ['1st', 1, '15:00', 2, 0], ['2nd', 2, '10:00', 2, 1], ['3rd', 3, '1:00', 3, 1]].map(([label, number, clock, away, home], i) => (
        { id: `t${i}`, period: { number, displayValue: `${label} Period` }, clock: { displayValue: clock }, awayScore: away, homeScore: home, scoringPlay: true, text: `Goal ${i}` }));
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nhl/9003');
    const chart = page.locator('#detail .card', { hasText: 'Scoring timeline' }).locator('svg');
    const xs = (sel) => chart.locator(sel).evaluateAll((els) => els.map((e) => Number(e.getAttribute('cx') ?? e.getAttribute('x1'))));
    const near = (got, secs) => got.forEach((x, i) => expect(x).toBeCloseTo(secs[i] / 2460 * 600, 0));
    await expect(chart).toBeVisible();
    near(await xs('circle'), [300, 900, 1800, 2460]);
    near(await xs('line.wp-tick'), [0, 1200, 2400]);
  });
});
