import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const edit = (page) => page.getByRole('button', { name: 'Rearrange dashboard' }).click();
const done = (page) => page.getByRole('button', { name: 'Done' }).click();
const settings = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));
const two = { favorites: { nhl: { teams: ['29'], players: [] }, ncaam: { teams: ['153'], players: [] } } };
const card = (page, id) => page.locator(`[data-w="${id}"]`);
const pick = async (page, id, name, value) => {
  await page.locator(`[data-act="widget-opts"][data-id="${id}"]`).click();
  await card(page, id).locator(`[data-wpref="${id}.${name}"]`).selectOption(value);
};

test.describe('duplicate a widget', () => {
  test.use({ savedSettings: { ...two, layout: [{ cols: '1-1-1', items: [['countdown'], ['clock'], ['standings']] }], widgetPrefs: { 'clock.style': 'digital' } } });

  test('each copy counts down to its own team, and keeps it after a reload', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Duplicate Countdown', exact: true }).click();
    await expect(card(page, 'countdown~2')).toContainText('Blue Jackets');
    await pick(page, 'countdown~2', 'team', 'ncaam:153');
    await expect(card(page, 'countdown~2')).toContainText('North Carolina');
    await expect(card(page, 'countdown')).toContainText('Blue Jackets');
    await done(page);
    await page.reload();
    await expect(card(page, 'countdown~2')).toContainText('North Carolina');
    await expect(card(page, 'countdown')).toContainText('Blue Jackets');
  });

  test('a copy starts with the same choices, then changes on its own', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Duplicate Clock', exact: true }).click();
    await expect(card(page, 'clock~2').locator('.bigclock')).toHaveAttribute('data-style', 'digital');
    await page.getByRole('button', { name: 'Clock 2 options' }).click();
    await card(page, 'clock~2').locator('.cs-opt', { hasText: 'Analog' }).click();
    await expect(card(page, 'clock~2').locator('svg.analog')).toBeVisible();
    await expect(card(page, 'clock').locator('.bigclock')).toHaveAttribute('data-style', 'digital');
    await expectAccessible(page, 'two clocks in edit mode');
  });

  test('two standings keep their own group, and a removed copy can be brought back', async ({ page }) => {
    await page.goto('/');
    const first = card(page, 'standings');
    await first.locator('#st-group').selectOption({ label: 'Eastern Conference' });
    await edit(page);
    await page.getByRole('button', { name: 'Duplicate Standings', exact: true }).click();
    const copy = card(page, 'standings~2');
    await expect(copy.locator('#st-group\\~2')).toHaveValue('p:Eastern Conference');
    await copy.locator('#st-group\\~2').selectOption({ label: 'Atlantic' });
    await expect(first.locator('#st-group')).toHaveValue('p:Eastern Conference');
    await page.getByRole('button', { name: 'Remove Standings 2' }).click();
    await expect(copy).toHaveCount(0);
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(copy.locator('#st-group\\~2')).toHaveValue('g:Atlantic');
  });

  test('a title can be hidden on one copy, and stays hidden after a reload', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Duplicate Countdown', exact: true }).click();
    await pick(page, 'countdown~2', 'header', 'hide');
    await done(page);
    await page.reload();
    const shown = (id) => card(page, id).locator('.card-h').evaluate((el) => el.getBoundingClientRect().height);
    await expect(card(page, 'countdown~2')).toContainText('Blue Jackets');
    expect(await shown('countdown~2')).toBeLessThanOrEqual(1);
    expect(await shown('countdown')).toBeGreaterThan(20);
    await expect(card(page, 'countdown~2').getByRole('heading', { name: 'Countdown' })).toBeAttached();
    await expectAccessible(page, 'a card without its title');
  });

  test('a new copy leaves a removed one its settings, for Undo', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Duplicate Countdown', exact: true }).click();
    await pick(page, 'countdown~2', 'team', 'ncaam:153');
    await page.getByRole('button', { name: 'Remove Countdown 2' }).click();
    await page.getByRole('button', { name: 'Duplicate Countdown', exact: true }).click();
    await expect(card(page, 'countdown~3')).toContainText('Blue Jackets');
    await ui(page).toast.getByRole('button', { name: 'Undo' }).click();
    await expect(card(page, 'countdown~2')).toContainText('North Carolina');
  });

  test('a copy that is in no layout any more loses its saved choices on the next visit', async ({ page }) => {
    await page.goto('/');
    await edit(page);
    await page.getByRole('button', { name: 'Duplicate Clock', exact: true }).click();
    await page.getByRole('button', { name: 'Remove Clock 2' }).click();
    await done(page);
    await page.reload();
    await expect(card(page, 'clock')).toBeVisible();
    await expect.poll(async () => Object.keys((await settings(page)).widgetPrefs).filter((k) => k.startsWith('clock~'))).toEqual([]);
  });
});
