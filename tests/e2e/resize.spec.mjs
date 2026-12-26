import { test, expect, expectAccessible } from './fixtures.mjs';

const ROW = { layout: [{ cols: '1-1', items: [['standings'], ['schedule']] }] };
const card = (page, id) => page.locator(`[data-w="${id}"]`);
const box = async (page, id) => card(page, id).boundingBox();
const bottom = async (page, id) => { const b = await box(page, id); return b.y + b.height; };
const handle = (page, id) => page.locator(`[data-resize="${id}"]`);
const pref = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['schedule.height']);
const edit = (page) => page.getByRole('button', { name: 'Rearrange dashboard' }).click();
const done = (page) => page.getByRole('button', { name: 'Done' }).click();
const shown = (page) => page.locator('[data-w="schedule"] [data-sched]:visible');

/** Drag the schedule's bottom edge until it is `dy` pixels from the foot of the standings. */
async function dragNear(page, dy) {
  await handle(page, 'schedule').scrollIntoViewIfNeeded();
  const h = await handle(page, 'schedule').boundingBox();
  const target = await bottom(page, 'standings');
  await page.mouse.move(h.x + 40, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + 40, target + dy - h.height / 2, { steps: 6 });
  await page.mouse.up();
}

test.describe('widget height', () => {
  test.use({ savedSettings: ROW, viewport: { width: 1280, height: 1400 } });
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(shown(page).first()).toBeVisible();
    await expect(card(page, 'standings').locator('table.st')).toBeVisible();
  });

  test('dragging the bottom edge near the neighbour snaps level with it, and stays level after a reload', async ({ page }) => {
    await edit(page);
    await expectAccessible(page, 'edit mode with resize handles');
    await dragNear(page, 8);
    expect(await pref(page)).toBe('row');
    await done(page);
    await expect.poll(async () => Math.abs(await bottom(page, 'schedule') - await bottom(page, 'standings'))).toBeLessThan(1);
    await page.reload();
    await expect(card(page, 'standings').locator('table.st')).toBeVisible();
    await expect.poll(async () => Math.abs(await bottom(page, 'schedule') - await bottom(page, 'standings'))).toBeLessThan(1);
  });

  test('a shorter card shows fewer games, none of them cut off, and Home puts the usual list back', async ({ page }) => {
    const usual = await shown(page).count();
    await edit(page);
    await handle(page, 'schedule').focus();
    for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp');
    await expect.poll(() => shown(page).count()).toBeLessThan(usual);
    const last = await shown(page).last().boundingBox();
    expect(last.y + last.height).toBeLessThanOrEqual(await bottom(page, 'schedule') + 1);
    await page.keyboard.press('Home');
    expect(await pref(page)).toBeUndefined();
    await expect.poll(() => shown(page).count()).toBe(usual);
  });

  test('a taller card gives the rows the spare room', async ({ page }) => {
    await edit(page);
    await dragNear(page, 120);
    await done(page);
    const last = await shown(page).last().boundingBox();
    const end = await bottom(page, 'schedule');
    expect(end - (last.y + last.height)).toBeLessThan(last.height);
  });

  test("Reset layout goes back to the default layout's height, and Undo brings the chosen one back", async ({ page }) => {
    await edit(page);
    await dragNear(page, 120);
    const chosen = await pref(page);
    expect(chosen).toMatch(/^\d+$/);
    await page.getByRole('button', { name: 'Reset layout' }).click();
    expect(await pref(page)).toBe('row'); // the default layout's Schedule is as tall as its row
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => pref(page)).toBe(chosen);
  });

  test('stacked cards on a narrow screen keep their own height', async ({ page }) => {
    await edit(page);
    await handle(page, 'schedule').focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowUp');
    await done(page);
    const wide = await shown(page).count();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => shown(page).count()).toBeGreaterThan(wide);
    await edit(page);
    await expect(handle(page, 'schedule')).toBeHidden();
  });
});

test.describe('widget height beside stacked cards', () => {
  test.use({ savedSettings: { links: [{ name: 'A', url: 'https://example.com/' }], layout: [{ cols: '1-1', items: [['standings', 'links'], ['schedule']] }] }, viewport: { width: 1280, height: 1400 } });
  test('snapping to a card that is not at the foot of the row lines up once editing is over', async ({ page }) => {
    await page.goto('/');
    await expect(card(page, 'standings').locator('table.st')).toBeVisible();
    await edit(page);
    await dragNear(page, 4);
    expect(await pref(page)).toMatch(/^\d+$/);
    await done(page);
    await expect.poll(async () => Math.abs(await bottom(page, 'schedule') - await bottom(page, 'standings'))).toBeLessThan(2);
  });
});

test.describe('widget height above another card', () => {
  test.use({ savedSettings: { layout: [{ cols: '1-1', items: [['standings'], ['schedule', 'links']] }] }, viewport: { width: 1280, height: 1400 } });
  test('a card with another below it saves its height in pixels, so it ends where it was dropped', async ({ page }) => {
    await page.goto('/');
    await expect(card(page, 'standings').locator('table.st')).toBeVisible();
    await edit(page);
    await dragNear(page, 0);
    expect(await pref(page)).toMatch(/^\d+$/);
    await done(page);
    await expect.poll(async () => Math.abs(await bottom(page, 'schedule') - await bottom(page, 'standings'))).toBeLessThan(2);
  });
});

test.describe('widget height on a tab with its own layout', () => {
  test.use({ savedSettings: { ...ROW, tabLayouts: { nhl: ROW.layout }, widgetPrefs: { 'schedule.height': '320', 'schedule.height:nhl': '300' } }, viewport: { width: 1280, height: 1400 } });
  test('Reset layout there leaves the shared height alone', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await edit(page);
    await page.getByRole('button', { name: 'Reset layout' }).click();
    const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs);
    expect(prefs['schedule.height']).toBe('320');
    expect(prefs['schedule.height:nhl']).toBe('row'); // the default layout's own height
    expect(prefs['tonight.header']).toBeUndefined(); // looks are shared, so a tab's reset leaves them alone
  });
});

test.describe('a widget shorter than the least height that can be set', () => {
  // With no team followed and nothing to watch, a card has one line in it and sits well under 200 pixels.
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['tonight']] }], favorites: { nhl: { teams: [], players: [] } } }, viewport: { width: 1280, height: 900 } });

  const height = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs?.['tonight.height']);
  const drag = async (page, dy) => {
    const h = await handle(page, 'tonight').boundingBox();
    await page.mouse.move(h.x + 40, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + 40, h.y + h.height / 2 + dy, { steps: 6 });
    await page.mouse.up();
  };

  test('is not made taller by a small drag, and can be taken back after growing', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-07-20T12:00:00-04:00')); // a day with no games
    await page.goto('/');
    await edit(page);
    const auto = (await box(page, 'tonight')).height;
    expect(auto).toBeLessThan(180);

    await drag(page, 8);
    expect(await height(page)).toBeUndefined();
    expect((await box(page, 'tonight')).height).toBeCloseTo(auto, 0);

    await handle(page, 'tonight').focus();
    await page.keyboard.press('ArrowUp');
    expect(await height(page)).toBeUndefined();

    await drag(page, 260 - auto);
    expect(Number(await height(page))).toBeGreaterThanOrEqual(200);
    await drag(page, -200);
    expect(await height(page)).toBeUndefined();
    expect((await box(page, 'tonight')).height).toBeCloseTo(auto, 0);

    await handle(page, 'tonight').focus();
    await page.keyboard.press('ArrowDown');
    expect(await height(page)).toBe('200');
    await page.keyboard.press('ArrowUp');
    expect(await height(page)).toBeUndefined();
  });
});
