import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('league tabs', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the top bar has My Sports plus the chosen leagues', async ({ page }) => {
    await expect(page.locator('#tabs').getByRole('link')).toHaveText(['My Sports', 'NFL', 'NBA', 'MLB', 'NHL', 'NCAAF', 'NCAAM', 'Teams', 'Players']);
    await expect(ui(page).tab('My Sports')).toHaveAttribute('aria-current', 'page');
  });

  test('a league tab shows only that league', async ({ page }) => {
    const u = ui(page);
    await u.tab('NBA').click();
    await expect(u.tab('NBA')).toHaveAttribute('aria-current', 'page');
    await expect(u.widget('myteams')).toContainText('Pick favorite teams in NBA');
    await expect.poll(u.gameIds).toEqual(['9101']);
    await expect(u.gameRow('9101', 'nba')).toContainText('Live');
    await expect(u.gameRow('9101', 'nba')).toContainText('4:12 - 3rd');

    // Basketball line score: quarters, no scoring list.
    await u.gameRow('9101', 'nba').locator('.game-main').click();
    const detail = u.gameRow('9101', 'nba').locator('.detail');
    await expect(detail.locator('table.ls thead th')).toHaveText(['Team', '1', '2', '3', 'T']);
    await expect(detail).toContainText('Season series: Series tied 1-1');
    await expect(detail).not.toContainText('Scoring');
    await expect(detail.getByRole('link', { name: /Full game page/ })).toHaveAttribute('href', 'https://www.espn.com/nba/game/_/gameId/9101');

    // Basketball standings columns.
    const st = u.widget('standings');
    await expect(st.locator('thead th')).toHaveText(['Team', 'W', 'L', 'PCT', 'GB', 'STRK']);
    await expect(st.locator('#st-group option')).toHaveText(['Atlantic', 'Pacific', 'Eastern Conference', 'Western Conference', 'Entire NBA', 'Playoff series']);

    // The tab is remembered.
    await page.reload();
    await expect(ui(page).tab('NBA')).toHaveAttribute('aria-current', 'page');
  });

  test('the playoff line follows ESPN\'s seeds, which apply the tiebreakers', async ({ page }) => {
    const u = ui(page);
    await u.tab('NHL').click();
    const st = u.widget('standings');
    await st.locator('#st-group').selectOption({ label: 'Eastern Conference' });
    await expect(st.locator('tbody tr').nth(0)).toContainText('TOR'); // the 1st seed, from the other division
    await expect(st.locator('tbody tr.cut')).toHaveCount(1);
    await expect(st.locator('tbody tr.cut')).toContainText('NYI'); // the 9th seed is the first team outside the top 8
    await expect(st.locator('tbody tr').nth(7)).toContainText('PIT');
  });

  test('a league with no games points to the next game day', async ({ page }) => {
    const u = ui(page);
    await u.tab('NHL').click();
    await u.games.locator('[data-act="date-pick"][data-v="20260117"]').click();
    await expect(u.games).toContainText('No games scheduled.');
    await u.games.getByRole('button', { name: /Next games: Sun, Jan 18/ }).click();
    await expect.poll(u.gameIds).toEqual(['9009']);

    await u.tab('NFL').click();
    await expect(u.games).toContainText('No games scheduled.');
    await expect(u.games.getByRole('button', { name: /Next games/ })).toHaveCount(0);
    await expect(u.widget('standings')).toContainText("Standings aren't available right now.");
  });

  test('leagues can be added to and removed from the top bar', async ({ page }) => {
    const u = ui(page);
    await u.tab('NFL').click();
    await u.openSettings();
    await u.drawer.getByRole('checkbox', { name: 'NFL' }).uncheck();
    await u.drawer.getByRole('checkbox', { name: 'WNBA' }).check();
    await expect(page.locator('#tabs').getByRole('link')).toHaveText(['My Sports', 'NBA', 'MLB', 'NHL', 'NCAAF', 'NCAAM', 'WNBA', 'Teams', 'Players']);
    await expect(u.tab('My Sports')).toHaveAttribute('aria-current', 'page'); // the NFL tab was open
    await page.reload();
    await expect(page.locator('#tabs').getByRole('link')).toHaveText(['My Sports', 'NBA', 'MLB', 'NHL', 'NCAAF', 'NCAAM', 'WNBA', 'Teams', 'Players']);
  });
  test('a soccer league outside the defaults can be added, with its games and standings', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('checkbox', { name: 'Eredivisie' }).check();
    await page.keyboard.press('Escape');
    await u.tab('Eredivisie').click();
    await expect.poll(u.gameIds).toEqual(['9301']);
    await expect(u.gameRow('9301', 'eredivisie')).toContainText('PSV');
    await expect(u.widget('standings')).toContainText('AJA');
    await page.reload();
    await expect(u.tab('Eredivisie')).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('college', () => {
  test('rankings show and the Top 25 filter hides unranked games', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.tab('NCAAM').click();
    await expect(u.games.getByRole('button', { name: 'Top 25', exact: true })).toBeVisible();
    await expect.poll(u.gameIds).toEqual(['9203', '9202', '9201']); // upcoming first, then final
    await expect(u.gameRow('9201', 'ncaam').locator('.rank')).toHaveText(['12', '3']);
    await expect(u.gameRow('9203', 'ncaam').locator('.rank')).toHaveCount(0);

    await u.games.getByRole('button', { name: 'Top 25' }).click();
    await expect.poll(u.gameIds).toEqual(['9202', '9201']);

    // College standings: overall and conference records, no whole-league view.
    const st = u.widget('standings');
    await expect(st.locator('thead th')).toHaveText(['Team', 'Overall', 'Conf', 'STRK']);
    await expect(st.locator('#st-group option')).toHaveText(['Atlantic Coast Conference', 'Big 12 Conference', 'Patriot League', 'Tournament bracket']);
    await expect(st.locator('tbody tr').first()).toContainText('Duke');
    await expectAccessible(page, 'a college league tab with rankings');
  });

  test('the Top 25 filter only appears where there is college', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).games.getByRole('button', { name: 'Top 25' })).toHaveCount(0);
  });
});

test.describe('favorites across leagues', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], ['schedule', 'standings', 'players', 'news']] }] } }); // My players on the page
  test('following teams in two leagues puts both on My Sports', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    await u.picker.locator('[data-act="picker-league"][data-v="nba"]').click();
    await expect(page.locator('#picker-q')).toHaveAttribute('placeholder', 'Search 30 NBA teams');
    await page.locator('#picker-q').fill('celtics');
    await u.picker.locator('.team-opt[data-id="2"]').click();
    await expect(u.picker.locator('.team-opt[data-id="2"]')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Done' }).click();
    await page.keyboard.press('Escape');

    // Two hero cards, tagged by league.
    const heroes = u.widget('myteams').locator('.hero');
    await expect(heroes).toHaveCount(2);
    const celtics = heroes.filter({ hasText: 'Boston Celtics' });
    await expect(heroes.filter({ hasText: 'Columbus Blue Jackets' })).toHaveCount(1);
    await expect(celtics.locator('.lg-tag')).toHaveText('NBA');
    await expect(celtics).toContainText('1st in Atlantic');

    // Games are grouped by league.
    await expect(u.games.locator('.lg-head')).toHaveText([/NBA/, /NHL/]);
    await expect(u.gameRow('9101', 'nba')).toHaveClass(/\bfav\b/);

    // The schedule has a tab per team.
    const sched = u.widget('schedule');
    await sched.getByRole('button', { name: /BOS/ }).click();
    await expect(sched).toContainText('vs Golden State Warriors');

    // News mixes both, tagged by league.
    await expect(u.widget('news')).toContainText('Top story (nba team 2)');
    await expect(u.widget('news')).toContainText('· NHL');
  });

  test.describe('with a college favorite', () => {
    test.use({ savedSettings: { favorites: { nhl: { teams: ['29'], players: [] }, ncaam: { teams: ['2426'], players: [] } }, mainTeam: 'nhl:29' } });

    test('My Sports shows your college team and ranked games only', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await expect(u.games.locator('.lg-head', { hasText: "Men's College Basketball" })).toContainText('Your teams and Top 25');
      await expect(u.gameRow('9203', 'ncaam')).toBeVisible(); // Navy: a favorite
      await expect(u.gameRow('9202', 'ncaam')).toBeVisible(); // ranked
      await expect(u.gameRow('9203', 'ncaam')).toHaveClass(/\bfav\b/);
      await expect(u.games.getByRole('button', { name: 'Top 25', exact: true })).toBeVisible();
    });
  });

  test('following a player in another league', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.widget('players').getByRole('button', { name: 'Choose players' }).click();
    await u.picker.locator('[data-act="picker-league"][data-v="nba"]').click();
    await page.locator('#picker-team').selectOption('2');
    await u.picker.locator('.pp[data-id="6001"]').click();
    await expect(u.picker.locator('.pp[data-id="6001"]')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Done' }).click();
    const p = u.widget('players').locator('.player', { hasText: 'Bo Baller' });
    await expect(p.locator('.stat')).toHaveText(['40GP', '24.1PTS', '6.2REB', '5.5AST', '47.9FG%']);
    await expect(p).toContainText('BOS · G · #0 · This season');
  });
});
