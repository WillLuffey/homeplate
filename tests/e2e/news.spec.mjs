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

test.describe('news filters', () => {
  test.use({ savedSettings: { favorites: { nhl: { teams: ['29', '6'], players: [] }, nba: { teams: ['13'], players: [] } }, layout: [{ cols: '1', items: [['news']] }, { cols: '2-1', items: [['games'], ['schedule']] }] } });
  const filter = (page) => ui(page).widget('news').getByRole('combobox', { name: 'News filter' });
  const heads = (page) => ui(page).widget('news').locator('.news .h').allTextContents();

  test('My Teams covers every favorite team, and can narrow to one sport or one team', async ({ page }) => {
    await page.goto('/');
    await expect(story(page)).toBeVisible();
    await expect(filter(page).locator('option')).toHaveText(['All my teams', 'League headlines', 'NHL teams', 'NBA teams', 'NHL Columbus Blue Jackets', 'NBA Los Angeles Lakers', 'NHL Edmonton Oilers']);
    const all = (await heads(page)).join('|');
    expect(all).toContain('nhl team 29');
    expect(all).toContain('nhl team 6');
    expect(all).toContain('nba team 13');
    expect(all).not.toContain('league)');
    await filter(page).focus();
    await filter(page).selectOption('l:nba');
    await expect(filter(page)).toBeFocused(); // the card's header is redrawn, focus stays
    await expect.poll(async () => (await heads(page)).every((h) => /nba team 13/.test(h))).toBe(true);
    await filter(page).selectOption('t:nhl:6');
    await expect.poll(async () => (await heads(page)).every((h) => /nhl team 6\)/.test(h))).toBe(true);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['news.filter:home'])).toBe('t:nhl:6');
  });

  test('a sport tab shows that sport and its favorite teams, never another sport', async ({ page }) => {
    await page.goto('/');
    await ui(page).tab('NHL').click();
    await expect(filter(page).locator('option')).toHaveText(['NHL news and my teams', 'All NHL news', 'My teams only', 'Columbus Blue Jackets', 'Edmonton Oilers']);
    await expect.poll(async () => (await heads(page)).join('|')).toContain('nhl league');
    const all = (await heads(page)).join('|');
    expect(all).toContain('nhl team 29');
    expect(all).not.toContain('nba');
    await filter(page).selectOption('league');
    await expect.poll(async () => (await heads(page)).every((h) => /nhl league/.test(h))).toBe(true);
    await filter(page).selectOption('favs');
    await expect.poll(async () => (await heads(page)).every((h) => /nhl team/.test(h))).toBe(true);
    // Each tab remembers its own filter.
    await ui(page).tab('NBA').click();
    await expect(filter(page)).toHaveValue('all');
  });

  test('can show only videos, and mix league headlines in with the teams', async ({ page }) => {
    await page.goto('/');
    await expect(story(page)).toBeVisible();
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'News options' }).click();
    await page.locator('.w-opts select[data-wpref="news.kind"]').selectOption('video');
    await expect.poll(async () => (await heads(page)).every((h) => /^Video clip/.test(h))).toBe(true);
    expect((await heads(page)).length).toBeGreaterThan(0);
    await page.locator('.w-opts select[data-wpref="news.kind"]').selectOption('all');
    await page.locator('.w-opts select[data-wpref="news.league"]').selectOption('on');
    await expect.poll(async () => (await heads(page)).join('|')).toContain('league)');
    await page.getByRole('button', { name: 'Done' }).click();
    await filter(page).selectOption('lh');
    await expect.poll(async () => { const h = await heads(page); return h.length > 0 && h.every((x) => /league\)/.test(x)); }).toBe(true);
  });
});
