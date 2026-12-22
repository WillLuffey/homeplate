import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('games and the date strip', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the strip shows one week around today and marks it', async ({ page }) => {
    const days = ui(page).games.locator('[data-act="date-pick"]');
    await expect(days).toHaveCount(7); // 3 back + today + 3 ahead
    await expect(days.first()).toHaveAttribute('data-v', '20260112');
    await expect(days.last()).toHaveAttribute('data-v', '20260118');
    await expect(ui(page).games.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(ui(page).games.locator('[data-v="20260115"] .dot')).toBeVisible();
  });

  test('next, previous and Today move between days', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Next day' }).click();
    await expect(g).toContainText('Tomorrow');
    await expect(g).toContainText('1 game');
    await expect(ui(page).gameRow('9008')).toContainText('Edmonton Oilers');
    await expect(ui(page).gameRow('9008')).toContainText('7:00 PM');

    await g.getByRole('button', { name: 'Previous day' }).click();
    await g.getByRole('button', { name: 'Previous day' }).click();
    await expect(g).toContainText('Yesterday');
    await expect(ui(page).gameRow('9003')).toContainText('Final');
    await expect(ui(page).gameRow('9003').locator('.started')).toContainText(/Started \d{1,2}:\d{2}/);
    await expect(ui(page).gameRow('9003').locator('.tm.lost')).toContainText('New York Rangers');

    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(g).toContainText('4 games');
  });

  test('picking a day with no games says so', async ({ page }) => {
    const g = ui(page).games;
    await g.locator('[data-act="date-pick"][data-v="20260117"]').click();
    await expect(g).toContainText('No games scheduled.');
    await expect(g).toContainText('0 games');
    await expect(g.locator('[data-v="20260117"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('the week slides a day at a time past either end, and Today brings it back', async ({ page }) => {
    const g = ui(page).games;
    const days = g.locator('.day');
    const range = async (first, last) => {
      await expect(days).toHaveCount(7);
      await expect(days.first()).toHaveAttribute('data-v', first);
      await expect(days.last()).toHaveAttribute('data-v', last);
    };
    // Picking a day already shown doesn't move the week.
    await g.locator('[data-act="date-pick"][data-v="20260112"]').click();
    await expect(g.locator('[data-v="20260112"]')).toHaveAttribute('aria-pressed', 'true');
    await range('20260112', '20260118');
    await g.getByRole('button', { name: 'Previous day' }).click();
    await range('20260111', '20260117');
    await g.locator('[data-act="date-pick"][data-v="20260117"]').click();
    await g.getByRole('button', { name: 'Next day' }).click();
    await range('20260112', '20260118');
    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await range('20260112', '20260118');
    await expect(g.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('a day that fails to load keeps the strip, so you can step back off it', async ({ page }) => {
    const g = ui(page).games;
    await expect(g.locator('.game').first()).toBeVisible();
    await page.route('**/scoreboard**', (r) => r.fulfill({ status: 500, body: '' }));
    await g.locator('.day[data-v="20260112"]').click();
    await g.getByRole('button', { name: 'Previous day' }).click(); // a day nothing has fetched yet
    await expect(g.locator('.err')).toBeVisible();
    await expect(g.locator('.day')).toHaveCount(7);
    await expect(g.getByRole('button', { name: 'Previous day' })).toBeFocused();
    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(g.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('the Favorites filter shows only favorite teams', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Favorites', exact: true }).click();
    await expect(g.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(g.locator('.game')).toHaveCount(1);
    await expect(g).toContainText('1 game');
    // Jan 19 is just past the week on screen.
    await g.locator('[data-act="date-pick"][data-v="20260118"]').click();
    await g.getByRole('button', { name: 'Next day' }).click();
    await expect(g).toContainText('None of your teams play this day.');

    // The choice is remembered after a reload.
    await page.reload();
    await expect(ui(page).games.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('game details', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('a finished game shows scoring, three stars, and an ESPN link', async ({ page }) => {
    const row = ui(page).gameRow('9004');
    await row.getByRole('button').first().click();
    await expect(row.locator('.game-main')).toHaveAttribute('aria-expanded', 'true');
    const detail = row.locator('.detail');
    await expect(detail).toContainText('Scoring');
    await expect(detail.locator('.goal')).toHaveCount(5);
    // Audit from the top: opening a game can leave buttons half under the sticky top bar, which reads as too small to tap.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectAccessible(page, 'a game with its details open');
    await expect(detail).toContainText('1st Period 10:00');
    // Line score with overtime and shootout columns.
    await expect(detail.locator('table.ls thead th')).toHaveText(['Team', '1', '2', '3', 'OT', 'SO', 'T']) // "Team" is for screen readers only;
    await expect(detail.locator('table.ls tbody tr').nth(1)).toHaveText('TOR011013');
    await expect(detail).toContainText('Three stars');
    await expect(detail).toContainText('Star Player');
    await expect(detail).toContainText('Season series: Series tied 1-1');
    await expect(detail.getByRole('link', { name: /Watch highlights on ESPN/ })).toHaveAttribute('href', 'https://www.espn.com/video/clip/_/id/9004/game-highlights');
    await expect(detail.getByRole('link', { name: /Full game page on ESPN/ })).toHaveAttribute('href', 'https://www.espn.com/nhl/game/_/gameId/9004');

    await row.locator('.game-main').click();
    await expect(row.locator('.detail')).toHaveCount(0);
  });

  test('an upcoming game shows venue, TV, odds and probable starters', async ({ page }) => {
    const row = ui(page).gameRow('9007');
    await row.locator('.game-main').click();
    const detail = row.locator('.detail');
    await expect(detail).toContainText('Oilers Arena, Testville');
    await expect(detail).toContainText('ESPN+');
    await expect(detail).toContainText('Line: EDM -150 · O/U 6.5');
    await expect(detail).toContainText('Probable starters');
    await expect(detail).toContainText('NYR: NYR Goalie');
  });

  test('a live game shows goals so far and team leaders', async ({ page }) => {
    const row = ui(page).gameRow('9005');
    await row.locator('.game-main').click();
    const detail = row.locator('.detail');
    await expect(detail.locator('.goal')).toHaveCount(3);
    await expect(detail).toContainText('CBJ leaders');
    await expect(detail).toContainText('PIT leaders');
  });

  test('details stay open when the games list refreshes', async ({ page }) => {
    const row = ui(page).gameRow('9004');
    await row.locator('.game-main').click();
    await expect(row.locator('.goal')).toHaveCount(5);
    await ui(page).games.getByRole('button', { name: 'All', exact: true }).click();
    await expect(ui(page).gameRow('9004').locator('.goal')).toHaveCount(5);
  });
});

test.describe('where to watch', () => {
  // Network names as ESPN lists them, and the official page each should link to.
  const CASES = [
    ['ESPN+', 'https://plus.espn.com/'],
    ['ESPN Unlimited', 'https://plus.espn.com/'],
    ['ESPN', 'https://www.espn.com/watch/'],
    ['ESPN2', 'https://www.espn.com/watch/'],
    ['ESPNU', 'https://www.espn.com/watch/'],
    ['SEC Network', 'https://www.espn.com/watch/'],
    ['ACCN', 'https://www.espn.com/watch/'],
    ['ABC', 'https://www.espn.com/watch/'],
    ['Prime Video', 'https://www.amazon.com/primevideo'],
    ['Peacock', 'https://www.peacocktv.com/sports'],
    ['NBC', 'https://www.nbcsports.com/watch'],
    ['USA Net', 'https://www.nbcsports.com/watch'],
    ['FOX', 'https://www.foxsports.com/live'],
    ['FS1', 'https://www.foxsports.com/live'],
    ['BTN', 'https://www.foxsports.com/live'],
    ['CBS', 'https://www.paramountplus.com/'],
    ['Paramount+', 'https://www.paramountplus.com/'],
    ['TNT', 'https://www.max.com/sports'],
    ['truTV', 'https://www.max.com/sports'],
    ['HBO Max', 'https://www.max.com/sports'],
    ['Apple TV', 'https://tv.apple.com/'],
    ['MLS Season Pass', 'https://tv.apple.com/'],
    ['Netflix', 'https://www.netflix.com/'],
    ['YouTube TV', 'https://tv.youtube.com/'],
    ['NFL Network', 'https://www.nfl.com/plus/'],
    ['NBA TV', 'https://www.nba.com/watch'],
    ['NBA League Pass', 'https://www.nba.com/watch'],
    ['MLB.TV', 'https://www.mlb.com/tv'],
    ['MLB Network', 'https://www.mlb.com/tv'],
    ['NHL Network', 'https://www.nhl.com/info/how-to-watch'],
    ['FanDuel Sports Network Ohio', 'https://www.fanduelsportsnetwork.com/'],
    ['Sportsnet', 'https://www.sportsnet.ca/'],
    ['Sportsnet Ontario', 'https://www.sportsnet.ca/'],
    ['TSN2', 'https://www.tsn.ca/live'],
    ['ION', 'https://www.wnba.com/watch'],
    ['WNBA League Pass', 'https://www.wnba.com/watch'],
    // Local and unknown channels get no link.
    ['KSNV', ''],
    ['Marquee Sports Network', ''],
    ['MSG', ''],
    ['', ''],
  ];

  test('each network links to its official watch page', async ({ page }) => {
    await page.goto('/');
    const got = await page.evaluate((names) => names.map((n) => window.HP.watchUrl(n)), CASES.map(([n]) => n));
    expect(Object.fromEntries(CASES.map(([n], i) => [n, got[i]]))).toEqual(Object.fromEntries(CASES));
  });
});

test.describe('quick filters', () => {
  test.use({ savedSettings: { gamesFilter: '', favorites: { nhl: { teams: ['13'], players: [] }, nba: { teams: ['2'], players: [] } }, leagues: ['nhl', 'nba'] } });

  test('Games starts on Favorites on My Teams, and each sport can be switched off from the chips', async ({ page }) => {
    await page.goto('/');
    const g = ui(page).games;
    await expect(g.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await g.getByRole('button', { name: 'All', exact: true }).click();
    await expect(g.locator('.lg-head')).toHaveText([/NBA/, /NHL/]);
    const nba = g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' });
    await nba.click();
    await expect(nba).toHaveAttribute('aria-pressed', 'false');
    await expect(ui(page).gameRow('9101', 'nba')).toHaveCount(0);
    await expect(ui(page).gameRow('9007')).toBeVisible();
    // The last sport left on cannot be switched off, and the choice survives a reload.
    await g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NHL' }).click();
    await expect(g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NHL' })).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('My Teams has the same quick filters', async ({ page }) => {
    await page.goto('/');
    const m = ui(page).widget('myteams');
    await expect(m.locator('.hero')).toHaveCount(2);
    await m.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' }).click();
    await expect(m.locator('.hero')).toHaveCount(1);
    await expect(m.locator('.hero')).toContainText('New York Rangers');
    await m.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' }).click();
    await expect(m.locator('.hero')).toHaveCount(2);
  });
});
