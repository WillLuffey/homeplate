/* Saving a layout from the edit bar, and the warning when the shared layout is rearranged on a second tab. */
import { test, expect, expectAccessible } from './fixtures.mjs';

const edit = (page) => page.locator('#edit-layout').click();
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));
const remove = async (page, n) => {
  for (let i = 0; i < n; i++) await page.locator('#layout [data-act="widget-hide"]').last().click();
};

test.use({ savedSettings: { view: 'home', layout: [{ cols: '1', items: [['games', 'standings', 'news', 'leaders', 'links', 'upcoming', 'countdown', 'rankings']] }] } });

test('Save layout in the edit bar keeps the layout under a name', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  const save = page.getByRole('button', { name: 'Save layout' });
  await save.click();
  const box = page.getByRole('dialog', { name: 'Save this layout' });
  await expect(box.getByRole('textbox', { name: 'Layout name' })).toBeFocused();
  await expectAccessible(page, 'the save layout box', '#edit-tray');
  await page.keyboard.type('Game night');
  await page.keyboard.press('Enter');
  await expect(box).toHaveCount(0);
  await expect(save).toBeFocused();
  expect((await stored(page)).layoutPresets.map((p) => p.name)).toEqual(['Game night']);
  await save.click();
  await page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);
  await save.click();
  await box.getByRole('button', { name: 'Save' }).click();
  expect((await stored(page)).layoutPresets.map((p) => p.name)).toEqual(['Game night', 'Layout 2']);
});

const warning = (page) => page.getByRole('alert').filter({ hasText: 'This layout is shared' });
const onTwoTabs = async (page) => {
  await page.goto('/');
  await edit(page);
  await remove(page, 3);
  await expect(warning(page)).toHaveCount(0); // one tab: nothing to overwrite
  const after = (await stored(page)).layout;
  await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
  await remove(page, 2);
  await expect(warning(page)).toHaveCount(0); // a couple of changes is not yet rearranging it
  await remove(page, 1);
  await expect(warning(page)).toContainText('also replace what you arranged on My Sports');
  return after;
};

test('rearranging the shared layout on a second tab warns, and Undo takes that tab\'s changes back', async ({ page }) => {
  const first = await onTwoTabs(page);
  await warning(page).getByRole('button', { name: 'Undo' }).click();
  await expect(warning(page)).toHaveCount(0);
  const s = await stored(page);
  expect(s.layout).toEqual(first);
  expect(s.tabLayouts).toEqual({});
});

test('the warning can give the second tab its own layout instead', async ({ page }) => {
  const first = await onTwoTabs(page);
  const now = (await stored(page)).layout;
  await warning(page).getByRole('button', { name: 'Own layout for NHL' }).click();
  const s = await stored(page);
  expect(s.layout).toEqual(first);
  expect(s.tabLayouts.nhl).toEqual(now);
  await expect(page.getByRole('button', { name: 'Own layout for NHL' })).toHaveAttribute('aria-pressed', 'true');
});

test('a tab with its own layout, or a saved layout put in place, brings no warning', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await remove(page, 3);
  await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
  await page.getByRole('button', { name: 'Shared layout' }).click();
  await remove(page, 3);
  await expect(warning(page)).toHaveCount(0);
});

test('the warning leaves with its tab', async ({ page }) => {
  await onTwoTabs(page);
  await page.locator('#tabs').getByRole('link', { name: 'My Sports' }).click();
  await expect(warning(page)).toHaveCount(0);
});

test('a change taken back counts for nothing', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await remove(page, 3);
  await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
  for (let i = 0; i < 3; i++) {
    await remove(page, 1);
    await page.locator('.toast').getByRole('button', { name: 'Undo' }).click();
  }
  await expect(warning(page)).toHaveCount(0);
});

test('a tab arranged on an earlier visit is still remembered', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await remove(page, 3);
  await page.reload();
  await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
  await edit(page);
  await remove(page, 2);
  await page.locator('[data-act="layout-reset"]').first().click(); // replaces the whole layout: nothing left to lose
  await remove(page, 3);
  await expect(warning(page)).toHaveCount(0);
});

test.describe('a new dashboard', () => {
  test.use({ savedSettings: false });

  test('has a layout of its own on each sport tab, which Reset layout goes back to', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Escape'); // past the first-visit team picker
    await page.locator('#tabs').getByRole('link', { name: 'NFL' }).click();
    const widgets = () => page.locator('#layout [data-w]').evaluateAll((els) => els.map((e) => e.dataset.w));
    const start = ['greeting', 'myteams', 'games', 'standings', 'schedule', 'leaders', 'news'];
    await expect.poll(widgets).toEqual(start);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).first().click();
    // Every tab already has its own, so there is no own-or-shared choice to show, here or on My Sports.
    await expect(page.locator('#edit-tray [data-act="layout-reset"]')).toBeVisible();
    await expect(page.locator('[data-act="tab-layout"]')).toHaveCount(0);
    await page.locator('#tabs').getByRole('link', { name: 'My Sports' }).click();
    await expect(page.locator('[data-act="tab-layout"]')).toHaveCount(0);
    await page.locator('#tabs').getByRole('link', { name: 'NFL' }).click();
    await remove(page, 2);
    await page.locator('#edit-tray [data-act="layout-reset"]').click();
    await expect.poll(widgets).toEqual(start);
  });
});

const tabTo = (page, name) => page.locator('#tabs').getByRole('link', { name }).click();
const marked = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:shared-edits')) || []);

test('one card alone in its section, or an added section, is not rearranging', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await page.getByRole('button', { name: 'Add a section' }).click();
  expect(await marked(page)).toEqual([]);
});

test('changes finished with Done are not taken back by a later warning', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await remove(page, 3);
  await tabTo(page, 'NHL');
  await remove(page, 2);
  await page.getByRole('button', { name: 'Done' }).click();
  const kept = (await stored(page)).layout;
  await edit(page);
  await remove(page, 3);
  await warning(page).getByRole('button', { name: 'Undo' }).click();
  expect((await stored(page)).layout).toEqual(kept);
});

test('undoing Reset layout keeps what had been arranged in mind', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  await remove(page, 3);
  await page.locator('#edit-tray [data-act="layout-reset"]').click();
  expect(await marked(page)).toEqual([]);
  await page.locator('.toast').getByRole('button', { name: 'Undo' }).click();
  expect(await marked(page)).toEqual(['home']);
});

test('the warning comes back after leaving its tab, and is not shown on the Teams page', async ({ page }) => {
  await onTwoTabs(page);
  await tabTo(page, 'Teams');
  await expect(page.locator('#edit-layout')).toBeHidden();
  await expect(warning(page)).toHaveCount(0);
});

test('a blank name never replaces a saved layout', async ({ page }) => {
  await page.goto('/');
  await edit(page);
  const save = async () => {
    await page.getByRole('button', { name: 'Save layout' }).click();
    await page.keyboard.press('Enter');
  };
  await save();
  await save();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Customize HomePlate' }).click();
  await page.getByRole('button', { name: 'Delete Layout 1' }).click();
  await page.keyboard.press('Escape');
  await edit(page);
  await save();
  expect((await stored(page)).layoutPresets.map((p) => p.name)).toEqual(['Layout 2', 'Layout 3']);
});
