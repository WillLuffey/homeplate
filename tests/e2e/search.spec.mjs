import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const withSearch = (prefs = {}) => ({ layout: [{ cols: '1-1', items: [['games'], ['search']] }], widgetPrefs: prefs });
/** Search engines are not reachable from tests: answer their pages with a stub and remember what was asked for. */
const stubEngines = async (page) => {
  const asked = [];
  await page.context().route(/^https:\/\/(duckduckgo\.com|www\.google\.com|search\.brave\.com)\//, (route) => { asked.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'text/html', body: '<title>results</title>results' }); });
  return asked;
};

test.describe('web search: added to a dashboard that does not have it', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['games']] }] } });
  test('a saved dashboard gets no search box on its own; Add widget offers it and adding it sends nothing', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (!/^http:\/\/localhost/.test(r.url()) && !/espn/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(ui(page).widget('search')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: /Add widget/ }).click();
    const menu = page.getByRole('dialog', { name: 'Add a widget' });
    await expect(menu).toContainText('Web search');
    await menu.getByRole('button', { name: 'Add Web search to the bottom' }).click();
    const w = ui(page).widget('search');
    await expect(w.getByRole('search', { name: 'Web search' })).toBeVisible();
    await expect(w.getByRole('button', { name: 'Search with Google' })).toBeVisible();
    await expect(w.locator('.card-h')).toHaveCount(0); // just the bar: no card, no title
    await expect(w.locator('#search-eng svg.srch-logo')).toBeVisible();
    expect(seen).toEqual([]);
  });
});

test.describe('web search: above other widgets', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['search', 'games']] }] } });
  test('the engine menu opens over what is below it and moves nothing', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('search'), top = async () => (await ui(page).games.boundingBox()).y;
    await expect(ui(page).games.locator('[data-body]').getByText('Penguins').first()).toBeVisible();
    const before = await top();
    await w.getByRole('button', { name: 'Search with Google' }).click();
    const last = w.getByRole('button', { name: 'ESPN (sports)' });
    await expect(last).toBeVisible();
    expect(await top()).toBe(before);
    expect((await last.boundingBox()).y).toBeGreaterThan(before); // it really is on top of the games
    await last.click(); // Playwright refuses this if a widget covers it
    await expect(w.getByRole('button', { name: 'Search with ESPN (sports)' })).toBeVisible();
  });
});

test.describe('web search: searching', () => {
  test.use({ savedSettings: withSearch() });

  test('Enter goes straight to the default engine with the words encoded', async ({ page }) => {
    const asked = await stubEngines(page);
    await page.goto('/');
    const w = ui(page).widget('search');
    await w.getByLabel('Search words').fill('blue jackets & scores');
    await w.getByLabel('Search words').press('Enter');
    await page.waitForURL('https://www.google.com/search?q=blue%20jackets%20%26%20scores');
    expect(asked).toEqual(['https://www.google.com/search?q=blue%20jackets%20%26%20scores']);
  });

  test('an empty search goes nowhere', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('search');
    await w.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(w.getByLabel('Search words')).toBeFocused();
    await expect(page).toHaveURL(/localhost/);
  });

  test('another engine for one search leaves the default alone; Make default saves it on this device', async ({ page }) => {
    const asked = await stubEngines(page);
    await page.goto('/');
    const w = ui(page).widget('search');
    await w.getByRole('button', { name: 'Search with Google' }).click();
    await w.getByRole('button', { name: 'DuckDuckGo' }).click();
    await expect(w).toContainText("Opens DuckDuckGo's results in this tab. Nothing is sent until you search.");
    await expect(w.getByRole('button', { name: 'Make DuckDuckGo my default' })).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['search.engine'])).toBeUndefined();
    await w.getByLabel('Search words').fill('keep me');
    await w.getByRole('button', { name: 'Make DuckDuckGo my default' }).click();
    await expect(w.getByLabel('Search words')).toHaveValue('keep me');
    await expect(w.getByRole('button', { name: 'Search with DuckDuckGo' })).toBeVisible();
    await expect(w.getByRole('button', { name: /my default/ })).toBeHidden();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs['search.engine'])).toBe('duckduckgo');
    await page.reload();
    await expect(ui(page).widget('search').getByRole('button', { name: 'Search with DuckDuckGo' })).toBeVisible();
    await ui(page).widget('search').getByLabel('Search words').fill('nhl');
    await ui(page).widget('search').getByRole('button', { name: 'Search', exact: true }).click();
    await page.waitForURL('https://duckduckgo.com/?q=nhl');
    expect(asked).toEqual(['https://duckduckgo.com/?q=nhl']);
  });

  test('the options set the default, open results in a new tab, and reset', async ({ page }) => {
    await stubEngines(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Web search options' }).click();
    await page.getByLabel('Default search engine').selectOption('brave');
    await page.getByLabel('Open results in').selectOption('new');
    const w = ui(page).widget('search');
    await expect(w.getByRole('button', { name: 'Search with Brave Search' })).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).first().click();
    await w.getByLabel('Search words').fill('mlb');
    const [popup] = await Promise.all([page.context().waitForEvent('page'), w.getByRole('button', { name: 'Search', exact: true }).click()]);
    await popup.waitForURL('https://search.brave.com/search?q=mlb');
    await expect(page).toHaveURL(/localhost/);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    if (!(await page.getByRole('button', { name: /Reset to Google/ }).isVisible())) await page.getByRole('button', { name: 'Web search options' }).click();
    await page.getByRole('button', { name: /Reset to Google/ }).click();
    await expect(w.getByRole('button', { name: 'Search with Google' })).toBeVisible();
    await expect(page.getByLabel('Default search engine')).toHaveValue('google');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).widgetPrefs)).not.toHaveProperty('search.engine');
  });

  test('is usable with the keyboard and passes the accessibility checks in every theme', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('search');
    await w.getByRole('button', { name: /^Search with/ }).focus();
    await page.keyboard.press('Tab');
    await expect(w.getByLabel('Search words')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(w.getByRole('button', { name: 'Search', exact: true })).toBeFocused();
    for (const theme of await page.evaluate(() => window.HP.THEMES.flatMap((t) => [true, false].map((light) => window.HP.themeCss(t, light))))) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      await expectAccessible(page, `web search in ${theme}`, '[data-w="search"]');
    }
  });
});
