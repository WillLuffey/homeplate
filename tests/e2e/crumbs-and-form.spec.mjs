/* The sport breadcrumb on a page opened from Teams or Players, and each side's last 10 on a game page. */
import { test, expect } from './fixtures.mjs';

test('the sport breadcrumb goes back to the Teams page on that sport', async ({ page }) => {
  await page.goto('/teams');
  await page.locator('#browse-tabs').getByRole('tab', { name: /^NBA/ }).click();
  await page.locator('#browse-res [data-sec="all"] .find-row').first().click();
  const game = page.locator('#detail');
  const crumbs = game.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.locator('[data-dact="close"]')).toHaveText('Teams'); // the first crumb is the page you came from
  await expect(game.locator('h1')).not.toHaveText('Loading…');
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(await game.locator('h1').innerText()); // the team, not the word "Team"
  await crumbs.getByRole('button', { name: 'NBA on the Teams page' }).click();
  await expect(game).toBeHidden();
  await expect(page.locator('#browse-h')).toHaveText('Teams');
  await expect(page.locator('#browse-tabs').getByRole('tab', { name: /^NBA/ })).toHaveAttribute('aria-selected', 'true');
});

test('a game page shows each side’s recent results where it has them', async ({ page }) => {
  await page.goto('/#/game/nhl/9005');
  await expect(page.locator('#detail [data-form="home"] .form')).toHaveAttribute('aria-label', /^Last \d+ games, oldest first:/);
  await expect(page.locator('#detail [data-form="away"] .form')).toHaveCount(0); // the visitors have no finished game in the fake season
  await expect(page.locator('#detail .dt-hero > .dt-l10:last-child')).toContainText('Last 10'); // its own row, at the foot of the card
  await expect(page.locator('#detail .dt-l10-side').first()).toBeHidden(); // no strip, so no lone name
});

const crumbsOf = (page) => page.getByRole('navigation', { name: 'Breadcrumb' }).locator('li');
const TEAM = 'Columbus Blue Jackets';
const toPlayer = (page) => page.locator('#detail').getByRole('region', { name: 'Roster' }).getByRole('button', { name: 'Sam Skater' }).click();

test('a player opened from a team page has a breadcrumb back to that team', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
  await crumbsOf(page).getByRole('button', { name: TEAM }).click();
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM]);
  await page.goForward(); // it went back through history, so Forward has the player
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
});

test('the breadcrumb follows every step, and survives Back, a reload and the Close button', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { location.hash = '#/team/nhl/29'; });
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
  await toPlayer(page);
  await page.locator('#detail').getByRole('table', { name: 'Recent games' }).getByRole('button').first().click();
  await expect(crumbsOf(page)).toHaveCount(5);
  await expect(crumbsOf(page).nth(2)).toHaveText(TEAM);
  await expect(crumbsOf(page).nth(3)).toHaveText('Sam Skater');
  await expect(crumbsOf(page).nth(4)).toHaveText(/^[A-Z]+ (at|vs\.?) [A-Z]+$/); // the matchup, not the word "Game"
  await page.reload();
  await expect(crumbsOf(page).nth(3)).toHaveText('Sam Skater');
  await page.goBack();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
  // Going to a page already on the way here cuts the path back to it.
  await page.locator('#detail .dt-sub').getByRole('button', { name: TEAM }).click();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM]);
  await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('.wrap')).toBeVisible();
  await expect(page.locator('#detail')).toBeHidden();
  await expect.poll(() => new URL(page.url()).hash).toBe(''); // though the entry it lands on is the same team page
});

test('a tab change and Back brings the breadcrumb back with the page', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  await page.locator('#tabs').getByRole('tab', { name: 'NBA' }).click();
  await page.goBack();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
});

test('a player page opened by its own address still leads to the team', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  const url = page.url();
  await page.goto('/teams'); // another document, so nothing of the way there is left
  await page.goto('/');
  await page.goto(url);
  await page.reload();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
  await crumbsOf(page).getByRole('button', { name: TEAM }).click();
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
});

test('switching stat tables stays one step in the breadcrumb', async ({ page }) => {
  await page.goto('/#/stats/nhl/offensive');
  await expect(crumbsOf(page).last()).toHaveText(/player stats$/);
  await page.evaluate(() => { location.hash = '#/stats/nhl/defensive'; });
  await expect(page).toHaveURL(/defensive$/);
  await expect(crumbsOf(page)).toHaveCount(3);
});

test('closing after a reload lands on the dashboard, not on an earlier page', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveCount(4);
  await page.reload();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
  await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('.wrap')).toBeVisible();
  await expect.poll(() => new URL(page.url()).hash).toBe('');
  await expect(page.locator('#detail')).toBeHidden();
});

test('a long way through pages keeps the last few, and an older one is still a click away', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  for (const h of ['player/nhl/5001', 'game/nhl/9003', 'team/nhl/13', 'game/nhl/9005']) {
    await expect(page.locator('#dt-h')).not.toHaveText('Loading…');
    await page.evaluate((x) => { location.hash = '#/' + x; }, h);
    await expect(page).toHaveURL(new RegExp(h + '$'));
  }
  await expect(crumbsOf(page)).toHaveCount(7); // Dashboard, NHL, …, three pages, this one
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(crumbsOf(page).filter({ visible: true })).toHaveText(['Dashboard', 'NHL', 'New York Rangers', /^[A-Z]+ at [A-Z]+$/]); // the nearest one on a phone
  await page.setViewportSize({ width: 1280, height: 800 });
  await crumbsOf(page).getByRole('button', { name: 'Earlier pages' }).click();
  await expect(page).toHaveURL(/#\/team\/nhl\/29$/);
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM]);
});

test('the breadcrumb still leads to a page that was closed and come back past', async ({ page }) => {
  await page.goto('/teams');
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveCount(4);
  await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
  await expect.poll(() => new URL(page.url()).hash).toBe('');
  await page.goForward();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
  await page.locator('#detail .dt-bar').getByRole('button', { name: TEAM }).click();
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
  await expect(page).toHaveURL(/#\/team\/nhl\/29$/);
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM]);
});

test('a double click on a breadcrumb goes back once', async ({ page }) => {
  await page.goto('/#/team/nhl/13');
  await expect(page.locator('#dt-h')).toHaveText('New York Rangers');
  await page.evaluate(() => { location.hash = '#/team/nhl/29'; });
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveCount(5);
  await crumbsOf(page).getByRole('button', { name: TEAM }).evaluate((b) => { b.click(); b.click(); });
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
  await page.waitForTimeout(300); // a second jump would land by now
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', 'New York Rangers', TEAM]);
});

test('switching a league off with a page open keeps the page’s address and breadcrumb', async ({ page }) => {
  await page.goto('/mlb');
  await page.evaluate(() => { location.hash = '#/team/nhl/29'; });
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
  await page.locator('#open-settings').click();
  await page.locator('#drawer [data-act="league-toggle"][data-id="mlb"]').uncheck();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');
  expect(new URL(page.url()).hash).toBe('#/team/nhl/29');
  await page.keyboard.press('Escape');
  await toPlayer(page);
  await crumbsOf(page).getByRole('button', { name: TEAM }).click();
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
});

test('closing while a breadcrumb jump is on its way still ends on the dashboard', async ({ page }) => {
  await page.goto('/#/team/nhl/13');
  await expect(page.locator('#dt-h')).toHaveText('New York Rangers');
  await page.evaluate(() => { location.hash = '#/team/nhl/29'; });
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveCount(5);
  await crumbsOf(page).getByRole('button', { name: TEAM }).evaluate((b) => { b.click(); window.HP.detail.close(); });
  await expect.poll(() => new URL(page.url()).hash).toBe('');
  await page.waitForTimeout(300); // anything still to land has landed
  await expect(page.locator('#detail')).toBeHidden();
  await expect(page.locator('.wrap')).toBeVisible();
  await page.goForward(); // the page in between kept its address
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', 'New York Rangers', TEAM]);
});

test('jumping between two visits to one page shows each one’s own breadcrumb', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  const step = page.locator('#detail .dt-crumbs [data-dact="crumb"]'); // a team that was really passed through
  await expect(step).toHaveText(TEAM);
  await page.locator('#tabs').getByRole('tab', { name: 'NHL' }).click();
  await page.evaluate(() => window.HP.detail.open('player', 'nhl', '5001'));
  await expect(crumbsOf(page).last()).toHaveText('Sam Skater');
  await expect(step).toHaveCount(0);
  await page.evaluate(() => history.go(-2));
  await expect(step).toHaveText(TEAM);
});

test('a close stays closed when the jump before it lands late', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveCount(4);
  await page.evaluate(() => { const go = history.go.bind(history); history.go = (n) => { history.go = go; setTimeout(go, 1000, n); }; }); // a slow device
  await crumbsOf(page).getByRole('button', { name: TEAM }).evaluate((b) => { b.click(); window.HP.detail.close(); });
  await page.waitForTimeout(1500);
  await expect(page.locator('#detail')).toBeHidden();
  expect(new URL(page.url()).hash).toBe('');
});

for (const [how, where] of [['the breadcrumb', '.dt-crumbs'], ['the link under the name', '.dt-sub']]) {
  test(`a player opened directly gives way to the team reached from ${how}, not to the next player`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => { location.hash = '#/player/nhl/5001'; });
    await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
    await page.locator('#detail ' + where).getByRole('button', { name: TEAM }).click();
    await expect(page.locator('#dt-h')).toHaveText(TEAM);
    await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM]);
    const other = page.locator('#detail').getByRole('region', { name: 'Roster' }).locator('[data-nav^="player|"]').filter({ hasNotText: 'Sam Skater' }).first();
    const name = (await other.innerText()).trim();
    await other.click();
    await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, name]);
    await page.goBack();
    await page.goBack(); // the first player is still there to go back to
    await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
    await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
  });
}

const refuseReplace = (page) => page.evaluate(() => { history.replaceState = () => { throw new Error('refused'); }; }); // as browsers do when it is called too often

test('the breadcrumb still works when the browser will not save it', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await expect(page.locator('#dt-h')).toHaveText(TEAM);
  await refuseReplace(page);
  await toPlayer(page);
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
});

test('a jump back to a page whose address cannot be restored shows the dashboard', async ({ page }) => {
  await page.goto('/#/team/nhl/29');
  await toPlayer(page);
  await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
  await expect.poll(() => new URL(page.url()).hash).toBe('');
  await page.goForward();
  await expect(crumbsOf(page)).toHaveText(['Dashboard', 'NHL', TEAM, 'Sam Skater']);
  await refuseReplace(page);
  await crumbsOf(page).getByRole('button', { name: TEAM }).click();
  await expect(page.locator('#detail')).toBeHidden();
  await expect(page.locator('.wrap')).toBeVisible();
});
