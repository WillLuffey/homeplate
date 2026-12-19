import { test, expect, ui } from './fixtures.mjs';

const order = (page, col) => page.locator(`${col} > section`).evaluateAll((els) => els.map((e) => e.dataset.w));
const widgets = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgets);

test.describe('layout edit mode', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the dashboard has no layout controls until edit mode is on', async ({ page }) => {
    await expect(ui(page).widget('myteams')).toBeVisible();
    await expect(page.locator('.edit-bar:visible')).toHaveCount(0);
    await expect(page.locator('#edit-tray')).toBeHidden();
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await expect(page.getByRole('button', { name: 'Rearrange dashboard' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.edit-bar:visible')).toHaveCount(6);
    await page.keyboard.press('Escape');
    await expect(page.locator('.edit-bar:visible')).toHaveCount(0);
  });

  test('My Teams starts full width at the top', async ({ page }) => {
    await expect.poll(() => order(page, '#col-full')).toEqual(['myteams']);
    await expect.poll(() => order(page, '#col-main')).toEqual(['games']);
  });

  test('an older saved layout moves My Teams to full width once', async ({ page }) => {
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('hp:settings:v1'));
      delete s.layoutVersion;
      s.widgets.find((w) => w.id === 'myteams').place = 'main';
      localStorage.setItem('hp:settings:v1', JSON.stringify(s));
    });
    await page.reload();
    await expect.poll(() => order(page, '#col-full')).toEqual(['myteams']);
    // Once migrated, choosing the column again sticks.
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Fit My teams to its column' }).click();
    await page.getByRole('button', { name: 'Done' }).click();
    await page.reload();
    await expect.poll(() => order(page, '#col-main')).toEqual(['myteams', 'games']);
  });

  test('fit, full width, hide and show from edit mode, kept after a reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Fit My teams to its column' }).click();
    await expect.poll(() => order(page, '#col-main')).toEqual(['myteams', 'games']);
    await expect(page.locator('#col-full')).toBeHidden();
    await page.getByRole('button', { name: 'Hide News' }).click();
    await expect(ui(page).widget('news')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Show News' })).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('#edit-tray')).toBeHidden();

    await page.reload();
    expect(await order(page, '#col-main')).toEqual(['myteams', 'games']);
    await expect(ui(page).widget('news')).toHaveCount(0);

    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Show News' }).click();
    await expect(ui(page).widget('news')).toBeVisible();
    await page.getByRole('button', { name: 'Show Games full width' }).click();
    await expect.poll(() => order(page, '#col-full')).toEqual(['games']);
  });

  test('a section can be dragged from anywhere on it', async ({ page }) => {
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    const sched = page.locator('[data-w="schedule"]');
    await expect(sched.locator('.edit-bar')).toBeVisible();
    const from = await sched.boundingBox();
    const to = await page.locator('[data-w="games"]').boundingBox();
    // Grab the middle of the card, not its bar, and drop it on the top half of Games.
    const x = from.x + from.width / 2, y = from.y + Math.min(150, from.height / 2);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 10, y + 10, { steps: 5 });
    await page.mouse.move(to.x + to.width / 2, to.y + 30, { steps: 20 });
    await page.mouse.move(to.x + to.width / 2, to.y + 20, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => order(page, '#col-main')).toEqual(['schedule', 'games']);
    const saved = await widgets(page);
    expect(saved.find((w) => w.id === 'schedule').place).toBe('main');
  });

  test('there is no empty full-width drop area while editing', async ({ page }) => {
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Fit My teams to its column' }).click();
    await expect(page.locator('#col-full')).toBeHidden();
  });
});
