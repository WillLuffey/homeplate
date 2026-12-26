import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const full = (page) => page.locator('#wfull');
const expandBtn = (page, id) => ui(page).widget(id).getByRole('button', { name: /full screen/ });

test.describe('full screen widgets', () => {
  test('Standings opens big with the whole team names and extra columns, and Esc closes it and returns focus', async ({ page }) => {
    await page.goto('/');
    const btn = expandBtn(page, 'standings');
    await btn.click();
    await expect(full(page)).toBeVisible();
    await expect(page.locator('#wfull-close')).toBeFocused();
    await expect(full(page).locator('#wfull-t')).toHaveText('Standings');
    await expect(full(page).locator('thead th')).toContainText(['GP', 'W', 'L', 'OTL', 'PTS', 'P%', 'DIFF', 'GF', 'GA', 'Home', 'Away', 'L10']);
    await expect(full(page).locator('tbody tr').first()).toContainText('Hurricanes'); // the whole name, not CAR
    await expect(ui(page).widget('standings').locator('thead th')).not.toContainText(['GF']); // the card keeps its compact table
    await page.keyboard.press('Escape');
    await expect(full(page)).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test('the browser Back button closes it and stays on the dashboard', async ({ page }) => {
    await page.goto('/');
    const url = page.url();
    await expandBtn(page, 'standings').click();
    await expect(full(page)).toBeVisible();
    expect(page.url()).toBe(url);
    await page.goBack();
    await expect(full(page)).toBeHidden();
    expect(page.url()).toBe(url);
    await expect(ui(page).widget('standings')).toBeVisible();
  });

  test('the ✕ button closes it, and the page behind it cannot be reached while it is open', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await expect(page.locator('.wrap')).toHaveAttribute('inert', '');
    await page.locator('#wfull-close').click();
    await expect(full(page)).toBeHidden();
    await expect(page.locator('.wrap')).not.toHaveAttribute('inert', '');
  });

  test('it sits under the header as a panel, and a click on the blurred page around it closes it', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    const panel = await full(page).getByRole('dialog').boundingBox();
    const top = await page.locator('.top').boundingBox();
    expect(panel.y).toBeGreaterThan(top.y + top.height);
    await full(page).locator('#wfull-t').click(); // a click inside keeps it open
    await expect(full(page)).toBeVisible();
    await page.mouse.click(5, top.height + 100);
    await expect(full(page)).toBeHidden();
    await expect(expandBtn(page, 'standings')).toBeFocused();
    await expect(page.locator('.wrap')).not.toHaveAttribute('inert', '');
  });

  test('a header tab closes it and switches, with no extra history entry left behind', async ({ page }) => {
    await page.goto('/');
    const start = page.url();
    await expandBtn(page, 'standings').click();
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await expect(full(page)).toBeHidden();
    await expect(page).toHaveURL(/nhl/);
    await page.goBack();
    await expect(page).toHaveURL(start);
  });

  test('closing it keeps the tab you are on, even at the bare address', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await page.goto('/'); // the bare address keeps the tab last used
    await expandBtn(page, 'standings').click();
    await page.locator('#wfull-close').click();
    await expect(full(page)).toBeHidden();
    await expect(page.locator('#tabs').getByRole('link', { name: 'NHL' })).toHaveAttribute('aria-current', 'page');
  });

  test('a double click outside goes back only once, and a drag from inside to outside does not close it', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    const url = page.url();
    await expandBtn(page, 'standings').click();
    const t = await full(page).locator('#wfull-t').boundingBox();
    await page.mouse.move(t.x + 5, t.y + 5); await page.mouse.down(); await page.mouse.move(5, t.y); await page.mouse.up();
    await expect(full(page)).toBeVisible();
    await page.mouse.dblclick(5, t.y);
    await expect(full(page)).toBeHidden();
    await expect(page).toHaveURL(url);
  });

  test('the tab already selected closes it without leaving an extra history entry', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await expandBtn(page, 'standings').click();
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await expect(full(page)).toBeHidden();
    await page.goBack();
    await expect(page).not.toHaveURL(/nhl/);
  });

  test('a header button closes it and does its own job', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await page.locator('#open-settings').click();
    await expect(full(page)).toBeHidden();
    await expect(page.locator('#drawer')).toHaveClass(/on/);
    await expect(page.locator('#drawer-close')).toBeFocused();
  });

  test('the group menu works in it and the card behind follows', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    const pick = full(page).locator('#st-group-full');
    await pick.selectOption('all');
    await expect(pick).toHaveValue('all');
    await expect(pick).toBeFocused();
    await expect(ui(page).widget('standings').locator('#st-group')).toHaveValue('all');
  });

  test('after a reload the ✕ button still just closes it', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await page.reload();
    await expect(full(page)).toBeHidden();
    await expandBtn(page, 'standings').click();
    await page.locator('#wfull-close').click();
    await expect(full(page)).toBeHidden();
    await expect(ui(page).widget('standings')).toBeVisible();
  });

  test('Esc closes a panel opened over it first, not the full screen view', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await page.evaluate(() => { document.querySelector('#drawer').classList.add('on'); }); // as if a panel were opened over it
    await expect(page.locator('#drawer')).toHaveClass(/on/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#drawer')).not.toHaveClass(/on/);
    await expect(full(page)).toBeVisible();
  });

  test('a team link inside it opens that team page', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await full(page).locator('tbody .team button').first().click();
    await expect(full(page)).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('passes the accessibility checks', async ({ page }) => {
    await page.goto('/');
    await expandBtn(page, 'standings').click();
    await expect(full(page).locator('tbody tr').first()).toBeVisible();
    await expectAccessible(page, 'full screen standings', '#wfull');
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 360, height: 740 } });
    test('fills the width under the header, scrolls its table sideways with the team name pinned, and Back closes it', async ({ page }) => {
      await page.goto('/');
      await expandBtn(page, 'standings').click();
      const box = await full(page).getByRole('dialog').boundingBox();
      const head = await page.locator('.top').boundingBox();
      expect(box.y).toBeGreaterThan(head.y + head.height);
      expect(box.width).toBeGreaterThanOrEqual(310); // it opens at 98% of its size
      await expect.poll(async () => { const b = await full(page).getByRole('dialog').boundingBox(); return b.y + b.height; }).toBeLessThanOrEqual(740);
      const body = full(page).locator('#wfull-b');
      await expect(body.locator('tbody tr').first()).toBeVisible();
      expect(await body.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
      await body.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
      await expect(body.locator('tbody tr').first().locator('td').first()).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goBack();
      await expect(full(page)).toBeHidden();
    });
  });

  test('widgets with live game state keep their card (no full screen button)', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('games').getByRole('button', { name: /full screen/ })).toHaveCount(0);
  });
});
