import { test, expect, ui } from './fixtures.mjs';

test('team schedule results end with the W/L chip, so the chips line up', async ({ page }) => {
  await page.goto('/');
  const results = ui(page).widget('schedule').locator('.row .r:has(.chip.wl)');
  await expect(results.first()).toBeVisible();
  const rights = await results.evaluateAll((els) => els.map((r) => {
    const chip = r.querySelector('.chip.wl');
    return { last: r.lastElementChild === chip && !r.lastChild.textContent.trim().replace(chip.textContent, ''), right: Math.round(chip.getBoundingClientRect().right) };
  }));
  expect(rights.every((x) => x.last)).toBe(true);
  expect(new Set(rights.map((x) => x.right)).size).toBe(1);
});

test.describe('team logos on a dark theme', () => {
  test('use ESPN dark-background logos, falling back to the usual one', async ({ page, context }) => {
    await context.route(/500-dark\/cbj\.png$/, (route) => route.fulfill({ status: 404, body: '' })); // no dark logo for Columbus
    await page.goto('/');
    await expect(page.locator('img.logo[src*="/500-dark/"]').first()).toBeVisible();
    await expect(page.locator('img.logo[src$="/500/cbj.png"]').first()).toBeVisible();
    await expect(page.locator('img.logo[src$="/500-dark/cbj.png"]')).toHaveCount(0);
  });

  test('light themes keep the usual logos', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('hp:settings:v1', JSON.stringify({ theme: 'daylight' })));
    await page.goto('/');
    await expect(page.locator('img.logo').first()).toBeVisible();
    await expect(page.locator('img.logo[src*="/500-dark/"]')).toHaveCount(0);
  });
});
