import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('Formula 1 widget: opt-in', () => {
  test('a fresh dashboard has no Formula 1 and makes no request to Jolpica', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/jolpi\.ca/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(ui(page).widget('f1')).toHaveCount(0);
    expect(seen).toEqual([]);
  });
});

test.describe('Formula 1 widget: added', () => {
  test.use({ savedSettings: { gamesFilter: 'all', layout: [{ cols: '1-1', items: [['games'], ['f1']] }] } });
  test('shows the next race weekend, then standings and the last race from the view menu', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('f1');
    await expect(w).toContainText('Australian Grand Prix');
    await expect(w).toContainText('Round 1 of 2');
    await expect(w).toContainText('Practice 1');
    await expect(w.getByRole('link', { name: 'Jolpica F1 API' })).toBeVisible();
    await w.getByLabel('Formula 1 view').selectOption('drivers');
    await expect(ui(page).widget('f1')).toContainText('Andrea Kimi Antonelli');
    await ui(page).widget('f1').getByLabel('Formula 1 view').selectOption('teams');
    await expect(ui(page).widget('f1')).toContainText('Mercedes');
    await ui(page).widget('f1').getByLabel('Formula 1 view').selectOption('last');
    await expect(ui(page).widget('f1')).toContainText('Max Verstappen');
    await expect(ui(page).widget('f1')).toContainText('1:27:36.635');
  });
  test('is accessible on every view', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('f1')).toContainText('Australian Grand Prix');
    await expectAccessible(page);
    await ui(page).widget('f1').getByLabel('Formula 1 view').selectOption('drivers');
    await expect(ui(page).widget('f1')).toContainText('Antonelli');
    await expectAccessible(page);
  });
});
