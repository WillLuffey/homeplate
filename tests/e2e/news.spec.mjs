import { test, expect, ui } from './fixtures.mjs';

const story = (page) => ui(page).widget('news').locator('.news').first();

test.describe('news in a column', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['schedule', 'news']] }] } });
  test('is a compact list of headlines', async ({ page }) => {
    await page.goto('/');
    await expect(story(page)).toContainText('Top story');
    await expect(ui(page).widget('news').locator('.news-list')).toHaveCSS('display', 'block');
    await expect(story(page).locator('.d')).toBeHidden();
  });
});

test.describe('news at full width', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['news']] }, { cols: '2-1', items: [['games'], ['schedule']] }] } });
  test('shows story cards with a summary', async ({ page }) => {
    await page.goto('/');
    await expect(story(page)).toContainText('Top story');
    await expect(ui(page).widget('news').locator('.news-list')).toHaveCSS('display', 'grid');
    await expect(story(page).locator('.d')).toHaveText(/What happened in the top story/);
    await expect(story(page).locator('.d')).toBeVisible();
  });

  test('the number of stories can be chosen', async ({ page }) => {
    await page.goto('/');
    await expect(story(page)).toBeVisible();
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'News options' }).click();
    await page.locator('.w-opts select[data-wpref="news.count"]').selectOption('6');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['news.count'])).toBe('6');
    await expect(story(page)).toBeVisible();
  });
});
