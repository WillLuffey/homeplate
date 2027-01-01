/* Lacrosse: ESPN has scores, schedules, news and pro standings, and nothing about single players.
   The fake ESPN feed has no lacrosse, so these answer it: two PLL clubs and two colleges. */
import { test, expect, expectAccessible } from './fixtures.mjs';

const oneColumn = (...items) => [{ cols: '1', items: [items] }];
const side = (homeAway, id, abbr, score, lines) => ({ homeAway, score, linescores: lines.map((value) => ({ value, displayValue: String(value) })), team: { id, abbreviation: abbr, displayName: abbr } });

async function lacrosse(page) {
  const game = (home, away) => ({ id: '401', date: '2026-01-15T19:00:00-05:00', competitions: [{ status: { period: 3, displayClock: '6:00', type: { state: 'in', shortDetail: '6:00 - 3rd' } },
    competitors: [side('home', home[0], home[1], '9', [4, 3, 2]), side('away', away[0], away[1], '7', [2, 2, 3])] }] });
  const row = (id, abbr, wins, losses) => ({ team: { id, abbreviation: abbr, displayName: abbr }, stats: [{ name: 'wins', value: wins, displayValue: String(wins) }, { name: 'losses', value: losses, displayValue: String(losses) },
    { name: 'winPercent', value: wins / (wins + losses), displayValue: (wins / (wins + losses)).toFixed(3) }, { name: 'pointDifferential', value: wins - losses, displayValue: String(wins - losses) }] });
  await page.route(/\/sports\/lacrosse\//, (route) => {
    const url = route.request().url();
    const g = /college/.test(url) ? game(['163', 'PRIN'], ['87', 'ND']) : game(['127632', 'ATL'], ['127631', 'ARC']);
    const body = /standings/.test(url) ? { children: [{ name: 'Eastern Conference', standings: { entries: [row('127632', 'ATL', 3, 9), row('122997', 'CAN', 8, 4)] } }] }
      : /summary/.test(url) ? { header: { competitions: g.competitions }, boxscore: { teams: [], players: [] } }
        : /scoreboard|schedule/.test(url) ? { events: [g] } : {};
    return route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
  });
}

test.describe('the PLL tab', () => {
  test.use({ savedSettings: { leagues: ['nhl', 'pll'], view: 'pll', favorites: { pll: { teams: ['127632'], players: [] } }, mainTeam: 'pll:127632', layout: oneColumn('games', 'standings') } });
  test('shows the live game and the standings', async ({ page }) => {
    await lacrosse(page);
    await page.goto('/pll');
    await expect(page.locator('[data-w="games"]')).toContainText('6:00 - 3rd');
    await expect(page.locator('[data-w="standings"] tbody tr')).toHaveCount(2);
    await expect(page.locator('[data-w="standings"]')).toContainText('PCT');
    await expectAccessible(page, 'PLL tab');
  });
  test('a game page has the score by quarter and no player links', async ({ page }) => {
    await lacrosse(page);
    await page.goto('/#/game/pll/401');
    await expect(page.locator('#detail')).toContainText('ATL');
    await expect(page.locator('#detail table').first().locator('thead')).toContainText('3');
    await expect(page.locator('#detail [data-nav^="player|"]')).toHaveCount(0);
  });
});

test.describe('a college lacrosse tab', () => {
  test.use({ savedSettings: { leagues: ['nhl', 'ncaaml'], view: 'ncaaml', favorites: { ncaaml: { teams: ['163'], players: [] } }, mainTeam: 'ncaaml:163', layout: oneColumn('games', 'standings') } });
  test('says ESPN has no standings, and the team page leaves them out', async ({ page }) => {
    await lacrosse(page);
    await page.goto('/ncaaml');
    await expect(page.locator('[data-w="games"]')).toContainText('6:00 - 3rd');
    await expect(page.locator('[data-w="standings"]')).toContainText('ESPN has no NCAAM Lacrosse standings.');
    await page.goto('/#/team/ncaaml/163');
    await expect(page.locator('#detail')).toContainText('Princeton Tigers');
    await expect(page.locator('#detail')).not.toContainText('Standings');
  });
});

test.describe('My Sports with a college lacrosse main team', () => {
  test.use({ savedSettings: { leagues: ['ncaaml', 'pll'], view: 'home', favorites: { ncaaml: { teams: ['163'], players: [] } }, mainTeam: 'ncaaml:163', layout: oneColumn('standings') } });
  test('the Standings card shows a league that has a table', async ({ page }) => {
    await lacrosse(page);
    await page.goto('/');
    await expect(page.locator('[data-w="standings"] tbody tr').first()).toBeVisible();
    await expect(page.locator('[data-w="standings"]')).not.toContainText('ESPN has no');
  });
});

test.describe('a PLL ticket', () => {
  test.use({ savedSettings: { leagues: ['pll'], view: 'pll', heroTicket: 'stub', favorites: { pll: { teams: ['127632'], players: [] } }, mainTeam: 'pll:127632', layout: oneColumn('myteams', 'season') } });
  test('counts goals, not points, and says the PLL has no season dates', async ({ page }) => {
    await lacrosse(page);
    await page.goto('/pll');
    const card = page.locator('[data-w="myteams"]');
    await expect(card).toContainText('Goal diff');
    await expect(card).not.toContainText('Point diff');
    await expect(page.locator('[data-w="season"]')).toContainText("PLL season dates aren't available.");
  });
});
