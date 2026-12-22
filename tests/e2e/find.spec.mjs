import { test, expect, expectAccessible } from './fixtures.mjs';

const dlg = (page) => page.getByRole('dialog', { name: 'Find' });

test.describe('find a team or player', () => {
  test('the header button opens it, typing finds a team, and Enter opens its page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await expect(dlg(page)).toBeVisible();
    await expect(page.locator('#find-q')).toBeFocused();
    await expect(dlg(page).getByRole('heading', { name: 'Your teams' })).toBeVisible();
    await page.keyboard.type('lakers');
    await expect(dlg(page).locator('.find-row').first()).toContainText('Los Angeles Lakers'); // the pro team ranks first
    await expect(dlg(page).locator('.find-row').first()).toContainText('NBA');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/team\/nba\/13$/);
    await expect(dlg(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('the slash key opens it, arrow keys move through results, and Escape closes and returns focus', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await expect(dlg(page)).toBeVisible();
    await page.keyboard.type('new york');
    const rows = dlg(page).locator('.find-row');
    expect(await rows.count()).toBeGreaterThan(2);
    await page.keyboard.press('ArrowDown');
    await expect(rows.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(rows.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
    await expect(page.locator('#find-q')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dlg(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Find a team or player' })).toBeFocused();
    await expect(page.locator('.wrap')).toBeVisible();
  });

  test('slash typed in another box does not open it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Customize HomePlate' }).click();
    await page.getByRole('button', { name: 'Close settings' }).focus();
    await page.keyboard.press('/');
    await expect(dlg(page)).toBeHidden();
  });

  test('players are looked up as the name is typed, after a pause and three letters, then open the player page', async ({ page }) => {
    const searches = [];
    page.on('request', (r) => { if (/\/common\/v3\/search\?/.test(r.url())) searches.push(new URL(r.url()).searchParams.get('query')); });
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await expect(dlg(page)).toContainText('sent to ESPN as you type');
    await page.locator('#find-q').pressSequentially('le');
    await page.clock.runFor(1000);
    expect(searches).toEqual([]); // two letters are not sent
    await page.locator('#find-q').pressSequentially('bron', { delay: 20 });
    const rows = dlg(page).locator('.find-row');
    await expect(rows).toHaveCount(2);
    expect(searches).toEqual(['lebron']); // one request, not one a letter
    await expect(rows.first()).toContainText('LeBron James');
    await expect(rows.first()).toContainText('NBA');
    await expect(page.locator('#find-status')).toContainText('2 players');
    await expectAccessible(page, 'the find box with players', '#find');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/player\/nba\/1966$/);
    await expect(dlg(page)).toBeHidden();
  });

  test('a misspelled player shows the closest name', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await page.locator('#find-q').fill('lebron jmaes');
    await expect(dlg(page).locator('.find-row')).toHaveCount(1);
    await expect(dlg(page).locator('.find-row')).toContainText('LeBron James');
    await expect(page.locator('#find-status')).toContainText('No exact match');
  });

  test('closing before the pause ends sends nothing', async ({ page }) => {
    const searches = [];
    page.on('request', (r) => { if (/\/common\/v3\/search\?/.test(r.url())) searches.push(r.url()); });
    await page.goto('/');
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await page.keyboard.press('/');
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await page.locator('#find-q').fill('lebron');
    await page.keyboard.press('Escape');
    await page.clock.runFor(2000);
    expect(searches).toEqual([]);
  });

  test('the star follows a team and the dashboard shows it, without leaving the box', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.keyboard.type('lakers');
    const star = dlg(page).getByRole('button', { name: 'Follow Los Angeles Lakers (NBA)' });
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(star).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    await expect(dlg(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-w="myteams"]')).toContainText('Lakers');
  });

  test('the star follows and unfollows a player', async ({ page }) => {
    const players = () => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).favorites.nba.players.map((p) => p.id));
    await page.goto('/');
    await page.keyboard.press('/');
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await page.locator('#find-q').fill('lebron');
    const star = dlg(page).getByRole('button', { name: 'Follow LeBron James (NBA)' });
    await star.click();
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    expect(await players()).toEqual(['1966']);
    await star.click();
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    expect(await players()).toEqual([]);
    await star.click();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-w="players"]')).toContainText('LeBron James');
  });

  test('the school toast updates the stars, and two unfollowed players can be followed again', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await page.locator('#find-q').fill('lebron');
    const james = dlg(page).getByRole('button', { name: 'Follow LeBron James (NBA)' });
    const thomas = dlg(page).getByRole('button', { name: /Follow LeBron Thomas/ });
    await james.click(); await thomas.click();
    await page.locator('#find-q').fill('');
    await expect(dlg(page).getByRole('heading', { name: 'Your players' })).toBeVisible();
    await james.click(); await thomas.click(); // both off
    await james.click(); // the first one back on
    await expect(james).toHaveAttribute('aria-pressed', 'true');
    await dlg(page).getByRole('button', { name: 'Teams' }).click();
    await page.locator('#find-q').fill('duke');
    const stars = dlg(page).getByRole('button', { name: /^Follow Duke Blue Devils/ });
    await stars.first().click();
    await page.locator('.toast').getByRole('button', { name: 'Follow' }).click();
    // the toast offers the school's other sports among the tabs that are on (men's basketball and football are)
    for (const lg of ['NCAAF', 'NCAAM']) await expect(dlg(page).getByRole('button', { name: `Follow Duke Blue Devils (${lg})` })).toHaveAttribute('aria-pressed', 'true');
  });

  test('following from the box updates the team page under it', async ({ page }) => {
    await page.goto('/#/team/nba/13');
    await expect(page.getByRole('button', { name: '☆ Follow' })).toBeVisible();
    await page.keyboard.press('/');
    await page.keyboard.type('lakers');
    await dlg(page).getByRole('button', { name: 'Follow Los Angeles Lakers (NBA)' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: '★ Following' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Find a team or player' })).toBeFocused(); // not lost in the redraw
  });

  test('says so when no player matches or the lookup fails', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await dlg(page).getByRole('button', { name: 'Players' }).click();
    await page.locator('#find-q').fill('zzzzqq');
    await page.keyboard.press('Enter');
    await expect(page.locator('#find-status')).toContainText('No players found');
    await page.route(/\/common\/v3\/search\?/, (route) => route.fulfill({ status: 500, body: '{}', headers: { 'access-control-allow-origin': '*' } }));
    await page.locator('#find-q').fill('lebron');
    await page.keyboard.press('Enter');
    await expect(page.locator('#find-status')).toContainText("Couldn't search for players");
  });

  test('works on a phone, in every theme', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Find a team or player' }).click();
    await page.locator('#find-q').fill('new york');
    const box = await dlg(page).locator('.modal-box').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(375);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const theme of await page.evaluate(() => window.HP.THEMES.map((t) => t.id))) {
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await expectAccessible(page, `the find box, theme ${theme}`, '#find');
    }
  });
});
