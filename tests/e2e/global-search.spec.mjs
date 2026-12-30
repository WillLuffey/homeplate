import { test, expect, expectAccessible } from './fixtures.mjs';

const box = (page) => page.getByRole('dialog', { name: 'Search HomePlate' });
const input = (page) => page.getByRole('combobox', { name: 'Search sports, teams and players' });
const options = (page) => page.locator('#gs-list [role="option"]');
const group = (page, name) => page.locator('#gs-list').getByRole('group', { name, exact: true });
const chip = (page, row, name) => box(page).getByRole('group', { name: row }).getByRole('button', { name, exact: true });
const searchesOf = (page) => {
  const searches = [];
  page.on('request', (r) => { if (/\/common\/v3\/search\?/.test(r.url())) searches.push(Object.fromEntries(new URL(r.url()).searchParams)); });
  return searches;
};
const open = async (page, path = '/') => {
  await page.goto(path);
  await page.getByRole('button', { name: 'Search HomePlate' }).click();
  await expect(input(page)).toBeFocused();
};

test.describe('search everything', () => {
  test('the header button opens it with your teams and sports before anything is typed', async ({ page }) => {
    const searches = searchesOf(page);
    await open(page);
    await expect(group(page, 'Your teams')).toContainText('Columbus Blue Jackets');
    await expect(group(page, 'Your sports')).toContainText('NHL');
    await expect(input(page)).toHaveAttribute('aria-expanded', 'true');
    await expectAccessible(page, 'the search box', '#gsearch');
    expect(searches).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(box(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Search HomePlate' })).toBeFocused();
  });

  test('teams are suggested as you type, and Enter opens the first one’s page', async ({ page }) => {
    await open(page);
    await input(page).fill('lakers');
    await expect(options(page).first()).toContainText('Los Angeles Lakers');
    await expect(input(page)).toHaveAttribute('aria-activedescendant', 'gs-o-0');
    await page.keyboard.press('Enter');
    await expect(box(page)).toBeHidden();
    await expect(page).toHaveURL(/#\/team\/nba\/13$/);
    await expect(page.locator('#dt-h')).toContainText('Lakers');
  });

  test('a player is found at ESPN, chosen with the arrow keys, and opened', async ({ page }) => {
    const searches = searchesOf(page);
    await open(page);
    await input(page).fill('lebron');
    await expect(group(page, 'Players')).toContainText('LeBron James');
    await expect(box(page)).toContainText('looked up at ESPN');
    expect(searches.map((s) => s.query)).toEqual(['lebron']); // one request after the pause, not one a letter
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await expect(options(page).filter({ hasText: 'LeBron James' })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/player\/nba\//);
  });

  test('a sport opens its tab, even one that was switched off', async ({ page }) => {
    await open(page);
    await input(page).fill('premier');
    await group(page, 'Sports').getByRole('option', { name: 'Premier League Soccer' }).click();
    await expect(page).toHaveURL(/\/epl$/);
    await expect(page.locator('#tabs').getByRole('link', { name: 'EPL', exact: true })).toHaveAttribute('aria-current', 'page');
  });

  test('it leaves a team page for the sport chosen', async ({ page }) => {
    await page.goto('/#/team/nba/13');
    await expect(page.locator('#detail')).toBeVisible();
    await page.keyboard.press('/');
    await input(page).fill('nfl');
    await options(page).filter({ hasText: 'NFL' }).first().click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect(page).toHaveURL(/\/nfl$/);
  });

  test('players only: nothing else is suggested', async ({ page }) => {
    await open(page);
    await chip(page, 'Show', 'Players').click();
    await expect(chip(page, 'Show', 'Players')).toHaveAttribute('aria-pressed', 'true');
    await input(page).fill('james');
    await expect(group(page, 'Players')).toBeVisible();
    await expect(group(page, 'Teams')).toHaveCount(0);
    await expect(group(page, 'Sports')).toHaveCount(0);
    await chip(page, 'Show', 'Everything').click();
    await expect(chip(page, 'Show', 'Players')).toHaveAttribute('aria-pressed', 'false');
  });

  test('one or several sports, and leagues within them', async ({ page }) => {
    const searches = searchesOf(page);
    await open(page);
    await chip(page, 'Sport', 'Hockey').click();
    await input(page).fill('columbus');
    await expect(group(page, 'Teams')).toContainText('Blue Jackets');
    await expect(options(page).filter({ hasText: 'Crew' })).toHaveCount(0);
    await expect.poll(() => searches.map((s) => s.sport)).toContain('hockey');
    await chip(page, 'Sport', 'Soccer').click();
    await expect(options(page).filter({ hasText: 'Columbus Crew' })).toHaveCount(1);
    await chip(page, 'League', 'MLS').click(); // soccer narrowed to MLS; hockey stays whole
    await expect(options(page).filter({ hasText: 'Blue Jackets' })).toHaveCount(1);
    await chip(page, 'League', 'NHL').click();
    await expect(options(page).filter({ hasText: 'Ohio State' })).toHaveCount(0);
    await chip(page, 'Sport', 'All').click();
    await expect(box(page).getByRole('group', { name: 'League' })).toHaveCount(0);
  });

  test('teams only sends nothing to ESPN', async ({ page }) => {
    const searches = searchesOf(page);
    await open(page);
    await chip(page, 'Show', 'Teams').click();
    await input(page).fill('new york');
    await expect(group(page, 'Teams')).toBeVisible();
    await expect(page.locator('#gs-note')).toBeHidden();
    await page.waitForTimeout(500);
    expect(searches).toEqual([]);
  });

  test('following only matches your own teams on the device', async ({ page }) => {
    const searches = searchesOf(page);
    await open(page);
    await chip(page, 'Show', '★ Following only').click();
    await input(page).fill('blue');
    await expect(options(page).filter({ hasText: 'Blue Jackets' })).toHaveCount(1);
    await expect(options(page).filter({ hasText: 'Blue Jays' })).toHaveCount(0);
    await input(page).fill('lakers');
    await expect(box(page)).toContainText('Nothing matches');
    expect(searches).toEqual([]);
  });

  test('a long list offers the rest of one kind', async ({ page }) => {
    await open(page);
    await input(page).fill('state');
    await options(page).filter({ hasText: 'Show all matching teams' }).click();
    await expect(chip(page, 'Show', 'Teams')).toHaveAttribute('aria-pressed', 'true');
    expect(await options(page).count()).toBeGreaterThan(6);
    await expect(input(page)).toBeFocused();
  });

  test('slash and Ctrl+K open it; slash typed inside it is only a slash', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await expect(input(page)).toBeFocused();
    await page.keyboard.type('a/b');
    await expect(input(page)).toHaveValue('a/b');
    await page.getByRole('button', { name: 'Close search' }).click();
    await page.keyboard.press('Control+k');
    await expect(input(page)).toHaveValue('a/b'); // still there, selected, so typing replaces it
    await page.keyboard.type('jets');
    await expect(input(page)).toHaveValue('jets');
  });

  test('a failed player search says so and can be tried again', async ({ page }) => {
    let fail = true;
    await page.context().route(/\/common\/v3\/search\?/, (route) => (fail ? route.fulfill({ status: 500, body: '{}', headers: { 'access-control-allow-origin': '*' } }) : route.fallback()));
    await open(page);
    await input(page).fill('lebron');
    await expect(box(page)).toContainText("Couldn't search for players");
    fail = false;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(group(page, 'Players')).toContainText('LeBron James');
  });

  test('a phone gets the whole screen and can still filter', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await open(page);
    await input(page).fill('jets');
    await chip(page, 'Sport', 'Hockey').click();
    await expect(options(page).first()).toContainText('Jets');
    expect(await page.evaluate(() => document.querySelector('#gsearch').scrollWidth <= document.querySelector('#gsearch').clientWidth)).toBe(true);
  });

  const widgetFull = async (page) => {
    await page.goto('/');
    await page.locator('[data-w="standings"]').getByRole('button', { name: /full screen/ }).click();
    await expect(page.locator('#wfull')).toBeVisible();
  };

  test('the header button works with a widget open full screen', async ({ page }) => {
    await widgetFull(page);
    await page.getByRole('button', { name: 'Search HomePlate' }).click();
    await expect(page.locator('#wfull')).toBeHidden();
    await page.waitForTimeout(300); // the widget's history step lands after the box has opened
    await expect(input(page)).toBeFocused();
  });

  test('Ctrl+K leaves a full screen widget be, as slash does', async ({ page }) => {
    await widgetFull(page);
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(300);
    await expect(box(page)).toBeHidden();
    await expect(page.locator('#wfull')).toBeVisible();
  });

  test('while rearranging, Escape closes only the search, and opening a team ends rearranging', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.keyboard.press('Control+k');
    await page.keyboard.press('Escape');
    await expect(box(page)).toBeHidden();
    await expect(page.locator('body')).toHaveClass(/editing/);
    await page.keyboard.press('Control+k');
    await input(page).fill('lakers');
    await page.keyboard.press('Enter');
    await expect(page.locator('#dt-h')).toContainText('Lakers');
    await expect(page.locator('body')).not.toHaveClass(/editing/);
  });

  test('two letters: Enter asks for players, but opens a suggestion moved to with the arrows', async ({ page }) => {
    const searches = searchesOf(page);
    await open(page);
    await input(page).fill('la');
    await expect(box(page)).toContainText('or press Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(box(page)).toBeHidden();
    expect(searches).toEqual([]);
    await page.keyboard.press('Control+k');
    await input(page).fill('le');
    await page.keyboard.press('Enter');
    await expect.poll(() => searches.map((s) => s.query)).toContain('le');
    await expect(box(page)).toBeVisible();
    await input(page).fill('l');
    await expect(box(page)).toContainText('Type at least 3 letters to find players.');
  });

  test('Enter waits for the players rather than opening a near-miss team', async ({ page }) => {
    await page.context().route(/\/common\/v3\/search\?/, async (route) => { await new Promise((r) => setTimeout(r, 800)); await route.fallback(); });
    await open(page);
    await input(page).fill('curry');
    await page.keyboard.press('Enter');
    await expect(box(page)).toBeVisible();
    await expect(group(page, 'Players')).toContainText('Curry');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/player\/nba\//);
  });

  test('a page that cannot load says so', async ({ page }) => {
    await page.route(/js\/detail\.js/, (route) => route.abort());
    await open(page);
    await input(page).fill('lakers');
    await page.keyboard.press('Enter');
    await expect(page.getByText("Couldn't open that page")).toBeVisible();
  });
});
