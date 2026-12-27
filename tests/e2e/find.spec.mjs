import { test, expect, expectAccessible } from './fixtures.mjs';

const nav = (page, name) => page.locator('#tabs').getByRole('link', { name, exact: true });
const rows = (page) => page.locator('#browse-res .find-row');
const all = (page) => page.locator('#browse-res [data-sec="all"]');
const searchesOf = (page) => {
  const searches = [];
  page.on('request', (r) => { if (/\/common\/v3\/search\?/.test(r.url())) searches.push(new URL(r.url()).searchParams.get('query')); });
  return searches;
};

test.describe('the Teams and Players pages', () => {
  test('the header leads to them after a divider, at addresses of their own', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#tabs .tab-sep + .tab')).toHaveText('Teams'); // the sports are before the divider
    await nav(page, 'Teams').click();
    await expect(page).toHaveURL(/\/teams$/);
    await expect(page.getByRole('heading', { name: 'Teams', exact: true })).toBeVisible();
    await expect(nav(page, 'Teams')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#edit-layout')).toBeHidden();
    await nav(page, 'Players').click();
    await expect(page).toHaveURL(/\/players$/);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Teams', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Teams', exact: true })).toBeVisible();
    await page.goto('/'); // the bare address still opens the dashboard last used
    await expect(page.locator('[data-w="myteams"]')).toBeVisible();
    await expect(page.locator('#edit-layout')).toBeVisible();
  });

  test('teams are grouped by conference and division, with a tab for each sport', async ({ page }) => {
    await page.goto('/teams');
    await expect(page.locator('#browse-tabs').getByRole('tab', { name: /^NHL/ })).toBeVisible();
    await expect(page.locator('#browse-res').getByRole('heading', { name: 'Your teams' })).toBeVisible();
    await expect(all(page).getByRole('heading', { name: /Metropolitan/ })).toBeVisible(); // the main team's league opens
    const tabs = page.locator('#browse-tabs');
    await tabs.getByRole('tab', { name: 'NBA', exact: true }).click();
    await expect(tabs.getByRole('tab', { name: 'NBA', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(all(page).getByRole('heading', { name: /Pacific/ })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.getByRole('tab', { selected: true })).toBeFocused();
    await expect(tabs.getByRole('tab', { name: 'NBA', exact: true })).toHaveAttribute('aria-selected', 'false');
    await expectAccessible(page, 'the Teams page', '#layout');
  });

  test('typing finds a team in any sport, and Enter opens its page', async ({ page }) => {
    await page.goto('/teams');
    await page.locator('#browse-q').fill('lakers');
    await expect(page.locator('#browse-tabs')).toBeHidden();
    await expect(rows(page).first()).toContainText('Los Angeles Lakers'); // the pro team ranks first
    await expect(rows(page).first()).toContainText('NBA');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/team\/nba\/13$/);
    await expect(page.locator('#detail')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#browse-q')).toHaveValue('lakers');
  });

  test('the slash key goes to the search box, and arrow keys move through results', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await expect(page).toHaveURL(/\/teams$/);
    await expect(page.locator('#browse-q')).toBeFocused();
    await page.keyboard.type('new york');
    expect(await rows(page).count()).toBeGreaterThan(2);
    await page.keyboard.press('ArrowDown');
    await expect(rows(page).nth(0)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(rows(page).nth(1)).toBeFocused();
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
    await expect(page.locator('#browse-q')).toBeFocused();
  });

  test('slash typed in another box does not leave the page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Customize HomePlate' }).click();
    await page.getByRole('button', { name: 'Close settings' }).focus();
    await page.keyboard.press('/');
    await expect(page).not.toHaveURL(/teams/);
  });

  test('a team page is left for the search box by the slash key', async ({ page }) => {
    await page.goto('/#/team/nba/13');
    await expect(page.locator('#detail')).toBeVisible();
    await page.keyboard.press('/');
    await expect(page.locator('#browse-q')).toBeFocused();
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('the star follows a team, keeps its place, and the dashboard shows it', async ({ page }) => {
    await page.goto('/teams');
    await page.locator('#browse-tabs').getByRole('tab', { name: 'NBA', exact: true }).click();
    const star = all(page).getByRole('button', { name: 'Follow Los Angeles Lakers (NBA)' });
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    await star.focus();
    await page.keyboard.press('Enter');
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    await expect(star).toBeFocused();
    await expect(page.locator('[data-sec="mine"]')).toContainText('Lakers');
    await nav(page, 'My Sports').click();
    await expect(page.locator('[data-w="myteams"]')).toContainText('Lakers');
  });

  test('the school toast updates the stars', async ({ page }) => {
    await page.goto('/teams');
    await page.locator('#browse-q').fill('duke');
    await page.getByRole('button', { name: /^Follow Duke Blue Devils/ }).first().click();
    await page.locator('.toast').getByRole('button', { name: 'Follow' }).click();
    // the toast offers the school's other sports among the tabs that are on (men's basketball and football are)
    for (const lg of ['NCAAF', 'NCAAM']) await expect(page.locator('#browse-res').getByRole('button', { name: `Follow Duke Blue Devils (${lg})` })).toHaveAttribute('aria-pressed', 'true');
  });

  test('players are browsed a team at a time, and searched as the name is typed', async ({ page }) => {
    const searches = searchesOf(page);
    await page.goto('/players');
    await expect(page.locator('#layout')).toContainText('sent to ESPN as you type');
    await page.locator('#browse-tabs').getByRole('tab', { name: 'NBA', exact: true }).click();
    await page.locator('#browse-team').selectOption('13');
    await expect(page.locator('#browse-team')).toHaveValue('13');
    await expect(page.getByRole('button', { name: 'Team page ›' })).toHaveAttribute('data-nav', 'team|nba|13');
    await expect(all(page).locator('.find-row').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Team page ›' })).toBeVisible();
    await expectAccessible(page, 'the Players page', '#layout');
    await page.locator('#browse-q').pressSequentially('le');
    await page.clock.runFor(1000);
    expect(searches).toEqual([]); // two letters are not sent
    await page.locator('#browse-q').pressSequentially('bron', { delay: 20 });
    await expect(page.locator('#browse-status')).toContainText('2 players');
    await expect(rows(page)).toHaveCount(2);
    expect(searches).toEqual(['lebron']); // one request, not one a letter
    await expect(rows(page).first()).toContainText('LeBron James');
    await expect(page.locator('#browse-status')).toContainText('2 players');
    await page.locator('#browse-q').press('Enter');
    await expect(page).toHaveURL(/#\/player\/nba\/1966$/);
  });

  test('a misspelled player shows the closest name', async ({ page }) => {
    await page.goto('/players');
    await page.locator('#browse-q').fill('lebron jmaes');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('LeBron James');
    await expect(page.locator('#browse-status')).toContainText('No exact match');
  });

  test('leaving before the pause ends sends nothing', async ({ page }) => {
    const searches = searchesOf(page);
    await page.goto('/players');
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await page.locator('#browse-q').fill('lebron');
    await nav(page, 'My Sports').click();
    await page.clock.runFor(2000);
    expect(searches).toEqual([]);
  });

  test('the star follows and unfollows players, and My players joins the dashboard', async ({ page }) => {
    const players = () => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).favorites.nba.players.map((p) => p.id));
    await page.goto('/players');
    await page.locator('#browse-q').fill('lebron');
    const james = page.locator('#browse-res').getByRole('button', { name: 'Follow LeBron James (NBA)' });
    const thomas = page.locator('#browse-res').getByRole('button', { name: /Follow LeBron Thomas/ });
    await james.click();
    await expect(james).toHaveAttribute('aria-pressed', 'true');
    expect(await players()).toEqual(['1966']);
    await james.click();
    await expect(james).toHaveAttribute('aria-pressed', 'false');
    expect(await players()).toEqual([]);
    await james.click(); await thomas.click();
    await page.locator('#browse-q').fill('');
    await expect(page.locator('#browse-res').getByRole('heading', { name: 'Your players' })).toBeVisible();
    const mine = page.locator('[data-sec="mine"]');
    const mineJames = mine.getByRole('button', { name: 'Follow LeBron James (NBA)' });
    await mineJames.click();
    await expect(mine.getByRole('button', { name: 'Follow LeBron James (NBA)' })).toHaveCount(0);
    await mine.getByRole('button', { name: /Follow LeBron Thomas/ }).click();
    await page.locator('#browse-q').fill('lebron');
    await james.click();
    await nav(page, 'My Sports').click();
    await expect(page.locator('[data-w="players"]')).toContainText('LeBron James');
  });

  test('a first follow still adds My players after a reload, and a reopened result still opens', async ({ page }) => {
    await page.goto('/players');
    await page.locator('#browse-q').fill('lebron');
    await page.getByRole('button', { name: 'Follow LeBron James (NBA)' }).click();
    await rows(page).first().click();
    await expect(page.locator('#detail')).toBeVisible();
    await page.keyboard.press('/');
    await expect(page).toHaveURL(/\/players$/);
    await page.goto('/');
    await expect(page.locator('[data-w="players"]')).toContainText('LeBron James');
  });

  test('Back from a page returns to the sport last used, and a team page says where it closes to', async ({ page }) => {
    await page.goto('/');
    await nav(page, 'NBA').click();
    await page.goto('/');
    await nav(page, 'Teams').click();
    await page.goBack();
    await expect(nav(page, 'NBA')).toHaveAttribute('aria-current', 'page');
    await nav(page, 'Teams').click();
    await rows(page).first().click();
    await page.locator('#detail').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Teams', exact: true })).toBeVisible();
  });

  test('Back from Teams returns to the team page it was opened from', async ({ page }) => {
    await page.goto('/nba');
    await page.evaluate(() => { location.hash = '#/team/nba/13'; });
    await expect(page.locator('#detail')).toBeVisible();
    await page.keyboard.press('/');
    await expect(page.locator('#browse-q')).toBeFocused();
    await page.goBack();
    await expect(page.locator('#dt-h')).toContainText('Lakers');
  });

  test('a page opened from search results has a breadcrumb back to them', async ({ page }) => {
    await page.goto('/teams');
    await page.locator('#browse-q').fill('new york');
    const last = rows(page).last();
    await last.scrollIntoViewIfNeeded();
    const at = await page.evaluate(() => window.scrollY);
    await last.click();
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(page.locator('#detail').getByRole('button', { name: 'Close', exact: true })).toBeVisible();
    await crumbs.getByRole('button', { name: /Teams results for “new york”$/ }).click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect(page.locator('#browse-q')).toHaveValue('new york');
    await expect(rows(page).last()).toBeInViewport();
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - at)).toBeLessThan(5);
  });

  test('unfollowing from your own list stays there', async ({ page }) => {
    await page.goto('/teams');
    const mine = page.locator('[data-sec="mine"]');
    await mine.getByRole('button', { name: 'Follow Columbus Blue Jackets (NHL)' }).focus();
    await page.keyboard.press('Enter');
    await expect(mine).toHaveCount(0);
    await expect(page.locator('#browse-tabs [aria-selected="true"]')).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('says so when no player matches or a lookup fails', async ({ page }) => {
    await page.goto('/players');
    await page.locator('#browse-q').fill('zzzzqq');
    await page.locator('#browse-q').press('Enter');
    await expect(page.locator('#browse-status')).toContainText('No players found');
    await page.route(/\/common\/v3\/search\?/, (route) => route.fulfill({ status: 500, body: '{}', headers: { 'access-control-allow-origin': '*' } }));
    await page.locator('#browse-q').fill('lebron');
    await page.locator('#browse-q').press('Enter');
    await expect(page.locator('#browse-status')).toContainText("Couldn't search for players");
    await page.route(/\/roster/, (route) => route.fulfill({ status: 500, body: '{}', headers: { 'access-control-allow-origin': '*' } }));
    await page.locator('#browse-q').fill('');
    await page.locator('#browse-team').selectOption('6'); // a roster not asked for yet, so not cached
    await expect(page.locator('#browse-res')).toContainText("Couldn't load this roster");
  });

  const openTeamsOnPhone = async (page) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/');
    await page.locator('#tabs-all').click();
    await page.locator('#tabs-menu').getByRole('link', { name: 'Teams', exact: true }).click();
  };

  test('the phone picker reaches them, and they fit on a phone', async ({ page }) => {
    await openTeamsOnPhone(page);
    await expect(page.getByRole('heading', { name: 'Teams', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto('/players');
    await expect(page.locator('#browse-team')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  // An axe scan of this long page takes a second or two, so one test for every theme runs past the time limit on a busy machine.
  const PARTS = 6;
  for (let part = 0; part < PARTS; part++) {
    test(`the Teams page is accessible on a phone in every theme, part ${part + 1} of ${PARTS}`, async ({ page }) => {
      await openTeamsOnPhone(page);
      const themes = await page.evaluate(() => window.HP.THEMES.flatMap((t) => [true, false].map((light) => window.HP.themeCss(t, light))));
      for (const theme of themes.filter((_, i) => i % PARTS === part)) {
        await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
        await expectAccessible(page, `the Teams page, theme ${theme}`, '#layout');
      }
    });
  }
});

test.describe('college hockey, where ESPN has nothing about single players', () => {
  test('its teams can be followed, and the Players page leaves it out', async ({ page }) => {
    await page.goto('/teams');
    const tab = (name) => page.locator('#browse-tabs').getByRole('tab', { name, exact: true });
    await tab('NCAAM Hockey').click();
    await page.getByRole('button', { name: 'Follow Penn State Nittany Lions (NCAAM Hockey)' }).click();
    await expect(page.locator('#browse-res [data-sec="mine"]')).toContainText('Penn State');
    await nav(page, 'Players').click();
    await expect(tab('NHL')).toBeVisible();
    await expect(tab('NCAAM Hockey')).toHaveCount(0);
  });
  test('its tab opens at its own address', async ({ page }) => {
    await page.goto('/ncaawh');
    await expect(nav(page, 'NCAAW Hockey')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-w="games"]')).toBeVisible();
  });
});

/* The fake ESPN feed has no college hockey, so these answer it: Penn State (213) and Michigan (130), with a game tonight. */
async function collegeHockey(page) {
  const row = (id, abbr, record) => ({ team: { id, abbreviation: abbr, displayName: abbr }, stats: [{ name: 'overall', type: 'total', displayValue: record }] });
  const side = (homeAway, id, abbr) => ({ homeAway, team: { id, abbreviation: abbr, displayName: abbr } });
  const game = { id: '1', date: '2026-01-15T22:00:00-05:00', competitions: [{ status: { type: { state: 'pre' } }, competitors: [side('home', '213', 'PSU'), side('away', '130', 'MICH')] }] };
  await page.route(/college-hockey\//, (route) => {
    const url = route.request().url();
    const body = /standings/.test(url) ? { children: [{ name: 'Big Ten', standings: { entries: [row('213', 'PSU', '4-11-2'), row('130', 'MICH', '14-2-2')] } }] }
      : /roster/.test(url) ? { athletes: [{ id: '900', displayName: 'Casey Skater' }] }
        : /scoreboard|schedule/.test(url) ? { events: [game] } : {};
    return route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
  });
}
const followingPennState = { favorites: { ncaamh: { teams: ['213'], players: [] } }, mainTeam: 'ncaamh:213', leagues: ['nhl', 'ncaamh'] };
const oneColumn = (...items) => [{ cols: '1', items: [items] }];

test.describe('college hockey standings', () => {
  test('a team page ranks by record, with no place numbers, places or player pages', async ({ page }) => {
    await collegeHockey(page);
    await page.goto('/#/team/ncaamh/213');
    const table = page.locator('#detail table').filter({ hasText: 'Overall' });
    await expect(table.locator('tbody tr')).toHaveText([/14-2-2/, /4-11-2/]);
    await expect(table.locator('.rk')).toHaveCount(0);
    await expect(page.locator('#detail .dt-teamhead .dt-sub')).toHaveText("Men's College Hockey");
    await expect(page.locator('#detail .dt-roster')).toContainText('Casey Skater');
    await expect(page.locator('#detail [data-nav^="player|"]')).toHaveCount(0);
    await page.goto('/#/player/ncaamh/900');
    await expect(page.locator('#detail')).not.toContainText('Casey Skater');
  });

  for (const [name, look] of [['cards', { heroStyle: 'cards' }], ['compact list', { heroStyle: 'list' }], ['ticket', { heroTicket: 'stub' }]]) {
    test.describe(`on the dashboard as a ${name}`, () => {
      test.use({ savedSettings: { ...followingPennState, ...look, layout: oneColumn('myteams') } });
      test('My teams shows the record without a place', async ({ page }) => {
        await collegeHockey(page);
        await page.goto('/');
        const card = page.locator('[data-w="myteams"]');
        await expect(card).toContainText('4-11-2');
        await expect(card).not.toContainText('Big Ten');
        await expect(card.locator('.tkt-tape', { hasText: 'PSU' })).toHaveCount(0);
      });
    });
  }

  test.describe('on its own tab', () => {
    test.use({ savedSettings: { ...followingPennState, view: 'ncaamh', layout: oneColumn('standings', 'players', 'leaders') } });
    test('the widgets number nothing and say ESPN has no player numbers', async ({ page }) => {
      await collegeHockey(page);
      await page.goto('/ncaamh');
      const standings = page.locator('[data-w="standings"]');
      await expect(standings.locator('tbody tr')).toHaveText([/14-2-2/, /4-11-2/]);
      await expect(standings.locator('.rk')).toHaveCount(0);
      await expect(page.locator('[data-w="players"]')).toContainText('ESPN has no player stats for this sport.');
      await expect(page.locator('[data-w="leaders"]')).toContainText('ESPN has no NCAAM Hockey leaders.');
    });
    test('the team picker offers players from leagues that have them', async ({ page }) => {
      await collegeHockey(page);
      await page.goto('/ncaamh');
      await page.getByRole('button', { name: 'Customize HomePlate' }).click();
      await page.locator('#drawer [data-act="open-picker"][data-v="players"]').click();
      const leagues = page.locator('#picker-b .lg-bar');
      await expect(leagues.getByRole('button', { name: 'NHL' })).toHaveAttribute('aria-pressed', 'true');
      await expect(leagues.getByRole('button', { name: 'NCAAM Hockey' })).toHaveCount(0);
    });
  });
});
