import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const d = (page) => page.locator('#detail');
const titles = (page) => page.locator('#detail .dt-grid').getByRole('heading', { level: 2 }).allTextContents();
const order = (page) => page.locator('#detail .dt-grid > .dt-block').evaluateAll((els) => els.map((e) => e.dataset.block));
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).pageLayouts);
const rearrange = (page) => page.getByRole('button', { name: 'Rearrange this page' });

async function openTeam(page, id = '29') {
  await page.goto(`/#/team/nhl/${id}`);
  await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeVisible();
  await rearrange(page).click();
  await expect(d(page).getByRole('group', { name: 'Rearrange this page' })).toBeVisible();
}

test.describe('rearranging team and player pages', () => {
  test('a change on one team page applies to every hockey team page, and is kept', async ({ page }) => {
    await openTeam(page);
    await expect(d(page)).toContainText('Changes apply to every hockey team page.');
    await expect(rearrange(page)).toHaveAttribute('aria-pressed', 'true');
    await expectAccessible(page, 'a team page being rearranged', '#detail');

    const handle = d(page).getByRole('button', { name: 'Move Roster (arrow keys)' });
    for (let i = 0; i < 8; i++) await handle.press('ArrowUp');
    await expect(handle).toBeFocused();
    expect((await order(page))[0]).toBe('roster');
    await handle.press('ArrowDown');
    expect((await order(page))[1]).toBe('roster');
    await handle.press('ArrowLeft');

    await d(page).getByRole('button', { name: 'Hide Schedule' }).click();
    await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeHidden();
    await d(page).getByRole('button', { name: 'Make Roster half width' }).click();
    await expect(d(page).locator('.dt-block[data-block="roster"]')).toHaveAttribute('data-width', 'half');
    await d(page).getByRole('button', { name: 'Done' }).click();
    await expect(d(page).locator('.pl-bar, .pl-tray')).toHaveCount(0);
    await expect(rearrange(page)).toHaveAttribute('aria-pressed', 'false');
    expect((await titles(page))[0]).toBe('Roster');

    // Another hockey team, after a reload.
    await page.goto('/#/team/nhl/5');
    await page.reload();
    await expect(d(page).getByRole('region', { name: 'Roster' })).toBeVisible();
    expect((await titles(page))[0]).toBe('Roster');
    await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeHidden();
    // A team of another sport keeps its own.
    await page.goto('/#/team/nfl/22');
    await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeVisible();
    expect((await titles(page))[0]).toBe('Schedule');
  });

  test('a hidden part can be brought back, and Reset has an Undo', async ({ page }) => {
    await openTeam(page);
    await d(page).getByRole('button', { name: 'Hide Schedule' }).click();
    const back = d(page).locator('.pl-tray').getByRole('button', { name: 'Schedule' });
    await expect(back).toBeFocused();
    await back.click();
    await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeVisible();

    await d(page).getByRole('button', { name: 'Hide Roster' }).click();
    await d(page).getByRole('button', { name: 'Reset' }).click();
    await expect(d(page).getByRole('region', { name: 'Roster' })).toBeVisible();
    expect(await saved(page)).toEqual({});
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(d(page).getByRole('region', { name: 'Roster' })).toBeHidden();
    expect((await saved(page))['team:hockey'].hidden).toEqual(['roster']);
  });

  test('a card can be dragged to another place', async ({ page }) => {
    await openTeam(page);
    const from = await d(page).getByRole('button', { name: 'Move Team stats (arrow keys)' }).boundingBox();
    const to = await d(page).locator('.dt-block[data-block="schedule"]').boundingBox();
    await expect.poll(() => page.evaluate(() => !!window.Sortable)).toBe(true);
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + 40, to.y + 10, { steps: 12 });
    await page.mouse.up();
    await expect.poll(async () => (await saved(page))?.['team:hockey']?.order[0]).toBe('stats');
  });

  test('player pages have their own layout, and Escape leaves rearrange mode before the page', async ({ page }) => {
    await page.goto('/#/player/nhl/5001');
    await expect(d(page).getByRole('table', { name: 'Season stats' })).toBeVisible();
    await rearrange(page).click();
    await expect(d(page)).toContainText('Changes apply to every hockey player page.');
    await d(page).getByRole('button', { name: 'Hide Season stats' }).click();
    await page.keyboard.press('Escape');
    await expect(d(page).locator('.pl-tray')).toHaveCount(0);
    await expect(d(page)).toBeVisible();
    await expect(d(page).getByRole('table', { name: 'Season stats' })).toBeHidden();
    expect(Object.keys(await saved(page))).toEqual(['player:hockey']);
    await page.keyboard.press('Escape');
    await expect(d(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Rearrange dashboard' })).toBeVisible();
  });

  test('Customize starts it too, and game pages have no Rearrange button', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeVisible();
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await expect(d(page).locator('.pl-tray')).toBeVisible();
    await page.goto('/#/game/nhl/9001');
    await expect(d(page).getByRole('region', { name: 'Shot map' })).toBeVisible();
    await expect(page.locator('#edit-layout')).toBeHidden();
    await expect(d(page).locator('.pl-tray')).toHaveCount(0);
  });

  test('two presses of the width button bring back the usual look', async ({ page }) => {
    await page.goto('/#/player/nhl/5001');
    await expect(d(page).getByRole('table', { name: 'Season stats' })).toBeVisible();
    await rearrange(page).click();
    await d(page).getByRole('button', { name: 'Make Career half width' }).click();
    await d(page).getByRole('button', { name: 'Show Career full width' }).click();
    expect((await saved(page))['player:hockey'].width).toEqual({});
  });

  test('Undo of a Reset leaves a layout changed since then alone', async ({ page }) => {
    await openTeam(page);
    await d(page).getByRole('button', { name: 'Hide Roster' }).click();
    await d(page).getByRole('button', { name: 'Reset' }).click();
    await page.evaluate(() => { location.hash = '#/team/nfl/22'; });
    await expect(d(page).getByRole('region', { name: 'Schedule' })).toBeVisible();
    await expect(page.locator('#dt-h')).not.toHaveText('Columbus Blue Jackets');
    await rearrange(page).click();
    await d(page).getByRole('button', { name: 'Hide Schedule' }).click();
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    const all = await saved(page);
    expect(all['team:hockey'].hidden).toEqual(['roster']);
    expect(all['team:football'].hidden).toEqual(['schedule']);
  });

  test('a redraw that falls due while rearranging waits, keeps the drag safe, and happens on Done', async ({ page }) => {
    await openTeam(page);
    // The page as it would look with newer data: a redraw asked for now has to wait.
    await page.evaluate(() => { document.querySelector('#detail .dt-block[data-block="schedule"] h2').textContent = 'Old'; });
    await page.evaluate(() => window.HP.detail.wake());
    await expect(d(page).locator('.dt-block[data-block="schedule"] h2')).toHaveText('Old');
    await d(page).getByRole('button', { name: 'Done' }).click();
    await expect(d(page).locator('.dt-block[data-block="schedule"] h2')).toHaveText('Schedule');
  });

  test('a move handle keeps the keyboard when the page is redrawn', async ({ page }) => {
    await openTeam(page);
    const handle = d(page).getByRole('button', { name: 'Move Roster (arrow keys)' });
    await handle.focus();
    await page.evaluate(() => {
      document.querySelector('#detail .dt-block[data-block="schedule"] h2').textContent = 'Old';
      window.HP.detail.show(window.HP.detail.current(), { refresh: true }); // as a theme or setting change does
    });
    await expect(d(page).locator('.dt-block[data-block="schedule"] h2')).toHaveText('Schedule');
    await expect(handle).toBeFocused();
  });

  test('the arrow keys stop at the ends, and a click on a card does not leave the page', async ({ page }) => {
    await openTeam(page);
    const first = d(page).getByRole('button', { name: 'Move Schedule (arrow keys)' });
    await first.press('ArrowUp');
    expect((await order(page))[0]).toBe('schedule');
    await first.press('ArrowRight');
    expect((await order(page))[1]).toBe('schedule');
    await d(page).locator('.dt-block [data-nav]').first().dispatchEvent('click');
    await expect(page).toHaveURL(/#\/team\/nhl\/29$/);
  });

  test('a refresh that was already loading when rearranging began waits for Done', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    const stories = d(page).locator('.dt-story b');
    await expect(stories.first()).toBeVisible();
    let release;
    const gate = new Promise((r) => { release = r; });
    let asked = false;
    await page.route('**/news**', async (route) => {
      asked = true;
      await gate;
      await route.fulfill({ json: { articles: [{ headline: 'Fresh headline', published: '2026-01-16T01:00:00Z', links: { web: { href: 'https://www.espn.com/story' } } }] }, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.clock.fastForward('30:00'); // past the news cache
    await page.evaluate(() => { window.HP.detail.wake(); });
    await expect.poll(() => asked).toBe(true);
    await rearrange(page).click();
    const answered = page.waitForResponse(/news/);
    release();
    await answered;
    await expect(d(page).locator('.pl-tray')).toBeVisible();
    await expect(d(page).getByText('Fresh headline')).toHaveCount(0);
    await rearrange(page).click();
    await expect(d(page).getByText('Fresh headline')).toBeVisible();
  });

  test('Customize says when a page has no layout, and Undo of a Reset redraws a page no longer being rearranged', async ({ page }) => {
    await openTeam(page);
    await d(page).getByRole('button', { name: 'Hide Roster' }).click();
    await d(page).getByRole('button', { name: 'Reset' }).click();
    await d(page).getByRole('button', { name: 'Done' }).click();
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(d(page).getByRole('region', { name: 'Roster' })).toBeHidden();

    await page.goto('/#/game/nhl/9001');
    await expect(d(page).getByRole('region', { name: 'Shot map' })).toBeVisible();
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await expect(ui(page).toast).toContainText('This page has no layout to rearrange');
  });
});
