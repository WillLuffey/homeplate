import { test, expect, ui } from './fixtures.mjs';

/** Widget ids per section and column, as shown on the page: [[['myteams']], [['games'], ['schedule', …]]]. */
const pageLayout = (page) => page.locator('#layout .section').evaluateAll((secs) => secs.map((s) => [...s.querySelectorAll('.col[data-c]')].sort((a, b) => a.dataset.c - b.dataset.c).map((c) => [...c.querySelectorAll(':scope > [data-w]')].map((w) => w.dataset.w))));
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).layout);
const edit = (page) => page.getByRole('button', { name: 'Rearrange dashboard' }).click();
const done = (page) => page.getByRole('button', { name: 'Done' }).click();
const SIDE = ['schedule', 'standings', 'players', 'news'];

test.describe('layout edit mode', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the dashboard has no layout controls until edit mode is on', async ({ page }) => {
    await expect(ui(page).widget('myteams')).toBeVisible();
    await expect(page.locator('.edit-bar:visible, .sec-bar:visible')).toHaveCount(0);
    await expect(page.locator('#edit-tray')).toBeHidden();
    await edit(page);
    await expect(page.getByRole('button', { name: 'Rearrange dashboard' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.edit-bar:visible')).toHaveCount(6);
    await expect(page.locator('.sec-bar:visible')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await expect(page.locator('.edit-bar:visible')).toHaveCount(0);
  });

  test('starts with My Teams full width, then Games beside a sidebar', async ({ page }) => {
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], SIDE]]);
  });

  test('cards keep their size in edit mode', async ({ page }) => {
    const box = async (id) => (await ui(page).widget(id).locator('[data-body]').boundingBox()).width;
    const before = [await box('myteams'), await box('games'), await box('standings')];
    await edit(page);
    await expect(page.locator('.edit-bar:visible')).toHaveCount(6);
    expect([await box('myteams'), await box('games'), await box('standings')]).toEqual(before);
  });

  test('full width puts a card right below its section, and fitting it puts it back in a column', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Show Standings full width' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule', 'players', 'news']], [['standings']]]);
    await page.getByRole('button', { name: 'Fit Standings to a column' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule', 'players', 'news', 'standings']]]);
    await page.getByRole('button', { name: 'Fit My teams to a column' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams', 'games'], ['schedule', 'players', 'news', 'standings']]]);
    await done(page);
    await page.reload();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams', 'games'], ['schedule', 'players', 'news', 'standings']]]);
  });

  test('each section can pick its columns', async ({ page }) => {
    await edit(page);
    const sec2 = page.locator('#layout .section').nth(1);
    await sec2.getByRole('button', { name: 'Three equal columns' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], SIDE, []]]);
    await expect(page.locator('#layout .section').nth(1).locator('.drop-col')).toHaveText(''); // the empty third column is a drop strip
    await expect(page.locator('#layout .section').nth(1).locator('.drop-col')).toBeVisible();
    await page.locator('#layout .section').nth(1).getByRole('button', { name: 'One column' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games', ...SIDE]]]);
    await page.locator('#layout .section').nth(1).getByRole('button', { name: 'Narrow and wide' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games', ...SIDE], []]]);
    await done(page);
    // The empty column folds away and the other one fills the row.
    const cols = await page.locator('#layout .section').nth(1).locator('.sec-cols').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(cols).toBe(1);
    expect((await saved(page))[1]).toEqual({ cols: '1-2', items: [['games', ...SIDE], []] });
  });

  test('sections can be added, moved and removed, with undo', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Add a section' }).click();
    await expect(page.locator('#layout .section')).toHaveCount(3);
    await page.getByRole('button', { name: 'Move section 2 down' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [[], []], [['games'], SIDE]]);
    await page.getByRole('button', { name: 'Remove section 3' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [[], []]]);
    await expect(ui(page).toast).toContainText('Section removed. 5 widgets hidden');
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [[], []], [['games'], SIDE]]);
    await done(page); // the empty section goes away
    await expect.poll(() => saved(page)).toEqual([{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], SIDE] }]);
  });

  test('hide with undo, and add widgets back from the menu', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Hide News' }).click();
    await expect(ui(page).widget('news')).toHaveCount(0);
    await expect(ui(page).toast).toContainText('News hidden');
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(ui(page).widget('news')).toBeVisible();

    await page.getByRole('button', { name: 'Hide News' }).click();
    await done(page);
    await page.reload();
    await expect(ui(page).widget('news')).toHaveCount(0);

    await edit(page);
    await page.getByRole('button', { name: /Add widget/ }).click();
    const menu = page.getByRole('dialog', { name: 'Add a widget' });
    await expect(menu).toContainText('Clock');
    await expect(menu).toContainText('League leaders');
    await menu.getByRole('button', { name: 'Add News' }).click();
    await expect(ui(page).widget('news')).toBeVisible();
    // Added widgets fill the shortest column: here, the one under Games.
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games', 'news'], ['schedule', 'standings', 'players']]]);
  });

  test('reset layout, with undo', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Hide Games' }).click();
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], SIDE]]);
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(ui(page).widget('games')).toHaveCount(0);
  });

  test('widgets move with the arrow keys on their handle', async ({ page }) => {
    await edit(page);
    const handle = page.getByRole('button', { name: 'Move News (arrow keys)' });
    await handle.focus();
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule', 'standings', 'news', 'players']]]);
    await expect(page.getByRole('button', { name: 'Move News (arrow keys)' })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games', 'news'], ['schedule', 'standings', 'players']]]);
    await page.getByRole('button', { name: 'Move Games (arrow keys)' }).focus();
    await page.keyboard.press('ArrowUp'); // into the section above
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams', 'games']], [['news'], ['schedule', 'standings', 'players']]]);
  });

  test('a widget can be dragged from anywhere on it into another column', async ({ page }) => {
    await edit(page);
    const sched = page.locator('[data-w="schedule"]');
    await expect(sched.locator('.edit-bar')).toBeVisible();
    // Wait for the cards to finish loading, so nothing changes size mid-drag.
    await expect(sched).toContainText('Boston Bruins');
    await expect(ui(page).games).toContainText('4 games');
    await expect(ui(page).widget('news')).toContainText('Second story');
    // Bring the row up under the sticky edit bar, so both cards are on screen.
    await page.evaluate(() => window.scrollTo({ top: document.querySelector('[data-w="games"]').getBoundingClientRect().top + window.scrollY - 160, behavior: 'instant' }));
    const from = await sched.boundingBox();
    const to = await page.locator('[data-w="games"]').boundingBox();
    // Grab the middle of the card, not its bar, and drop it on the top half of Games.
    const x = from.x + from.width / 2, y = from.y + 120;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 10, y + 10, { steps: 5 });
    await page.mouse.move(to.x + to.width / 2, to.y + 30, { steps: 20 });
    await page.mouse.move(to.x + to.width / 2, to.y + 20, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['schedule', 'games'], ['standings', 'players', 'news']]]);
    expect((await saved(page))[1].items[0]).toEqual(['schedule', 'games']);
  });

  test('widget options open from the edit bar', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'My teams options' }).click();
    await page.locator('.w-opts select[data-set="heroStyle"]').selectOption('list');
    await expect(ui(page).widget('myteams').locator('.hl')).toBeVisible();
    await page.getByRole('button', { name: 'Games options' }).click();
    await expect(page.locator('.w-opts')).toHaveCount(1);
    await expect(page.locator('.w-opts')).toContainText('Days ahead');
  });

  test('an older saved layout moves My Teams to full width once', async ({ page }) => {
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('hp:settings:v1'));
      delete s.layout;
      s.widgets = [{ id: 'myteams', on: true, place: 'main' }, { id: 'games', on: true, place: 'main' }, { id: 'news', on: false, place: 'side' }];
      localStorage.setItem('hp:settings:v1', JSON.stringify(s));
    });
    await page.reload();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule', 'standings', 'players']]]);
  });
});

test.describe('new widgets', () => {
  const layout = (items) => ({ layout: [{ cols: '1-1-1', items }], favorites: { nhl: { teams: ['29'], players: [] }, ncaam: { teams: ['153'], players: [] } } });

  test.describe('clock, countdown and upcoming', () => {
    test.use({ savedSettings: { ...layout([['clock'], ['countdown'], ['upcoming']]), widgetPrefs: { 'clock.style': 'scoreboard', 'clock.seconds': 'true' } } });
    test('show the time, the main team’s game and every team’s next games', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await expect(u.widget('clock').locator('.bigclock')).toHaveAttribute('data-style', 'scoreboard');
      await expect(u.widget('clock').locator('.bc-lit')).toHaveText(/^8:30:\d\d$/);
      await expect(u.widget('clock')).toContainText('Thursday, January 15, 2026');
      await expect(u.widget('countdown')).toContainText('Blue Jackets vs Penguins');
      await expect(u.widget('countdown').locator('.chip.live')).toBeVisible();
      const up = u.widget('upcoming');
      await expect(up.locator('.day-head').first()).toHaveText('Live now');
      await expect(up).toContainText('Blue Jackets vs Oilers');
      await expect(up.locator('a.watch').first()).toHaveAttribute('href', 'https://plus.espn.com/');
    });
  });

  test.describe('clock styles', () => {
    test.use({ savedSettings: layout([['clock'], [], []]) });
    test('the style and date can be changed in edit mode', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await page.getByRole('button', { name: 'Clock options' }).click();
      await page.locator('.w-opts select[data-wpref="clock.style"]').selectOption('analog');
      await expect(ui(page).widget('clock').locator('svg.analog')).toBeVisible();
      await page.locator('.w-opts select[data-wpref="clock.date"]').selectOption('off');
      await expect(ui(page).widget('clock').locator('.bc-date')).toHaveCount(0);
      await done(page);
      await page.reload();
      await expect(ui(page).widget('clock').locator('svg.analog')).toBeVisible();
    });
  });

  test.describe('rankings and leaders', () => {
    test.use({ savedSettings: layout([['rankings'], ['leaders'], []]) });
    test('show college polls and stat leaders, and remember the choices', async ({ page }) => {
      await page.goto('/');
      const r = ui(page).widget('rankings');
      await expect(r.locator('tbody tr')).toHaveCount(4);
      await expect(r.locator('tbody tr').first()).toContainText('Duke');
      await expect(r.locator('tr.fav')).toContainText('North Carolina');
      await r.locator('select[data-wpref^="rankings.poll"]').selectOption({ label: 'Coaches' });
      await expect(r.locator('tbody tr').first()).toContainText('North Carolina');

      const l = ui(page).widget('leaders');
      await expect(l.locator('.ld-row')).toHaveCount(3);
      await expect(l.locator('.ld-row').first()).toContainText('Sam Skater');
      await l.locator('select').selectOption('Assists');
      await expect(l.locator('.ld-row').first()).toContainText('44');
      await page.reload();
      await expect(ui(page).widget('leaders').locator('.ld-row').first()).toContainText('44');
      await expect(ui(page).widget('rankings').locator('tbody tr').first()).toContainText('North Carolina');
    });
  });

  test.describe('quick links', () => {
    test.use({ savedSettings: layout([['links'], [], []]) });
    test('can be added, reordered and removed', async ({ page }) => {
      await page.goto('/');
      const w = ui(page).widget('links');
      await w.getByRole('textbox', { name: 'Link address' }).fill('javascript:alert(1)');
      await w.getByRole('button', { name: 'Add' }).click();
      await expect(ui(page).toast).toHaveText('Enter a web address, like espn.com');
      await w.getByRole('textbox', { name: 'Link address' }).fill('espn.com');
      await w.getByRole('button', { name: 'Add' }).click();
      await expect(w.locator('a.qlink')).toHaveAttribute('href', 'https://espn.com/');
      await expect(w.locator('a.qlink')).toHaveText(/espn\.com/);

      await w.getByRole('button', { name: 'Edit' }).click();
      await w.getByRole('textbox', { name: 'Link name' }).fill('NHL');
      await w.getByRole('textbox', { name: 'Link address' }).fill('nhl.com');
      await w.getByRole('textbox', { name: 'Link address' }).press('Enter');
      await w.getByRole('button', { name: 'Move NHL up' }).click();
      await w.getByRole('button', { name: 'Done' }).click();
      await expect(w.locator('a.qlink .ql-n')).toHaveText(['NHL', 'espn.com']);

      await w.getByRole('button', { name: 'Edit' }).click();
      await w.getByRole('button', { name: 'Remove NHL' }).click();
      await w.getByRole('button', { name: 'Remove espn.com' }).click();
      await expect(w.getByRole('textbox', { name: 'Link address' })).toBeVisible();
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).links)).toEqual([]);
    });
  });
});

test.describe('a section with an empty column', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['myteams', 'games'], []] }] } });
  test('fills the row, and keeps the same width in edit mode', async ({ page }) => {
    await page.goto('/');
    const width = async () => (await ui(page).games.boundingBox()).width;
    await expect(ui(page).games).toContainText('4 games');
    const before = await width();
    expect(Math.round(before)).toBe(Math.round((await page.locator('#layout').boundingBox()).width));
    await edit(page);
    await expect(page.locator('.drop-col')).toBeVisible();
    expect(await width()).toBe(before);
  });
});
