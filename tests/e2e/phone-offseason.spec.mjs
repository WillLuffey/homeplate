import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const MYTEAMS = (favorites) => ({ layout: [{ cols: '1', items: [['myteams'], ['games']] }], favorites, leagues: ['nhl', 'nba'] });

test.describe('My Sports with teams between seasons', () => {
  test.use({ savedSettings: MYTEAMS({ nhl: { teams: ['29', '7', '23', '21'], players: [] } }) });

  test('teams with nothing scheduled share one compact list under the teams that have games', async ({ page }) => {
    await page.goto('/');
    const m = ui(page).widget('myteams');
    await expect(m.locator('.hero')).toHaveCount(1); // the Blue Jackets have a game
    await expect(m.locator('.hero')).toContainText('Blue Jackets');
    const idle = m.locator('.idle-list');
    await expect(idle.locator('.day-head')).toContainText('No upcoming games');
    await expect(idle.locator('.hl-row')).toHaveCount(3);
    await expect(idle.locator('.hl-row').first()).toContainText('No upcoming games');
    await expect(idle.locator('.hl-row', { hasText: 'Maple Leafs' })).toContainText('Last: W 3–2');
    await expectAccessible(page, 'my teams with an idle list', '[data-w="myteams"]');
  });
});

test.describe('My Sports with one team between seasons', () => {
  test.use({ savedSettings: MYTEAMS({ nhl: { teams: ['29', '7'], players: [] } }) });

  test('the one idle team is listed under the team that has a game', async ({ page }) => {
    await page.goto('/');
    const m = ui(page).widget('myteams');
    await expect(m.locator('.hero')).toHaveCount(1);
    await expect(m.locator('.hero')).toContainText('Blue Jackets');
    await expect(m.locator('.idle-list .day-head')).toContainText('1 team');
    await expect(m.locator('.idle-list .day-head')).not.toContainText('1 teams');
    await expect(m.locator('.idle-list .hl-row')).toHaveCount(1);
  });
});

test.describe('My Sports with only an idle team', () => {
  test.use({ savedSettings: { ...MYTEAMS({ nhl: { teams: ['7'], players: [] } }), mainTeam: 'nhl:7' } });

  test('a team on show by itself keeps its card', async ({ page }) => {
    await page.goto('/');
    const m = ui(page).widget('myteams');
    await expect(m.locator('.hero')).toContainText('No upcoming games scheduled');
    await expect(m.locator('.idle-list')).toHaveCount(0);
  });
});

test.describe('league tabs on a phone', () => {
  test.use({ viewport: { width: 360, height: 740 }, savedSettings: { leagues: ['nfl', 'nba', 'nhl', 'mlb', 'mls', 'wnba', 'ncaaf', 'ncaam'], favorites: { nhl: { teams: ['29'], players: [] } } } });

  test('fade the edge where more tabs wait, and drop it at the end', async ({ page }) => {
    await page.goto('/');
    const tabs = page.locator('#tabs');
    await expect(tabs).toHaveAttribute('data-fade', 'end');
    await tabs.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
    await expect(tabs).toHaveAttribute('data-fade', 'start');
  });

  test('a sport picker lists every league and opens one in a tap', async ({ page }) => {
    await page.goto('/');
    const btn = page.getByRole('button', { name: /choose a sport/ });
    const menu = page.locator('#tabs-menu');
    await expect(menu).toBeHidden();
    await btn.click();
    await expect(menu.locator('.tab')).toHaveCount(11); // My Sports plus eight leagues, then Teams and Players
    await expectAccessible(page, 'the sport picker');
    await menu.getByRole('link', { name: 'NCAAM' }).click();
    await expect(menu).toBeHidden();
    await expect(ui(page).tab('NCAAM')).toHaveAttribute('aria-current', 'page');
    await expect(btn).toContainText('NCAAM');
    await btn.click(); await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  });
});

test.describe('Games: live elsewhere', () => {
  test.use({ savedSettings: { gamesFilter: '', layout: [{ cols: '1', items: [['games']] }], favorites: { nhl: { teams: ['13'], players: [] } }, leagues: ['nhl', 'nba'] } });

  test('Favorites can also list games that are live now, and the choice is kept', async ({ page }) => {
    await page.goto('/');
    const g = ui(page).games;
    const live = g.getByRole('button', { name: 'Live elsewhere' });
    await expect(g.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(live).toHaveAttribute('aria-pressed', 'false');
    await expect(g.locator('.game.live, .game:has(.chip.live)')).toHaveCount(0);
    await live.click();
    await expect(live).toHaveAttribute('aria-pressed', 'true');
    await expect(g.locator('.game:has(.chip.live)').first()).toBeVisible();
    await page.reload();
    await expect(g.getByRole('button', { name: 'Live elsewhere' })).toHaveAttribute('aria-pressed', 'true');
    // The button belongs to Favorites only.
    await g.getByRole('button', { name: 'All', exact: true }).click();
    await expect(g.getByRole('button', { name: 'Live elsewhere' })).toHaveCount(0);
  });
});
