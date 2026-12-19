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

  test('full width, hide and show from edit mode, kept after a reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Show My teams full width' }).click();
    await expect.poll(() => order(page, '#col-full')).toEqual(['myteams']);
    await page.getByRole('button', { name: 'Hide News' }).click();
    await expect(ui(page).widget('news')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Show News' })).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('#edit-tray')).toBeHidden();

    await page.reload();
    expect(await order(page, '#col-full')).toEqual(['myteams']);
    await expect(ui(page).widget('news')).toHaveCount(0);

    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Show News' }).click();
    await expect(ui(page).widget('news')).toBeVisible();
    await page.getByRole('button', { name: 'Fit My teams to its column' }).click();
    await expect.poll(() => order(page, '#col-main')).toEqual(['myteams', 'games']);
  });

  test('dragging a section moves it and saves the new spot', async ({ page }) => {
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await expect(page.locator('[data-w="schedule"] .edit-bar')).toBeVisible();
    const from = await page.locator('[data-w="schedule"] .edit-bar b').boundingBox();
    const to = await page.locator('#col-full').boundingBox();
    await page.mouse.move(from.x + 10, from.y + 5);
    await page.mouse.down();
    await page.mouse.move(from.x + 20, from.y + 15, { steps: 5 });
    await page.mouse.move(to.x + 100, to.y + 20, { steps: 20 });
    await page.mouse.move(to.x + 110, to.y + 25, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => order(page, '#col-full')).toEqual(['schedule']);
    const saved = await widgets(page);
    expect(saved.find((w) => w.id === 'schedule').place).toBe('full');
    expect(saved[0].id).toBe('schedule');
  });
});
