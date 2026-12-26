import { test, expect, expectAccessible } from './fixtures.mjs';

const KNICKS = { leagues: ['nhl', 'nba'], favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['18'], players: [] } }, mainTeam: 'nhl:29' };
const LAYOUT = [{ cols: '1-1', items: [['greeting', 'tonight', 'standings'], ['countdown', 'search', 'games']] }];
const card = (page, id) => page.locator(`[data-w="${id}"]`);
const style = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el)[p], prop);
const choose = async (page, id, name, value) => {
  await page.locator(`[data-act="widget-opts"][data-id="${id}"]`).click();
  await card(page, id).locator(`[data-wpref="${id}.${name}"]`).selectOption(value);
};
const NONE = 'rgba(0, 0, 0, 0)';

test.describe('a full screen widget with its title hidden', () => {
  test.use({ savedSettings: { ...KNICKS, layout: LAYOUT, widgetPrefs: { 'tonight.header': 'hide', 'games.header': 'hide', 'standings.header': 'hide' } } });

  test('takes no room for a header, and shows the full screen button on hover or focus', async ({ page }) => {
    await page.goto('/');
    const w = card(page, 'tonight');
    await expect(w.locator('.hl-row').first()).toBeVisible();
    const gap = () => w.evaluate((el) => el.querySelector('[data-body]').getBoundingClientRect().top - el.getBoundingClientRect().top);
    expect(await gap()).toBeLessThanOrEqual(2);
    const button = w.getByRole('button', { name: /full screen/ });
    await expect(button.locator('..')).toHaveCSS('opacity', '0');
    await w.hover();
    await expect(button.locator('..')).toHaveCSS('opacity', '1');
    await page.mouse.move(0, 0);
    await expect(button.locator('..')).toHaveCSS('opacity', '0');
    await button.focus();
    await expect(button.locator('..')).toHaveCSS('opacity', '1');
    await button.press('Enter');
    await expect(page.locator('.wfull')).toBeVisible();
  });

  test('the hidden button takes no clicks, and keeps off the group menu when shown', async ({ page }) => {
    await page.goto('/');
    const w = card(page, 'standings');
    const menu = w.locator('.st-pick select').first();
    await expect(menu).toBeVisible();
    const button = w.getByRole('button', { name: /full screen/ });
    await expect(button.locator('..')).toHaveCSS('pointer-events', 'none');
    await w.hover();
    const a = await menu.boundingBox(); const b = await button.boundingBox();
    expect(a.x + a.width).toBeLessThanOrEqual(b.x);
  });

  test('a header with menus of its own stays', async ({ page }) => {
    await page.goto('/');
    const head = card(page, 'games').locator('.card-h');
    await expect(head.locator('[data-head] > *').first()).toBeVisible();
    expect((await head.boundingBox()).height).toBeGreaterThan(30);
  });
});

test.describe('the button on a touch screen', () => {
  test.use({ savedSettings: { ...KNICKS, layout: LAYOUT, widgetPrefs: { 'tonight.header': 'hide' } }, hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  test('is always there, under the content', async ({ page }) => {
    await page.goto('/');
    const w = card(page, 'tonight');
    const last = w.locator('.hl-row').last();
    await expect(last).toBeVisible();
    const button = w.getByRole('button', { name: /full screen/ });
    await expect(button.locator('..')).toHaveCSS('opacity', '1');
    const row = await last.boundingBox();
    expect((await button.boundingBox()).y).toBeGreaterThanOrEqual(row.y + row.height - 1);
  });
});

test.describe('widget background', () => {
  test.use({ savedSettings: { ...KNICKS, layout: LAYOUT } });

  test('a card can be made transparent, and stays so after a reload', async ({ page }) => {
    await page.goto('/');
    expect(await style(card(page, 'countdown'), 'backgroundColor')).not.toBe(NONE);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await choose(page, 'countdown', 'bg', 'clear');
    await choose(page, 'tonight', 'bg', 'clear');
    await page.getByRole('button', { name: 'Done' }).click();
    await page.reload();
    for (const id of ['countdown', 'tonight']) {
      await expect(card(page, id)).toHaveAttribute('data-surface', 'clear');
      expect(await style(card(page, id), 'backgroundColor')).toBe(NONE);
      expect(await style(card(page, id), 'boxShadow')).toBe('none');
    }
    await expect(card(page, 'countdown').locator('.cd')).toHaveCSS('background-image', 'none');
    await expectAccessible(page, 'transparent widgets');
  });

  test('the greeting and the search box can be given a card', async ({ page }) => {
    await page.goto('/');
    expect(await style(card(page, 'greeting'), 'backgroundColor')).toBe(NONE);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await choose(page, 'greeting', 'bg', 'card');
    await choose(page, 'search', 'bg', 'card');
    await page.getByRole('button', { name: 'Done' }).click();
    for (const id of ['greeting', 'search']) expect(await style(card(page, id), 'backgroundColor')).not.toBe(NONE);
    await page.getByRole('button', { name: /^Search with/ }).click();
    await page.locator('#search-menu .srch-opt').last().click({ trial: true }); // the card does not cut the menu off
    await expectAccessible(page, 'greeting and search on cards');
  });
});

test.describe('widget padding', () => {
  test.use({ savedSettings: { ...KNICKS, layout: [{ cols: '1-1', items: [['clock', 'standings'], ['news']] }], widgetPrefs: { 'clock.style': 'flip' } } });

  test('tightens table rows and news stories, and leaves a hidden title bar alone', async ({ page }) => {
    await page.goto('/');
    const w = card(page, 'standings');
    await expect(w.locator('.st td').first()).toBeVisible();
    const story = card(page, 'news').locator('.news').first();
    await expect(story).toBeVisible();
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await choose(page, 'standings', 'header', 'hide');
    await card(page, 'standings').locator('[data-wpref="standings.pad"]').selectOption('none'); // the options are still open
    await choose(page, 'news', 'pad', 'none');
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(w.locator('.st td').first()).toHaveCSS('padding-top', '2px');
    await expect(story).toHaveCSS('padding-top', '2px');
    await expect(w.locator('.card-h')).toHaveCSS('padding-top', '0px');
  });

  test('closes up the room in a widget, stays so after a reload, and can be put back', async ({ page }) => {
    await page.goto('/');
    const clock = card(page, 'clock').locator('.bigclock');
    const row = card(page, 'standings').locator('.st-pick');
    await expect(row).toBeVisible();
    const before = (await clock.boundingBox()).height;
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await choose(page, 'clock', 'pad', 'none');
    await choose(page, 'standings', 'pad', 'small');
    await page.getByRole('button', { name: 'Done' }).click();
    await page.reload();
    await expect(clock).toHaveCSS('padding-top', '0px');
    await expect(clock).toHaveCSS('padding-bottom', '0px');
    await expect(row).toHaveCSS('padding-top', '5px');
    expect((await clock.boundingBox()).height).toBeLessThan(before - 15);
    await expectAccessible(page, 'widgets with less padding');
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await choose(page, 'clock', 'pad', 'normal');
    await expect(card(page, 'clock')).not.toHaveAttribute('data-pad', /./);
  });
});
