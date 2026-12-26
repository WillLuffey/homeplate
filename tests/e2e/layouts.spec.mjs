import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const CLASSIC = { layout: [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], ['schedule', 'standings', 'news']] }] };
const settings = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));
const tab = (page, name) => page.locator('#tabs').getByRole('link', { name });
const pageLayout = (page) => page.locator('#layout .section').evaluateAll((secs) => secs.map((s) => [...s.querySelectorAll('.col[data-c]')].sort((a, b) => a.dataset.c - b.dataset.c).map((c) => [...c.querySelectorAll(':scope > [data-w]')].map((w) => w.dataset.w))));
const edit = (page) => page.locator('#edit-layout').click();

test.describe('a layout for each tab', () => {
  test.use({ savedSettings: CLASSIC });

  test('a tab can have its own layout while the others keep sharing', async ({ page }) => {
    await page.goto('/');
    await tab(page, 'NHL').click();
    await edit(page);
    const toggle = page.getByRole('button', { name: 'Shared layout' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(page.getByRole('button', { name: 'Own layout for NHL' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Remove News' }).click();
    await expect.poll(() => pageLayout(page)).toEqual([[['myteams']], [['games'], ['schedule', 'standings']]]);
    await page.getByRole('button', { name: 'Done' }).click();

    await tab(page, 'My Sports').click();
    await expect(ui(page).widget('news')).toBeVisible(); // the shared layout is untouched
    await tab(page, 'NHL').click();
    await expect(ui(page).widget('news')).toHaveCount(0);

    await page.reload();
    await tab(page, 'NHL').click();
    await expect(ui(page).widget('news')).toHaveCount(0);
    const s = await settings(page);
    expect(Object.keys(s.tabLayouts)).toEqual(['nhl']);
    expect(s.layout[1].items[1]).toContain('news');
  });

  test('giving a tab its own layout can be undone', async ({ page }) => {
    await page.goto('/');
    await tab(page, 'NHL').click();
    await edit(page);
    await page.getByRole('button', { name: 'Shared layout' }).click();
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('button', { name: 'Shared layout' })).toBeVisible();
    expect(Object.keys((await settings(page)).tabLayouts)).toEqual([]);
  });

  test('going back to the shared layout can be undone', async ({ page }) => {
    await page.goto('/');
    await tab(page, 'NHL').click();
    await edit(page);
    await page.getByRole('button', { name: 'Shared layout' }).click();
    await page.getByRole('button', { name: 'Remove News' }).click();
    await page.getByRole('button', { name: 'Own layout for NHL' }).click();
    await expect(ui(page).widget('news')).toBeVisible();
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(ui(page).widget('news')).toHaveCount(0);
    expect(Object.keys((await settings(page)).tabLayouts)).toEqual(['nhl']);
  });
});

test.describe('saved layouts and layout codes', () => {
  test.use({ savedSettings: CLASSIC });

  test('save the layout, change it, then switch back with Undo available', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByLabel('Layout name').fill('Game day');
    await u.drawer.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(u.drawer.locator('.witem', { hasText: 'Game day' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(u.drawer).not.toHaveClass(/\bon\b/);
    await expect(u.drawer).toHaveAttribute('inert', '');

    await edit(page);
    await page.getByRole('button', { name: 'Remove News' }).click();
    await page.getByRole('button', { name: 'Remove Standings' }).click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(u.widget('news')).toHaveCount(0);

    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Use Game day on My Sports' }).scrollIntoViewIfNeeded();
    await u.drawer.getByRole('button', { name: 'Use Game day on My Sports' }).click();
    await expect(u.toast).toContainText('Switched to "Game day"');
    await expect(u.widget('news')).toBeVisible();
    await expect(u.widget('standings')).toBeVisible();
    await u.toast.getByRole('button', { name: 'Undo' }).click();
    await expect(u.widget('news')).toHaveCount(0);
  });

  test('a layout code can be copied and added by someone else', async ({ page, context }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByLabel('Layout name').fill('Mine');
    await u.drawer.getByRole('button', { name: 'Save', exact: true }).click();
    await u.drawer.getByRole('button', { name: 'Share Mine' }).click();
    const code = await u.drawer.getByLabel('Your layout code').inputValue();
    expect(code).toMatch(/^HP1\./);

    if (!(await u.drawer.getByLabel('Paste a layout code').isVisible())) await u.drawer.getByText('Share or import a layout').click();

    await u.drawer.getByLabel('Paste a layout code').fill(code.slice(0, 20)); // a cut-off code is refused
    await u.drawer.getByRole('button', { name: 'Add to saved layouts' }).click();
    await expect(u.toast).toContainText("isn't a HomePlate layout code");

    await u.drawer.getByLabel('Paste a layout code').fill(`  ${code}  `);
    await u.drawer.getByRole('button', { name: 'Add to saved layouts' }).click();
    await expect(u.toast).toContainText('Added "Mine"');
    const s = await settings(page);
    expect(s.layoutPresets.map((p) => p.name)).toEqual(['Mine']); // the same name replaces
    expect(s.layoutPresets[0].layout).toEqual(CLASSIC.layout);
  });

  test('the layout controls pass the accessibility scan', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByText('Share or import a layout').click();
    await u.drawer.getByRole('button', { name: 'Get a code for this layout' }).click();
    await expect(u.drawer.getByLabel('Your layout code')).toBeVisible();
    await expectAccessible(page, 'the settings menu with a layout code');
    // Closed by hand, it stays closed through a redraw.
    const share = u.drawer.locator('#layout-share');
    await share.locator('summary').click();
    await u.drawer.getByRole('checkbox', { name: 'Auto-refresh live games' }).dispatchEvent('click'); // redraws Customize
    await expect(share).not.toHaveAttribute('open');
  });
});
