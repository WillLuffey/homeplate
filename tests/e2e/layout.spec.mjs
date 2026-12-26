import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { NOW, espnRespond } from '../fixtures/espn.mjs';

/** Widget ids per section and column, as shown on the page: [[['myteams']], [['games'], ['schedule', …]]]. */
const pageLayout = (page) => page.locator('#layout .section').evaluateAll((secs) => secs.map((s) => [...s.querySelectorAll('.col[data-c]')].sort((a, b) => a.dataset.c - b.dataset.c).map((c) => [...c.querySelectorAll(':scope > [data-w]')].map((w) => w.dataset.w))));
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).layout);
const edit = (page) => page.getByRole('button', { name: 'Rearrange dashboard' }).click();
const done = (page) => page.getByRole('button', { name: 'Done' }).click();
const SIDE = ['schedule', 'standings', 'players', 'news'];
/** The layout these edit tests start from (the default before the clock and full-width News). */
const CLASSIC = { layout: [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], SIDE] }] };
const DEFAULT = [[['greeting', 'tonight'], ['clock']], [['myteams']], [['games']], [['standings'], ['schedule']], [['leaders', 'news']]]; // what Reset layout gives

test.describe('a new dashboard', () => {
  test.use({ savedSettings: false });
  test('has the greeting and Watch tonight beside the clock, My Sports, Games, standings beside the schedule, and the leaders above News', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => pageLayout(page)).toEqual(DEFAULT);
    await expect(page.locator('[data-w="clock"] .bigclock')).toHaveAttribute('data-style', 'flip');
    await expect(page.locator('[data-w="clock"] .bigclock')).toHaveClass(/\bclear\b/);
  });

  for (const [screen, size] of [['a laptop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844 }]]) {
    test(`starts Games on the first screen of ${screen}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await expect(ui(page).widget('games').locator('.game').first()).toBeAttached();
      await expect(ui(page).widget('games')).toBeInViewport();
    });
  }
});

test.describe('older saves, from when the greeting sat above the page', () => {
  const OLD = { greetingWidget: undefined, layout: [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], ['schedule']] }], tabLayouts: { nhl: [{ cols: '1', items: [['games']] }] } };
  test.describe('with the greeting on', () => {
    test.use({ savedSettings: OLD });
    test('it becomes the first section of every layout, and stays removed once removed', async ({ page }) => {
      await page.goto('/');
      await expect.poll(() => pageLayout(page)).toEqual([[['greeting']], [['myteams']], [['games'], ['schedule']]]);
      await expect(page.locator('#greet-h')).toHaveText('Good evening');
      await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).tabLayouts.nhl)).toEqual([{ cols: '1', items: [['greeting']] }, { cols: '1', items: [['games']] }]);
      await edit(page);
      await page.getByRole('button', { name: 'Remove Greeting' }).click();
      await done(page);
      await page.reload();
      await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule']]]);
      await expect(page.locator('#greet-h')).toHaveCount(0);
    });
  });
  test.describe('with the greeting off', () => {
    test.use({ savedSettings: { ...OLD, showGreeting: false } });
    test('it stays off', async ({ page }) => {
      await page.goto('/');
      await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule']]]);
    });
  });
});

test.describe('layout edit mode', () => {
  test.use({ savedSettings: CLASSIC });
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  const load = async (page, layout) => {
    await page.evaluate((l) => window.HP.settings.set({ layout: l }), layout);
    await page.reload();
    await edit(page);
  };
  const wide = (page, name) => page.getByRole('button', { name: `Show ${name} full width` }).click();
  const fit = (page, name) => page.getByRole('button', { name: `Fit ${name} to a column` }).click();

  test('the dashboard has no layout controls until edit mode is on', async ({ page }) => {
    await expect(ui(page).widget('myteams')).toBeVisible();
    await expect(page.locator('.edit-bar:visible, .sec-bar:visible')).toHaveCount(0);
    await expect(page.locator('#edit-tray')).toBeHidden();
    await edit(page);
    await expect(page.getByRole('button', { name: 'Rearrange dashboard' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.edit-bar:visible')).toHaveCount(6);
    await expect(page.locator('.sec-bar:visible')).toHaveCount(2);
    await expectAccessible(page, 'the dashboard in edit mode');
    await page.keyboard.press('Escape');
    await expect(page.locator('.edit-bar:visible')).toHaveCount(0);
  });

  test('starts with My Sports full width, then Games beside a sidebar', async ({ page }) => {
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], SIDE]]);
  });

  test('cards keep their size in edit mode', async ({ page }) => {
    const box = async (id) => (await ui(page).widget(id).locator('[data-body]').boundingBox()).width;
    const before = [await box('myteams'), await box('games'), await box('standings')];
    await edit(page);
    await expect(page.locator('.edit-bar:visible')).toHaveCount(6);
    expect([await box('myteams'), await box('games'), await box('standings')]).toEqual(before);
  });

  test('full width gives a card a row of its own in its section, and fitting it puts it back', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Show Standings full width' }).click();
    const [top] = CLASSIC.layout;
    await expect.poll(() => saved(page)).toEqual([top, { cols: '2-1', items: [['games'], ['schedule', 'players', 'news']], more: [[['standings']]] }]);
    const width = async (id) => (await ui(page).widget(id).boundingBox()).width;
    expect(await width('standings')).toBe(await width('myteams'));
    await page.getByRole('button', { name: 'Fit Standings to a column' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], SIDE]]);
    await page.getByRole('button', { name: 'Fit My teams to a column' }).click(); // never had a column, so the nearest one
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams', 'games'], SIDE]]);
    await done(page);
    await page.reload();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams', 'games'], SIDE]]);
    // It goes back to the section of its own it had, so the round trip ends where it started.
    await edit(page);
    await page.getByRole('button', { name: 'Show My teams full width' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], SIDE]]);
  });

  test('a card from a lower row stays between the rows of its section', async ({ page }) => {
    await load(page, [{ cols: '1-1', items: [['leaders'], ['players']], more: [[['news', 'standings'], ['games']], [['links'], []]] }]);
    await wide(page, 'Standings');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [['leaders'], ['players']], more: [[['news'], ['games']], [['standings']], [['links'], []]] }]);
  });

  test('a card goes full width at its own height, and gets the column height back', async ({ page }) => {
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'standings.height': '520' } }));
    await load(page, [{ cols: '1-1', items: [['standings'], ['games']] }]);
    const height = () => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['standings.height'] || '');
    await wide(page, 'Standings');
    await expect.poll(height).toBe('');
    await fit(page, 'Standings');
    await expect.poll(height).toBe('520');
  });

  test('arrow keys carry a card past a full width row from any column', async ({ page }) => {
    await load(page, [{ cols: '1-1', items: [['standings'], []], more: [[['news']], [[], ['games']]] }]);
    const handle = page.getByRole('button', { name: 'Move Games (arrow keys)' });
    await handle.focus();
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [['standings'], []], more: [[['news', 'games']], [[], []]] }]);
    await load(page, [{ cols: '1-1', items: [[], ['games']], more: [[['news']]] }]);
    await handle.focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [[], []], more: [[['games', 'news']]] }]);
  });

  test('an arrow key trip through a full width row ends in the column it started in', async ({ page }) => {
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'games.height': '520' } }));
    await load(page, [{ cols: '1-1', items: [['standings'], ['games']], more: [[['news']]] }]);
    const height = () => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['games.height'] || '');
    await page.getByRole('button', { name: 'Move Games (arrow keys)' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(height).toBe(''); // full width, as with the button
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [['standings'], ['games']], more: [[['news']]] }]);
  });

  test('a neighbour dragged away does not take a card out of its section', async ({ page }) => {
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'standings.wideAt': 'before:games' } }));
    await load(page, [{ cols: '1-1', items: [['standings'], []] }, { cols: '1-1', items: [['games'], []] }]);
    await wide(page, 'Standings');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [['standings']] }, { cols: '1-1', items: [['games'], []] }]);
  });

  test('a card made full width by an earlier version still fits back where it was', async ({ page }) => {
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'standings.fitAt': JSON.stringify({ c: 0, above: [], below: ['leaders'], row: [] }) } }));
    await load(page, [{ cols: '1', items: [['standings']] }, { cols: '1-1', items: [['leaders'], ['games']] }]);
    await fit(page, 'Standings');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [['standings', 'leaders'], ['games']] }]);
  });

  const C = (cols, items, ...more) => (more.length ? { cols, items, more } : { cols, items });

  test('a full width card with nothing remembered joins the nearest row of its section', async ({ page }) => {
    const fitsTo = async (before, name, after) => {
      await load(page, before);
      await fit(page, name);
      await expect.poll(() => saved(page)).toEqual(after);
    };
    // Below a row: the foot of its usual column there. Above the only row: the head of it.
    await fitsTo([C('1-1', [['games'], ['news']], [['standings']])], 'Standings', [C('1-1', [['games'], ['news', 'standings']])]);
    await fitsTo([C('1-1', [['standings']], [['games'], ['news']])], 'Standings', [C('1-1', [['games'], ['standings', 'news']])]);
    // No row with columns at all: one is made where the card was.
    await fitsTo([C('1-1', [['standings']])], 'Standings', [C('1-1', [[], ['standings']])]);
    // As many rows as a section may have: no more are made.
    const six = Array.from({ length: 6 }, (_, i) => [[['leaders', 'players', 'links', 'clock', 'greeting', 'search'][i]], []]);
    await fitsTo([C('1-1', six[0], ...six.slice(1), [['standings']])], 'Standings',
      [C('1-1', six[0], ...six.slice(1, 5), [['search'], ['standings']])]);
  });

  test('a section with all its rows says so, and a card left alone in a section can go', async ({ page }) => {
    const rows = ['leaders', 'players', 'links', 'clock', 'greeting', 'search'].map((id) => [[id], []]);
    await load(page, [C('1-1', rows[0], ...rows.slice(1), [['news']]), C('2-1', [['standings']])]);
    await expect(page.getByRole('button', { name: 'Add a row' }).first()).toBeDisabled();
    await page.getByRole('button', { name: 'Remove Standings' }).click();
    await expect.poll(async () => (await saved(page))[1]).toEqual(C('2-1', [[], []]));
    await page.locator('#layout .section').nth(1).getByRole('button', { name: 'One column' }).click();
    await page.locator('#layout .section').first().getByRole('button', { name: 'One column' }).click();
    await expect(page.locator('.toast button')).toHaveText('Undo'); // the full width row is folded in
  });

  test('fitting a card from a section of its own makes the row or section it needs', async ({ page }) => {
    const fitsTo = async (before, after) => {
      await load(page, before);
      await fit(page, 'Standings');
      await expect.poll(() => saved(page)).toEqual(after);
    };
    const own = C('1', [['standings']]);
    // The section above, or below, has only full width rows.
    await fitsTo([C('1-1', [['games']]), own], [C('1-1', [['games']], [[], ['standings']])]);
    await fitsTo([own, C('1-1', [['games']])], [C('1-1', [[], ['standings']], [['games']])]);
    // No section has columns.
    await fitsTo([own, C('1', [['games']])], [C('2-1', [[], ['standings']]), C('1', [['games']])]);
    // Back into the row it shared, in its column.
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'standings.fitAt': JSON.stringify({ c: 0, above: [], below: [], row: ['games'] }) } }));
    await fitsTo([C('1-1', [[], ['games']]), own], [C('1-1', [['standings'], ['games']])]);
  });

  test('a card goes back into a stack of full width cards, or to the far side of its neighbour', async ({ page }) => {
    const roundTrip = async (layout, name) => {
      await load(page, layout);
      await fit(page, name);
      await wide(page, name);
      await expect.poll(() => saved(page)).toEqual(layout);
    };
    await roundTrip([C('1', [['news', 'standings', 'leaders']]), C('1-1', [['games'], []])], 'Standings'); // inside the stack
    await roundTrip([C('1-1', [['games'], []]), C('1', [['standings']])], 'Standings'); // at the foot of the page
  });

  test('an arrow key trip upwards through a full width row keeps the column too', async ({ page }) => {
    const layout = [C('1-1', [[], ['leaders']], [['news']], [[], ['games']])];
    await load(page, layout);
    await page.getByRole('button', { name: 'Move Games (arrow keys)' }).focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp'); // into the row, above News, and on up
    await expect.poll(() => saved(page)).toEqual([C('1-1', [[], ['leaders', 'games']], [['news']], [[], []])]);
  });

  test('a layout saved without heights leaves them alone, and a code for this layout carries them', async ({ page }) => {
    const layout = [C('1-1', [['standings'], ['games']])];
    await page.evaluate((l) => window.HP.settings.set({ layoutPresets: [{ name: 'Old', layout: l }], widgetPrefs: { 'games.height': '300' } }), layout);
    await load(page, layout);
    await done(page);
    await ui(page).openSettings();
    await page.locator('[data-act="preset-use"]').click();
    expect(await page.evaluate(() => window.HP.settings.get().widgetPrefs['games.height'])).toBe('300');
    await page.getByText('Share or import a layout').click();
    await page.locator('[data-act="preset-share"][data-i="now"]').click();
    const code = await page.locator('#share-code').inputValue();
    expect(await page.evaluate((c) => window.HP.readLayoutCode(c).heights, code)).toEqual({ games: '300' });
  });

  test('merging columns can be undone', async ({ page }) => {
    const layout = [{ cols: '1-1', items: [['standings'], ['games']], more: [[['news'], ['links']]] }];
    await load(page, layout);
    await page.getByRole('button', { name: 'One column' }).click();
    await expect.poll(() => saved(page)).toEqual([{ cols: '1', items: [['standings', 'games', 'news', 'links']] }]);
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => saved(page)).toEqual(layout);
    // Adding a column loses nothing, so says nothing.
    await page.locator('.toast').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Three equal columns' }).click();
    await expect(page.locator('.toast button')).toHaveCount(0);
  });

  test('a saved layout brings its card heights back', async ({ page }) => {
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'standings.height': '520' } }));
    await load(page, [{ cols: '1-1', items: [['standings'], ['games']] }]);
    await done(page);
    const heights = () => page.evaluate(() => Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs).filter(([k]) => k.endsWith('.height'))));
    await ui(page).openSettings();
    await page.locator('#preset-name').fill('Tall');
    await page.locator('[data-act="preset-save"]').click();
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'games.height': '300' } }));
    await page.locator('[data-act="preset-use"]').click();
    await expect.poll(heights).toEqual({ 'standings.height': '520' });
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(heights).toEqual({ 'games.height': '300' });
  });

  test('full width and back ends where it started, in rows and narrow columns too', async ({ page }) => {
    const layout = [
      { cols: '1-1', items: [['standings', 'leaders'], ['schedule']], more: [[['news'], ['players']]] },
      { cols: '1-1-1', items: [['clock'], ['greeting'], ['search']] },
      { cols: '2-1', items: [['games'], ['rankings', 'links']] },
    ];
    await page.evaluate((l) => window.HP.settings.set({ layout: l }), layout);
    await page.reload();
    await edit(page);
    const start = await pageLayout(page);
    // Left column, a second row, the middle of three columns, and a card that is alone in its column.
    for (const name of ['Standings', 'League leaders', 'News', 'Greeting', 'Games']) {
      await page.getByRole('button', { name: `Show ${name} full width` }).click();
      await page.getByRole('button', { name: `Fit ${name} to a column` }).click();
      await expect.poll(() => pageLayout(page)).toEqual(start);
    }
    expect(await saved(page)).toEqual(layout);
  });

  test('cards made full width one after another, until their section is gone, fit back into it', async ({ page }) => {
    const layout = [{ cols: '1', items: [['myteams']] }, { cols: '1-2', items: [['schedule'], ['games']] }];
    await page.evaluate((l) => window.HP.settings.set({ layout: l }), layout);
    await page.reload();
    await edit(page);
    await page.getByRole('button', { name: 'Show Games full width' }).click();
    await page.getByRole('button', { name: 'Show Team schedule full width' }).click();
    await page.getByRole('button', { name: 'Fit Games to a column' }).click();
    await page.getByRole('button', { name: 'Fit Team schedule to a column' }).click();
    await expect.poll(() => saved(page)).toEqual(layout);
  });

  test('a copy does not inherit where the original was, and reset forgets it', async ({ page }) => {
    const prefs = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs).filter((k) => /(wideAt|fitAt)/.test(k)).sort());
    await edit(page);
    await page.getByRole('button', { name: 'Show Standings full width' }).click();
    await expect.poll(prefs).toEqual(['standings.fitAt']);
    await page.getByRole('button', { name: 'Duplicate Standings' }).click();
    await expect.poll(prefs).toEqual(['standings.fitAt']);
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await expect.poll(prefs).toEqual([]);
  });

  test('a row that was dropped while its card was full width is made again', async ({ page }) => {
    const layout = [{ cols: '1-1', items: [['standings'], ['schedule']], more: [[['news'], []], [['players'], []]] }];
    await load(page, layout);
    await wide(page, 'News');
    await done(page); // drops the row News left empty
    await edit(page);
    await fit(page, 'News');
    await expect.poll(() => saved(page)).toEqual(layout);
  });

  test('a card goes back to its own section, not a similar one beside it', async ({ page }) => {
    const layout = [{ cols: '2-1', items: [['games'], []] }, { cols: '2-1', items: [[], ['news']] }];
    await load(page, layout);
    await wide(page, 'Games');
    await fit(page, 'Games');
    await expect.poll(() => saved(page)).toEqual(layout);
  });

  test('a neighbour that has moved away is not followed', async ({ page }) => {
    await load(page, [{ cols: '1-1', items: [['schedule', 'standings'], ['games']] }, { cols: '1-1', items: [['news'], ['players']] }]);
    await wide(page, 'Standings');
    await page.getByRole('button', { name: 'Move Team schedule (arrow keys)' }).focus();
    await page.keyboard.press('ArrowRight');
    await fit(page, 'Standings');
    await expect.poll(() => pageLayout(page)).toEqual([[['standings'], ['schedule', 'games']], [['news'], ['players']]]);
  });

  test('cards of one column keep their order, whichever is fitted first', async ({ page }) => {
    const layout = [{ cols: '1-1', items: [['schedule', 'standings', 'players'], ['games']] }];
    for (const order of [['Team schedule', 'Standings'], ['Standings', 'Team schedule']]) {
      await load(page, layout);
      await wide(page, 'Team schedule');
      await wide(page, 'Standings');
      for (const name of order) await fit(page, name);
      await expect.poll(() => saved(page)).toEqual(layout);
      await done(page);
    }
  });

  test('removing a row above does not move where a card goes back to', async ({ page }) => {
    await load(page, [{ cols: '1-1', items: [['leaders'], []], more: [[['standings'], ['schedule']], [['news'], []]] }]);
    await wide(page, 'Standings');
    await page.getByRole('button', { name: 'Remove row 1 of section 1' }).click();
    await fit(page, 'Standings');
    await expect.poll(() => saved(page)).toEqual([{ cols: '1-1', items: [['standings'], ['schedule']], more: [[['news'], []]] }]);
  });

  test('undo leaves a height changed since', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Remove Standings' }).click();
    await page.locator('[data-resize="schedule"]').focus();
    await page.keyboard.press('ArrowDown');
    const height = () => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['schedule.height']);
    await expect.poll(height).toBeTruthy();
    const set = await height();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(ui(page).widget('standings')).toBeVisible();
    expect(await height()).toBe(set);
  });

  test('full width rows stay full width when the columns change, and One column forgets the old place', async ({ page }) => {
    await load(page, [{ cols: '1-1', items: [['schedule', 'standings'], ['games']] }]);
    await wide(page, 'Standings');
    await page.getByRole('button', { name: 'Wide and narrow' }).click();
    await expect.poll(() => saved(page)).toEqual([{ cols: '2-1', items: [['schedule'], ['games']], more: [[['standings']]] }]);
    await page.getByRole('button', { name: 'One column' }).click();
    await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs).filter((k) => k.includes('fitAt')))).toEqual([]);
  });

  test('removing a full width card and undoing keeps its column', async ({ page }) => {
    const layout = [{ cols: '1-1', items: [['schedule', 'standings'], ['games']] }];
    await load(page, layout);
    await wide(page, 'Standings');
    await page.getByRole('button', { name: 'Remove Standings' }).click();
    await page.getByRole('button', { name: 'Undo' }).click();
    await fit(page, 'Standings');
    await expect.poll(() => saved(page)).toEqual(layout);
  });

  test('a second Enter after Remove section does not remove another', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'Remove section 1' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter'); // opens Add widget
    await expect(page.locator('#layout .section')).toHaveCount(1);
  });

  test('the keyboard stays on the control that was used', async ({ page }) => {
    await edit(page);
    const press = async (locator) => { await locator.focus(); await page.keyboard.press('Enter'); };
    await press(page.getByRole('button', { name: 'Show Standings full width' }));
    await expect(page.getByRole('button', { name: 'Fit Standings to a column' })).toBeFocused();
    const second = page.locator('#layout .section').nth(1);
    await press(second.getByRole('button', { name: 'Two equal columns' }));
    await expect(second.getByRole('button', { name: 'Two equal columns' })).toBeFocused();
    await press(page.getByRole('button', { name: 'Move section 2 up' }));
    await expect(page.getByRole('button', { name: 'Move section 1 down' })).toBeFocused(); // at the top, "up" is disabled
    await press(page.getByRole('button', { name: 'Remove Standings' }));
    await expect(page.getByRole('button', { name: /Add widget/ })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /Add widget/ })).toBeFocused();
  });

  test('fitting a card and making it full width again puts it back where it was', async ({ page }) => {
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('hp:settings:v1') || '{}');
      s.layout = [{ cols: '1', items: [['clock']] }, { cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], ['schedule', 'standings']] }];
      localStorage.setItem('hp:settings:v1', JSON.stringify(s));
    });
    await page.reload();
    await edit(page);
    await page.getByRole('button', { name: 'Fit Clock to a column' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['clock', 'schedule', 'standings']]]);
    await page.getByRole('button', { name: 'Show Clock full width' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['clock']], [['myteams']], [['games'], ['schedule', 'standings']]]);
    // Also after a reload and other changes in between.
    await page.getByRole('button', { name: 'Fit Clock to a column' }).click();
    await page.getByRole('button', { name: 'Remove Standings' }).click();
    await done(page);
    await page.reload();
    await edit(page);
    await page.getByRole('button', { name: 'Show Clock full width' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['clock']], [['myteams']], [['games'], ['schedule']]]);
  });

  test('making a card full width removes the section it leaves empty', async ({ page }) => {
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('hp:settings:v1') || '{}');
      s.layout = [{ cols: '1', items: [['clock']] }, { cols: '1', items: [['myteams']] }];
      localStorage.setItem('hp:settings:v1', JSON.stringify(s));
    });
    await page.reload();
    await edit(page);
    await page.getByRole('button', { name: 'Fit Clock to a column' }).click();
    await page.getByRole('button', { name: 'Show Clock full width' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['clock']], [['myteams']]]);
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
    await page.getByRole('button', { name: 'Remove News' }).click();
    await expect(ui(page).widget('news')).toHaveCount(0);
    await expect(ui(page).toast).toContainText('News removed');
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(ui(page).widget('news')).toBeVisible();

    await page.getByRole('button', { name: 'Remove News' }).click();
    await done(page);
    await page.reload();
    await expect(ui(page).widget('news')).toHaveCount(0);

    await edit(page);
    await page.getByRole('button', { name: /Add widget/ }).click();
    const menu = page.getByRole('dialog', { name: 'Add a widget' });
    await expect(menu).toContainText('Clock');
    await expect(menu).toContainText('League leaders');
    await menu.getByRole('button', { name: 'Add News to the bottom' }).click();
    await expect(ui(page).widget('news')).toBeVisible();
    // Bottom gets its own full-width section under the columns.
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule', 'standings', 'players']], [['news']]]);
    await page.getByRole('button', { name: /Add widget/ }).click();
    await page.getByRole('dialog', { name: 'Add a widget' }).getByRole('button', { name: 'Add Clock to the top' }).click();
    // My teams is already full width at the top, so the clock joins it, as a Scoreboard clock with no card behind it.
    await expect.poll(() => pageLayout(page)).toEqual([[['clock', 'myteams']], [['games'], ['schedule', 'standings', 'players']], [['news']]]);
    await expect(ui(page).widget('clock')).toBeInViewport();
    await expect(ui(page).widget('clock').locator('.bigclock')).toHaveAttribute('data-style', 'scoreboard');
    await expect(ui(page).widget('clock').locator('.bigclock')).toHaveClass(/\bclear\b/);
  });

  test('reset layout, with undo', async ({ page }) => {
    const prefs = () => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs);
    await page.evaluate(() => window.HP.settings.set({ widgetPrefs: { 'clock.style': 'analog' } }));
    await edit(page);
    await page.getByRole('button', { name: 'Remove Games' }).click();
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await expect.poll(() => pageLayout(page)).toEqual(DEFAULT);
    expect(await prefs()).toMatchObject({ 'schedule.height': 'row', 'tonight.header': 'hide', 'clock.style': 'analog' }); // the clock look already chosen stays
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(ui(page).widget('games')).toHaveCount(0);
    expect(await prefs()).toEqual({ 'clock.style': 'analog' });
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
    // Grab the middle of the card, not its bar, and drop it on the upper half of Games, below the strip that makes a row.
    const x = from.x + from.width / 2, y = from.y + 120;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 10, y + 10, { steps: 5 });
    await page.mouse.move(to.x + to.width / 2, to.y + 160, { steps: 20 });
    await page.mouse.move(to.x + to.width / 2, to.y + 150, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['schedule', 'games'], ['standings', 'players', 'news']]]);
    await expect.poll(async () => (await saved(page))[1].items[0]).toEqual(['schedule', 'games']);
  });

  test('widget options open from the edit bar', async ({ page }) => {
    await edit(page);
    await page.getByRole('button', { name: 'My teams options' }).click();
    await page.locator('.w-opts select[data-set="heroStyle"]').selectOption('list');
    await expect(ui(page).widget('myteams').locator('.hl')).toBeVisible();
    await page.getByRole('button', { name: 'Games options' }).click();
    await expect(page.locator('.w-opts')).toHaveCount(1);
    await expect(page.locator('.w-opts')).toContainText('Days before today');
    await expectAccessible(page, 'widget options open in edit mode');
  });

  test('an older saved layout moves My Sports to full width once', async ({ page }) => {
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
      await expect(u.widget('countdown').getByRole('button', { name: 'Game details' })).toBeVisible();
      const up = u.widget('upcoming');
      await expect(up.locator('.day-head').first()).toHaveText('Live now');
      await expect(up).toContainText('Blue Jackets vs Oilers');
      await expect(up.locator('a.watch').first()).toHaveAttribute('href', 'https://plus.espn.com/');
      await expect(up.locator('a.watch').first()).toHaveAttribute('target', '_blank');
      await expect(up.locator('a.watch').first()).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  test.describe('countdown game page', () => {
    test.use({ savedSettings: layout([['countdown'], [], []]) });
    test('opens from the button by keyboard and from a click anywhere on the card', async ({ page }) => {
      await page.goto('/');
      const countdown = ui(page).widget('countdown');
      await countdown.getByRole('button', { name: 'Game details' }).press('Enter');
      await expect(page).toHaveURL(/#\/game\/nhl\/\d+$/);
      await expect(page.locator('#detail')).toContainText('Penguins');
      await page.goBack();
      await expect(page.locator('#detail')).toBeHidden();
      await countdown.locator('.cd-teams').click();
      await expect(page).toHaveURL(/#\/game\/nhl\/\d+$/);
    });
  });

  test.describe('countdown before a game', () => {
    test.use({ savedSettings: layout([['countdown'], [], []]) });
    /** The live game is left out, so the countdown is for the next one, changed as the test needs. */
    async function nextGame(page, change) {
      await page.route(/^https:\/\/site(\.web)?\.api\.espn\.com\//, (route) => {
        const { status, body } = espnRespond(route.request().url());
        if (body.events) body.events = body.events.filter((e) => e.competitions?.[0].status.type.state !== 'in');
        for (const e of body.events || []) if (e.id === '9008') change(e, e.competitions[0]);
        return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
      });
      await page.goto('/');
      return ui(page).widget('countdown');
    }
    const silent = (e, c) => { c.broadcasts = []; };
    const timeless = (e) => { e.timeValid = false; };
    const due = (e, c) => { e.date = c.date = new Date(NOW.getTime() - 10 * 60000).toISOString(); };
    for (const [name, change, shows, watch] of [
      ['a timed game', () => {}, 'hr', 1],
      ['a timed game with no broadcast', silent, 'hr', 0],
      ['a game with no time yet', timeless, 'Time TBD', 1],
      ['a game with no time or broadcast yet', (e, c) => { timeless(e); silent(e, c); }, 'Time TBD', 0],
      ['a game due to start', due, 'Starting soon', 1],
      ['a game due to start with no broadcast', (e, c) => { due(e, c); silent(e, c); }, 'Starting soon', 0],
    ]) {
      test(`links to its page for ${name}`, async ({ page }) => {
        const countdown = await nextGame(page, change);
        await expect(countdown).toContainText(shows);
        await expect(countdown.locator('a.watch')).toHaveCount(watch);
        await expect(countdown.getByRole('button', { name: 'Game details' })).toHaveAttribute('data-nav', 'game|nhl|9008');
      });
    }
  });

  test.describe('countdown for a live game', () => {
    test.use({ savedSettings: layout([['countdown'], [], []]) });
    test('shows zeros until the feed has a score', async ({ page }) => {
      await page.route(/^https:\/\/site(\.web)?\.api\.espn\.com\//, (route) => {
        const { status, body } = espnRespond(route.request().url());
        for (const e of body.events || []) for (const c of e.competitions[0].competitors) delete c.score;
        return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
      });
      await page.goto('/');
      await expect(ui(page).widget('countdown').locator('.cd-live b')).toHaveText('0 – 0');
    });
  });

  test.describe('countdown without scores', () => {
    test.use({ savedSettings: { ...layout([['countdown'], [], []]), hideScores: true } });
    test('keeps a live score hidden and still links to the game', async ({ page }) => {
      await page.goto('/');
      const countdown = ui(page).widget('countdown');
      await expect(countdown.locator('.cd-live b')).toHaveText('• – •');
      await expect(countdown.getByRole('button', { name: 'Game details' })).toBeVisible();
    });
  });

  test.describe('clock styles', () => {
    test.use({ savedSettings: layout([['clock'], [], []]) });
    test('the style and date can be changed in edit mode', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await page.getByRole('button', { name: 'Clock options' }).click();
      await page.locator('.w-opts .cs-opt', { hasText: 'Analog' }).click();
      await expect(ui(page).widget('clock').locator('svg.analog')).toBeVisible();
      await page.locator('.w-opts select[data-wpref="clock.date"]').selectOption('off');
      await expect(ui(page).widget('clock').locator('.bc-date')).toHaveCount(0);
      await done(page);
      await page.reload();
      await expect(ui(page).widget('clock').locator('svg.analog')).toBeVisible();
    });

    test('the flip style is offered, applies and stays after a reload', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await page.getByRole('button', { name: 'Clock options' }).click();
      await expect(page.locator('.w-opts .cs-name')).toHaveText(['Stadium', 'Scoreboard', 'Flip', 'Varsity', 'Jersey', 'Ballpark', 'Speedway', 'Digital', 'Neon', 'Retro', 'Marquee', 'Arcade', 'Terminal', 'Classic', 'Minimal', 'Analog']);
      await page.locator('.w-opts .cs-opt', { hasText: 'Flip' }).click();
      await expect(ui(page).widget('clock').locator('.bc-tile')).toHaveCount(2);
      await done(page);
      await page.reload();
      await expect(ui(page).widget('clock').locator('.bigclock')).toHaveAttribute('data-style', 'flip');
      await expect(ui(page).widget('clock').locator('.bc-lit')).toHaveText('8:30');
    });

    test('arrow keys move through the style previews, and each tile draws in its own loaded font', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await expect(page.locator('link[href="css/fonts/monoton.css"]')).toHaveCount(0); // nothing extra until the picker opens
      await page.getByRole('button', { name: 'Clock options' }).click();
      await page.getByRole('radio', { name: 'Neon' }).focus();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('radio', { name: 'Retro' })).toBeChecked();
      await expect(ui(page).widget('clock').locator('.bigclock')).toHaveAttribute('data-style', 'retro');
      // every family the tiles name has a face that loads
      const missing = await page.evaluate(async () => {
        const names = [...document.querySelectorAll('.cs-face')].map((el) => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '')).filter((f) => f.startsWith('HP '));
        const bad = [];
        for (const f of new Set(names)) {
          for (let i = 0; i < 50 && ![...document.fonts].some((x) => x.family.replaceAll('"', '') === f); i++) await new Promise((r) => setTimeout(r, 100));
          const faces = [...document.fonts].filter((x) => x.family.replaceAll('"', '') === f);
          if (!faces.length) bad.push(f); else await Promise.all(faces.map((x) => x.load())).catch(() => bad.push(f));
        }
        return { bad, families: new Set(names).size };
      });
      expect(missing).toEqual({ bad: [], families: 13 });
    });

    test('the flip cards turn over when a number changes, and the time stays plain text', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await page.getByRole('button', { name: 'Clock options' }).click();
      await page.locator('.w-opts .cs-opt', { hasText: 'Flip' }).click();
      await page.getByRole('switch', { name: 'Seconds' }).or(page.getByRole('checkbox', { name: 'Seconds' })).check({ force: true });
      const clock = ui(page).widget('clock');
      await page.clock.runFor(2000);
      await expect(clock.locator('.bc-secs .bc-flap')).toHaveCount(3);
      await expect(clock.locator('.bc-lit')).toHaveText(/^8:30:\d\d$/);
      await expect(clock.locator('.bc-tile').first().locator('.bc-flap')).toHaveCount(0); // the hour didn't change
      // with reduced motion the flaps rest out of sight, so the new number is what shows
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(clock.locator('.bc-flap.old-bottom')).toHaveCSS('opacity', '0');
      await expect(clock.locator('.bc-flap.old-top')).toHaveCSS('animation-name', 'none');
    });

    test('the picker shows the chosen style and follows the time format', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await page.getByRole('button', { name: 'Clock options' }).click();
      const opts = page.locator('.w-opts');
      await opts.locator('.cs-opt', { hasText: 'Analog' }).click();
      await page.getByRole('button', { name: 'Clock options' }).click();
      await page.setViewportSize({ width: 390, height: 800 });
      await page.getByRole('button', { name: 'Clock options' }).click();
      const inView = () => opts.locator('.cs-grid').evaluate((g) => { const a = g.getBoundingClientRect(), b = g.querySelector(':checked').parentElement.getBoundingClientRect(); return g.scrollTop > 0 && b.top >= a.top && b.bottom <= a.bottom; });
      expect(await inView()).toBe(true);
      await opts.locator('select[data-wpref="clock.hours"]').selectOption('24');
      await expect(opts.locator('.cs-face[data-style="stadium"]')).toHaveText('20:30');
      expect(await inView()).toBe(true);
    });

    test('24-hour time, a custom color and a transparent background', async ({ page }) => {
      await page.goto('/');
      await edit(page);
      await page.getByRole('button', { name: 'Clock options' }).click();
      const opts = page.locator('.w-opts');
      await opts.locator('select[data-wpref="clock.hours"]').selectOption('24');
      await expect(ui(page).widget('clock').locator('.bc-lit')).toHaveText('20:30');
      await expect(page.locator('#clock-t')).toHaveText('8:30 PM'); // the top bar keeps its own format
      await opts.locator('select[data-wpref="clock.color"]').selectOption('custom');
      await opts.getByLabel('Clock color').fill('#ff3366');
      await expect(ui(page).widget('clock').locator('.bc-lit')).toHaveCSS('color', 'rgb(255, 51, 102)');
      await opts.locator('select[data-wpref="clock.bg"]').selectOption('clear');
      await expect(ui(page).widget('clock').locator('.bigclock')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await done(page);
      await page.reload();
      await expect(ui(page).widget('clock').locator('.bc-lit')).toHaveCSS('color', 'rgb(255, 51, 102)');
      await expect(ui(page).widget('clock').locator('.bigclock')).toHaveClass(/\bclear\b/);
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
      await expect(l.locator('.ld-row')).toHaveCount(7);
      await expect(l.locator('.ld-row').first()).toContainText('Sam Skater');
      await l.getByLabel('Stat').selectOption('Assists');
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

test.describe('edit mode keeps your place', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games', 'upcoming'], ['schedule', 'standings', 'players', 'news', 'clock']] }] } });
  const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));
  // Click without Playwright scrolling the button into view first, like a person who can already see it.
  const press = (page, sel) => page.evaluate((s) => document.querySelector(s).click(), sel);

  test('opening options, hiding a widget and changing settings do not scroll the page', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('news')).toContainText('Second story');
    await edit(page);
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect.poll(() => scrollY(page)).toBe(700);

    await press(page, '[data-act="widget-opts"][data-id="clock"]');
    await expect(page.locator('.w-opts')).toBeVisible();
    expect(await scrollY(page)).toBe(700);
    await page.keyboard.press('Escape'); // closes the options, not edit mode
    await expect(page.locator('.w-opts')).toHaveCount(0);
    await expect(page.locator('#edit-tray')).toBeVisible();

    await press(page, '[data-act="widget-hide"][data-id="players"]');
    await expect(ui(page).widget('players')).toHaveCount(0);
    expect(await scrollY(page)).toBe(700);

    await press(page, '[data-act="widget-opts"][data-id="games"]');
    await page.locator('.w-opts select[data-set="daysBack"]').evaluate((el) => { el.value = '0'; el.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect(ui(page).games.locator('[data-act="date-pick"]').first()).toHaveAttribute('data-v', '20260115');
    expect(await scrollY(page)).toBe(700);

    // A setting from the menu redraws widgets in place instead of blanking the page.
    await page.locator('#drawer-b').evaluate(() => {}); // drawer content renders on open
    await press(page, '#open-settings');
    await page.locator('input[data-set="showLogos"]').evaluate((el) => { el.checked = false; el.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect(page.locator('#layout .skeleton')).toHaveCount(0);
    expect(await scrollY(page)).toBe(700);
  });

  test('clicking away closes the Add widget menu', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: /Add widget/ }).click();
    await expect(page.getByRole('dialog', { name: 'Add a widget' })).toBeVisible();
    await expectAccessible(page, 'the Add widget menu', '.add-menu');
    await page.locator('.foot').click();
    await expect(page.getByRole('dialog', { name: 'Add a widget' })).toHaveCount(0);
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('game rows fit the card, and the edit bar scrolls away', async ({ page }) => {
    await page.goto('/');
    const row = ui(page).gameRow('9005');
    await expect(row).toBeVisible();
    const card = await ui(page).games.boundingBox();
    const side = await row.locator('.game-side').boundingBox();
    expect(side.x + side.width).toBeLessThanOrEqual(card.x + card.width + 0.5);
    await edit(page);
    expect(await page.locator('#edit-tray').evaluate((el) => getComputedStyle(el).position)).toBe('relative');
    expect(await page.locator('#edit-tray').evaluate((el) => getComputedStyle(el).top)).toBe('0px');
    // The Add widget menu still opens right under the bar.
    await page.getByRole('button', { name: /Add widget/ }).click();
    const tray = await page.locator('#edit-tray').boundingBox();
    const menu = await page.getByRole('dialog', { name: 'Add a widget' }).boundingBox();
    expect(Math.abs(menu.y - (tray.y + tray.height))).toBeLessThan(20);
  });
});

test.describe('alignment', () => {
  test.use({ savedSettings: { layout: [{ cols: '1-2', items: [['greeting'], ['myteams']] }], widgetPrefs: { 'clock.style': 'scoreboard', 'greeting.valign': 'bottom', 'greeting.align': 'right', 'greeting.float': 'left', 'greeting.fwidth': 'third' } } });
  test('a widget fills its column, with its text aligned and its bottom level with a taller neighbour', async ({ page }) => {
    await page.setViewportSize({ width: 1300, height: 900 });
    await page.goto('/');
    const box = (id) => page.locator(`[data-w="${id}"]`).boundingBox();
    const [g, m, col] = [await box('greeting'), await box('myteams'), await page.locator('.col').first().boundingBox()];
    expect(g.width).toBeCloseTo(col.width, 0); // the old float choice is ignored
    expect(g.y + g.height).toBeCloseTo(m.y + m.height, 0);
    await expect(page.locator('[data-w="greeting"]')).toHaveAttribute('data-valign', 'bottom');
    await expect(page.locator('[data-w="greeting"]')).not.toHaveAttribute('data-float', /.*/);
    await expect(page.locator('[data-w="greeting"] .greet')).toHaveCSS('text-align', 'right');
  });
  test('the old float choices are dropped from the saved settings', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs).filter((k) => /float|fwidth/.test(k)))).toEqual([]);
  });
  test('the options panel offers Align text and Vertical align and saves the choice', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Greeting options' }).click();
    await expect(page.locator('[data-wpref$=".float"]')).toHaveCount(0);
    await page.locator('[data-wpref="greeting.valign"]').selectOption('top');
    await expect(page.locator('[data-w="greeting"]')).not.toHaveAttribute('data-valign', /.*/);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['greeting.valign'])).toBe('top');
  });
});

test.describe('rows in a section', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['standings']] }] } });
  const rows = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).layout[0].more);
  test('Add a row gives the section another row with the same columns, as empty drop zones', async ({ page }) => {
    await page.setViewportSize({ width: 1300, height: 900 });
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Add a row' }).click();
    await expect.poll(() => rows(page)).toEqual([[[], []]]);
    const [d0, d1] = [await page.locator('.sec-cols[data-r="1"] .col[data-c="0"]').boundingBox(), await page.locator('.sec-cols[data-r="1"] .col[data-c="1"]').boundingBox()];
    const [c0, c1] = [await page.locator('.sec-cols[data-r="0"] .col[data-c="0"]').boundingBox(), await page.locator('.sec-cols[data-r="0"] .col[data-c="1"]').boundingBox()];
    expect(d0.x).toBeCloseTo(c0.x, 0); expect(d0.width).toBeCloseTo(c0.width, 0); // the new row's zones sit where the section's columns are
    expect(d1.x).toBeCloseTo(c1.x, 0);
  });
  test('arrow keys move a widget into the next row, and an empty row goes away when editing is done', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Add a row' }).click();
    await page.getByRole('button', { name: 'Add a row' }).click();
    await page.getByRole('button', { name: 'Move Games (arrow keys)' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).layout[0])).toEqual({ cols: '2-1', items: [[], ['standings']], more: [[['games'], []], [[], []]] });
    await done(page);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).layout[0])).toEqual({ cols: '2-1', items: [[], ['standings']], more: [[['games'], []]] });
    await expect(page.locator('.sec-cols[data-r="1"] [data-w="games"]')).toBeVisible();
  });
  test('Remove row takes its widgets off the page, with an Undo', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Add a row' }).click();
    await page.getByRole('button', { name: 'Move Games (arrow keys)' }).focus();
    await page.keyboard.press('ArrowDown');
    await page.getByRole('button', { name: 'Remove row 2 of section 1' }).click();
    await expect(ui(page).toast).toContainText('Row removed. 1 widget removed');
    await expect(page.locator('[data-w="games"]')).toHaveCount(0);
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(page.locator('.sec-cols[data-r="1"] [data-w="games"]')).toBeVisible();
  });
  test('every row keeps the section\'s columns, even when a row only uses one', async ({ page }) => {
    await page.setViewportSize({ width: 1300, height: 900 });
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Add a row' }).click();
    await page.getByRole('button', { name: 'Move Games (arrow keys)' }).focus();
    await page.keyboard.press('ArrowDown'); // Games is alone in the second row, in the wide column
    await done(page);
    const [g, s] = [await page.locator('[data-w="games"]').boundingBox(), await page.locator('[data-w="standings"]').boundingBox()];
    expect(g.x).toBeCloseTo((await page.locator('#layout').boundingBox()).x, 0);
    expect(g.width).toBeLessThan(s.x - g.x); // narrower than the page: the wide column, not the full width
  });
  test('changing the section\'s columns changes every row', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Add a row' }).click();
    await page.getByRole('button', { name: 'Three equal columns' }).click();
    await expect.poll(() => rows(page)).toEqual([[[], [], []]]);
    await page.getByRole('button', { name: 'One column' }).click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).layout[0])).toEqual({ cols: '1', items: [['games', 'standings']] });
  });
});

test('Remove takes a widget off the page and Add widget brings it back', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await page.getByRole('button', { name: 'Remove News' }).click();
  await expect(page.locator('[data-w="news"]')).toHaveCount(0);
  await page.getByRole('button', { name: /Add widget/ }).click();
  await page.getByRole('button', { name: 'Add News to the top' }).click();
  await expect(page.locator('[data-w="news"]')).toBeVisible();
  await expect(page.locator('#layout [data-w]').first()).toHaveAttribute('data-w', 'news');
});

test.describe('My Sports cards', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['myteams']] }], favorites: { nhl: { teams: ['29', '16', '6', '13', '1'], players: [] } } } });
  const rows = (page) => page.locator('.hero-grid > .hero').evaluateAll((cards) => {
    const by = new Map();
    cards.forEach((c) => { const r = c.getBoundingClientRect(); const top = Math.round(r.top); if (!by.has(top)) by.set(top, []); by.get(top).push([r.left, r.right]); });
    if (!cards.length) return [];
    const g = cards[0].parentElement.getBoundingClientRect();
    return [...by.values()].map((row) => ({ n: row.length, fills: Math.abs(row[0][0] - g.left) < 2 && Math.abs(row[row.length - 1][1] - g.right) < 2 }));
  });
  test('five cards where four fit make a row of three and a row of two, each filling the width', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto('/');
    await expect.poll(() => rows(page)).toEqual([{ n: 3, fills: true }, { n: 2, fills: true }]);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => rows(page)).toEqual(Array(5).fill({ n: 1, fills: true }));
  });
});

test.describe('dragging in a section with columns', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['myteams']] }] }, viewport: { width: 1300, height: 1800 } });
  const C = (cols, items, ...more) => (more.length ? { cols, items, more } : { cols, items });
  const BASE = C('1-1', [['schedule'], ['standings']], [['news'], ['links']]);
  const load = async (page, layout) => {
    await page.goto('/');
    await page.evaluate((l) => window.HP.settings.set({ layout: l }), layout);
    await page.reload();
    await edit(page);
    await page.waitForFunction(() => !!window.Sortable);
    if (JSON.stringify(layout).includes('"schedule"')) await expect(ui(page).widget('schedule')).toContainText('Boston Bruins');
    else await expect(ui(page).widget('standings')).toContainText('CBJ');
  };
  /** Drag `id` by its handle to a point given by the box of another card: fx and fy are fractions, or pixels when negative is from the far edge. */
  const drag = async (page, id, target, at, mark) => {
    const from = await page.locator(`[data-move="${id}"]`).boundingBox();
    await page.mouse.move(from.x + 8, from.y + 8);
    await page.mouse.down();
    await page.mouse.move(from.x + 20, from.y + 30, { steps: 5 });
    const b = await page.locator(`[data-w="${target}"]:not(.drag-float)`).boundingBox();
    const [x, y] = at(b);
    await page.mouse.move(x, y, { steps: 20 });
    await page.mouse.move(x + 1, y, { steps: 2 });
    if (mark !== undefined) await expect(page.locator('.drop-mark:visible')).toHaveText(mark);
    await page.mouse.up();
    await expect(page.locator('.drop-mark')).toHaveCount(0);
  };
  const locateIn = (layout, id) => [layout[0].items, ...(layout[0].more || [])].map((row) => row.findIndex((col) => col.includes(id))).find((c) => c >= 0);
  const top = (b) => [b.x + b.width / 2, b.y + 20];
  const bottom = (b) => [b.x + b.width / 2, b.y + b.height - 20];
  const middle = (b) => [b.x + b.width / 2, b.y + b.height / 2 - 5];
  const right = (b) => [b.x + b.width - 10, b.y + b.height / 2];
  const left = (b) => [b.x + 10, b.y + b.height / 2];

  for (const [name, target, at, mark, want] of [
    ['above a widget makes a row', 'standings', top, 'New row', C('1-1', [[], ['links']], [['schedule'], ['standings']], [['news'], []])],
    ['below a widget makes a row', 'schedule', bottom, 'New row', C('1-1', [['schedule'], ['standings']], [['links'], []], [['news'], []])],
    ['on the middle of a widget stacks them', 'schedule', middle, '', C('1-1', [['links', 'schedule'], ['standings']], [['news'], []])],
    ['at the right of a row adds a column', 'standings', right, 'New column', C('1-1-1', [['schedule'], ['standings'], ['links']], [['news'], [], []])],
    ['at the left of a row adds a column', 'schedule', left, 'New column', C('1-1-1', [['links'], ['schedule'], ['standings']], [[], ['news'], []])],
  ]) {
    test(`dropping ${name}`, async ({ page }) => {
      await load(page, [BASE]);
      await drag(page, 'links', target, at, mark);
      await expect.poll(() => saved(page)).toEqual([want]);
    });
  }

  test('a column that already stacks several takes more, above or below them', async ({ page }) => {
    await load(page, [C('1-1', [['schedule', 'standings'], ['links']])]);
    await drag(page, 'links', 'schedule', top, '');
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['links', 'schedule', 'standings'], []])]);
  });

  test('beside a widget, a folded column is filled, and a full width one is left alone', async ({ page }) => {
    await load(page, [C('1-1', [['schedule'], []], [['links'], []])]);
    await drag(page, 'links', 'schedule', right, 'New column');
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['schedule'], ['links']])]);
    await load(page, [C('1-1', [['schedule'], ['standings']], [['news']], [['links'], []])]);
    await drag(page, 'links', 'news', (b) => [b.x + b.width - 10, b.y + 30], 'New row'); // no column beside it: a row above
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['schedule'], ['standings']], [[], ['links']], [['news']])]);
  });

  for (const [name, layout, target, at] of [
    ['at the outer side of its own row', C('1-1', [['schedule'], ['links']]), 'schedule', (b) => [b.x + b.width * 2 + 4, b.y + b.height / 2]],
    ['at the outer side, with the column beyond folded', C('1-1-1', [['schedule'], ['links'], []]), 'schedule', (b) => [b.x + b.width * 2.9, b.y + b.height / 2]],
  ]) {
    test(`a card alone in its column, dropped ${name}, stays put`, async ({ page }) => {
      await load(page, [layout]);
      await drag(page, 'links', target, at);
      await expect(page.locator('#layout .sec-cols > .col:not(:empty)')).toHaveCount(2);
      await expect.poll(() => saved(page)).toEqual([layout]);
    });
  }

  test('a section with all its rows still lets a row of its own move', async ({ page }) => {
    const layout = C('1-1', [['schedule'], []], [['standings'], []], [['news'], []], [['games'], []], [['players'], []], [['links'], []]);
    await page.setViewportSize({ width: 1300, height: 4000 }); // all six rows on screen
    await load(page, [layout]);
    await drag(page, 'links', 'schedule', top, 'New row');
    await expect.poll(async () => (await saved(page))[0].items).toEqual([['links'], []]);
    await expect.poll(async () => (await saved(page))[0].more.length).toBe(5);
  });

  test('a column added on the left moves a saved Fit to a column place along', async ({ page }) => {
    await load(page, [C('1-1', [['schedule'], ['standings']], [['links'], []])]);
    await page.locator('[data-act="widget-width"][data-id="standings"]').click();
    await drag(page, 'links', 'schedule', left, 'New column');
    await page.locator('[data-act="widget-width"][data-id="standings"]').click();
    await expect.poll(async () => locateIn(await saved(page), 'standings')).toBe(2);
  });

  test('a full width card dragged to a new row stays full width', async ({ page }) => {
    await load(page, [C('1-1', [['schedule']], [['links']], [['news'], ['standings']])]);
    await drag(page, 'links', 'schedule', top, 'New row');
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['links']], [['schedule']], [['news'], ['standings']])]);
  });

  test('a drop in the gap between stacked widgets goes between them', async ({ page }) => {
    await load(page, [C('1-1', [['links', 'news'], ['standings']])]);
    await drag(page, 'standings', 'news', (b) => [b.x + b.width / 2, b.y - 7]);
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['links', 'standings', 'news'], []])]);
  });

  for (const [name, at] of [['where it already is', (b) => [b.x + b.width / 2, b.y + b.height - 5]], ['under its own column', (b) => [b.x + b.width / 2, b.y + b.height + 150]]]) {
    test(`no line shows for a drop ${name}`, async ({ page }) => {
      const layout = C('1-1', [['news', 'links'], ['standings']]);
      await load(page, [layout]);
      await drag(page, 'links', 'news', at);
      await expect.poll(() => saved(page)).toEqual([layout]);
    });
  }

  test('two stacked widgets swap when one is dropped on the edge of the other', async ({ page }) => {
    await load(page, [C('1-1', [['news', 'links'], ['standings']])]);
    await drag(page, 'links', 'news', top, '');
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['links', 'news'], ['standings']])]);
  });

  test('a cancelled drag puts the card back', async ({ page }) => {
    const layout = C('1-1', [['schedule'], ['links']]);
    await load(page, [layout]);
    const from = await page.locator('[data-move="links"]').boundingBox();
    await page.mouse.move(from.x + 8, from.y + 8);
    await page.mouse.down();
    const b = await page.locator('[data-w="schedule"]').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + 20, { steps: 15 });
    await expect(page.locator('.drop-mark')).toBeVisible();
    await page.evaluate(() => document.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })));
    await expect(page.locator('.drop-mark')).toHaveCount(0);
    await page.mouse.up();
    await expect.poll(() => saved(page)).toEqual([layout]);
  });

  test('a card alone in its column in every row, dropped on the far side, adds no column', async ({ page }) => {
    await load(page, [C('2-1', [['schedule'], ['links']])]);
    await drag(page, 'links', 'schedule', left);
    await expect.poll(async () => (await saved(page))[0].cols).toBe('2-1');
  });

  test.describe('with a touch screen', () => {
    test.use({ hasTouch: true });
    test('a thumb resting on the page does not steer the drop', async ({ page }) => {
      await load(page, [C('1-1', [['schedule'], ['links']])]);
      const from = await page.locator('[data-move="links"]').boundingBox();
      await page.mouse.move(from.x + 8, from.y + 8);
      await page.mouse.down();
      const b = await page.locator('[data-w="schedule"]').boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 15 });
      const mark = page.locator('.drop-mark');
      await expect(mark).toBeVisible();
      const before = await mark.boundingBox();
      await page.evaluate(
        ([x, y]) => {
          const touch = (identifier, clientX, clientY) => new Touch({ identifier, target: document.body, clientX, clientY });
          window.dispatchEvent(new TouchEvent('touchmove', { touches: [touch(1, 4, 1700), touch(2, x, y)] }));
        },
        [b.x + b.width / 2, b.y + b.height / 2],
      );
      expect(await mark.boundingBox()).toEqual(before);
      await page.mouse.up();
    });
  });

  test('where a section has all its rows, the edge of a widget stacks instead', async ({ page }) => {
    await page.setViewportSize({ width: 1300, height: 4000 });
    await load(page, [C('1-1', [['schedule'], ['links', 'standings']], [['news'], []], [['games'], []], [['players'], []], [['leaders'], []], [['calendar'], []])]);
    await drag(page, 'links', 'schedule', top, '');
    await expect.poll(async () => (await saved(page))[0].items).toEqual([['links', 'schedule'], ['standings']]);
  });

  test('letting go with no drop line over the columns calls off a move through a one column section', async ({ page }) => {
    const layout = [C('1', [['myteams']]), C('1-1', [['links'], ['schedule']])];
    await load(page, layout);
    const from = await page.locator('[data-move="links"]').boundingBox();
    await page.mouse.move(from.x + 8, from.y + 8);
    await page.mouse.down();
    const b = await page.locator('[data-w="myteams"]').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + 20, { steps: 20 });
    await expect(page.locator('[data-s="0"] [data-w="links"]:not(.drag-float)')).toHaveCount(1);
    const bar = await page.locator('#layout .section[data-s="1"]').boundingBox();
    await page.mouse.move(bar.x + bar.width / 2, bar.y + 20, { steps: 10 });
    await page.mouse.up();
    await expect(page.locator('[data-s="1"] [data-w="links"]')).toHaveCount(1);
    await expect.poll(() => saved(page)).toEqual(layout);
  });

  test('letting go away from the page calls off a move through a one column section', async ({ page }) => {
    const layout = [C('1', [['myteams']]), C('1-1', [['links'], ['schedule']])];
    await load(page, layout);
    const from = await page.locator('[data-move="links"]').boundingBox();
    await page.mouse.move(from.x + 8, from.y + 8);
    await page.mouse.down();
    const b = await page.locator('[data-w="myteams"]').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + 20, { steps: 20 });
    await expect(page.locator('[data-s="0"] [data-w="links"]:not(.drag-float)')).toHaveCount(1);
    await page.mouse.move(2, 1700, { steps: 10 });
    await page.mouse.up();
    await expect(page.locator('[data-s="1"] [data-w="links"]')).toHaveCount(1);
    await expect.poll(() => saved(page)).toEqual(layout);
  });

  test('the drop follows the page when it scrolls under a still pointer, and Escape clears it', async ({ page }) => {
    await page.setViewportSize({ width: 1300, height: 600 });
    await load(page, [C('1-1', [['schedule'], ['links']], [['standings'], []], [['news'], []])]);
    const from = await page.locator('[data-move="links"]').boundingBox();
    await page.mouse.move(from.x + 8, from.y + 8);
    await page.mouse.down();
    const b = await page.locator('[data-w="schedule"]').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 15 });
    const mark = page.locator('.drop-mark');
    await expect(mark).toBeVisible();
    const before = (await mark.boundingBox()).y;
    await page.evaluate(() => window.scrollBy(0, 60));
    await expect.poll(async () => (await mark.boundingBox())?.y).not.toBe(before);
    await page.keyboard.press('Escape');
    await expect(mark).toHaveCount(0);
    await expect(page.locator('.drag-float')).toHaveCount(0);
    await page.mouse.up();
    await expect(page.locator('#layout [data-w="links"]')).toBeVisible();
  });

  test.describe('on a narrow screen, where the columns stack', () => {
    test.use({ viewport: { width: 700, height: 1800 } });
    test('a card can be dropped into the second column', async ({ page }) => {
      await load(page, [C('1-1', [['links', 'news'], ['schedule', 'standings']])]);
      await drag(page, 'links', 'standings', middle);
      await expect.poll(async () => (await saved(page))[0].items[1]).toContain('links');
    });
    test('reordering within the second column keeps it there', async ({ page }) => {
      await load(page, [C('1-1', [['news'], ['schedule', 'links']])]);
      await drag(page, 'links', 'schedule', top);
      await expect.poll(() => saved(page)).toEqual([C('1-1', [['news'], ['links', 'schedule']])]);
    });
  });

  test('a card from a one column section can be dropped into a new row', async ({ page }) => {
    await load(page, [C('1', [['links']]), C('1-1', [['schedule'], ['standings']])]);
    await drag(page, 'links', 'standings', bottom, 'New row');
    await expect.poll(() => saved(page)).toEqual([C('1-1', [['schedule'], ['standings']], [[], ['links']])]);
  });
});
