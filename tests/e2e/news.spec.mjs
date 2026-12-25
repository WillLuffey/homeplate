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

  test('My Sports covers every favorite team, and can narrow to one sport or one team', async ({ page }) => {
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

test.describe('news from other publishers', () => {
  test.use({ savedSettings: { newsCbs: true, layout: [{ cols: '1', items: [['news']] }, { cols: '2-1', items: [['games'], ['schedule']] }] } });
  const heads = (page) => ui(page).widget('news').locator('.news .h').allTextContents();

  test('shows CBS Sports headlines with the publisher named, only headline and link', async ({ page }) => {
    await page.goto('/');
    const cbs = ui(page).widget('news').locator('.news', { hasText: 'CBS test headline one' });
    await expect(cbs).toBeVisible();
    await expect(cbs).toContainText('CBS Sports');
    await expect(cbs).toHaveAttribute('href', 'https://www.cbssports.com/nhl/news/test-one/');
    await expect(cbs.locator('.d')).toHaveCount(0); // no article text is copied
    await expect(cbs.locator('img')).toHaveAttribute('src', 'https://sportshub.cbsistatic.com/i/test-one.jpg'); // the lead picture is hotlinked from CBS
    expect((await heads(page)).join('|')).not.toContain('Off-site link'); // a link that leaves the publisher is dropped
  });

  test('each source can be switched off in Settings and the choice is saved', async ({ page }) => {
    await page.goto('/');
    await ui(page).openSettings();
    const cbsToggle = page.getByLabel('News from CBS Sports');
    await expect(cbsToggle).toBeChecked();
    await cbsToggle.uncheck();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).newsCbs)).toBe(false);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('hp:c3:ext:cbs:')))).toEqual([]);
    await expect(ui(page).widget('news').locator('.news', { hasText: 'CBS Sports' })).toHaveCount(0);
    await expect(ui(page).widget('news').locator('.news').first()).toContainText('ESPN');
    await page.getByLabel('News from ESPN').uncheck();
    await expect(ui(page).widget('news')).toContainText('All news sources are switched off');
  });
});

test.describe('other publishers are opt-in', () => {
  test('a fresh install asks no one but ESPN, and Settings turns CBS Sports on', async ({ page, strayRequests }) => {
    const asked = [];
    page.on('request', (r) => { if (/cbssports\.com/.test(r.url())) asked.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).widget('news').locator('.news').first()).toContainText('ESPN');
    expect(asked).toEqual([]);
    await ui(page).openSettings();
    const toggle = page.getByLabel('News from CBS Sports');
    await expect(toggle).not.toBeChecked();
    await toggle.check();
    await expect(ui(page).widget('news').locator('.news', { hasText: 'CBS test headline one' })).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).newsCbs)).toBe(true);
    void strayRequests;
  });
});

test.describe('show more news', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['news']] }], view: 'nhl', widgetPrefs: { 'news.count': '6' } } });
  test('adds another screenful until there are no more', async ({ page }) => {
    const story = (i) => ({ id: i, headline: `Story ${i}`, published: new Date(Date.UTC(2026, 0, 1) - i * 3600e3).toISOString(), links: { web: { href: `https://www.espn.com/story/_/id/${i}` } } });
    await page.route(/\/news\?/, (r) => {
      const n = r.request().url().includes('limit=50') ? 30 : 20;
      return r.fulfill({ json: { articles: Array.from({ length: n }, (_, i) => story(i + 1)) }, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/');
    const w = ui(page).widget('news');
    await expect(w.locator('a.news')).toHaveCount(6);
    const more = w.getByRole('button', { name: 'Show more news' });
    for (const n of [12, 18, 24, 30]) {
      await more.click();
      await expect(w.locator('a.news')).toHaveCount(n);
    }
    await expect(more).toHaveCount(0);
  });
});

test.describe('show more news when ESPN fails', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['news']] }], view: 'nhl', widgetPrefs: { 'news.count': '6' } } });
  test('keeps the stories on screen and offers to try again', async ({ page }) => {
    const story = (i) => ({ id: i, headline: `Story ${i}`, published: new Date(Date.UTC(2026, 0, 1) - i * 3600e3).toISOString(), links: { web: { href: `https://www.espn.com/story/_/id/${i}` } } });
    await page.route(/\/news\?/, (r) => (r.request().url().includes('limit=50')
      ? r.fulfill({ status: 500, body: 'oops', headers: { 'access-control-allow-origin': '*' } })
      : r.fulfill({ json: { articles: Array.from({ length: 20 }, (_, i) => story(i + 1)) }, headers: { 'access-control-allow-origin': '*' } })));
    await page.goto('/');
    const w = ui(page).widget('news');
    await w.getByRole('button', { name: 'Show more news' }).click();
    await expect(w.getByRole('button', { name: 'Try again' })).toBeVisible({ timeout: 15000 });
    await expect(w.locator('a.news')).toHaveCount(12);
  });
});
