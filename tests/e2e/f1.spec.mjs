import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('Formula 1: saved dashboards from when it was a widget', () => {
  test.use({ savedSettings: { gamesFilter: 'all', leagues: ['nhl'], layout: [{ cols: '1-1', items: [['games'], ['f1']] }] } });
  test('switches the tab on in place of the widget, and asks ESPN for no F1 data until it is opened', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/racing\/f1/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(ui(page).widget('f1')).toHaveCount(0);
    await expect(page.locator('#tabs [data-v="f1"]')).toHaveCount(1);
    expect(seen).toEqual([]);
  });
});

test.describe('Formula 1 tab', () => {
  test('is not in the top bar until it is switched on, and /f1 switches it on', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/racing\/f1/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(page.locator('#tabs [data-v="f1"]')).toHaveCount(0);
    expect(seen).toEqual([]);
    await page.goto('/f1');
    await expect(page.locator('#tabs [data-v="f1"]')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.f1-page')).toContainText('Saudi Arabian Grand Prix');
    expect(seen.length).toBeGreaterThan(0);
  });

  test('can be added from Customize and shows the race, both championships and the last race', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.games).toBeVisible();
    await u.openSettings();
    await u.drawer.getByRole('checkbox', { name: 'Formula 1' }).check();
    await page.keyboard.press('Escape');
    await page.locator('#tabs [data-v="f1"]').click();
    const f1 = page.locator('.f1-page');
    await expect(f1).toContainText('Saudi Arabian Grand Prix');
    await expect(f1).toContainText('Round 4 of 4');
    await expect(f1).toContainText('Practice 1');
    await expect(f1.getByRole('list', { name: 'Driver points' })).toContainText('Kimi Antonelli');
    await expect(f1.getByRole('list', { name: 'Driver points' })).toContainText('−10'); // gap to the leader, next to the bar
    await expect(f1.getByRole('list', { name: 'Constructor points' })).toContainText('Mercedes');
    await expect(f1).toContainText('Max Verstappen');
    await expect(f1.getByLabel('lost 1 place')).toBeVisible(); // Piastri qualified second and finished third
    const race = f1.getByRole('region', { name: 'Points race' });
    await expect(race).toContainText('After round 3, Kimi Antonelli leads with 68, 10 ahead of Max Verstappen. Most points in the last round: Kimi Antonelli, 25.');
    await expect(race.locator('svg')).toHaveAttribute('aria-label', /Points race, top 3 drivers/);
    await race.locator('svg').focus();
    await page.keyboard.press('End');
    await expect(race.getByRole('status')).toContainText(/Round 3.*68/);
    await expect(f1).toContainText("Data from ESPN’s public feeds.");
    await expect(page.locator('#edit-layout')).toBeHidden(); // no layout to rearrange here
    await expectAccessible(page, 'the Formula 1 tab');
    await page.locator('#tabs [data-v="nhl"]').click();
    await expect(page.locator('.f1-page')).toHaveCount(0);
    await expect(ui(page).games).toBeVisible();
    await expect(page.locator('#edit-layout')).toBeVisible();
  });
});

test.describe('Formula 1 tab in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true, leagues: ['nhl', 'f1'], view: 'f1' } });
  test('keeps next race visible and hides results and standings until revealed', async ({ page }) => {
    await page.goto('/f1');
    const f1 = page.locator('.f1-page');
    await expect(f1).toContainText('Saudi Arabian Grand Prix');
    await expect(f1).toContainText('Race results and championship standings are hidden in spoiler-free mode.');
    await expect(f1).not.toContainText('Kimi Antonelli');
    await f1.getByRole('button', { name: 'Reveal F1 results' }).click();
    await expect(f1).toContainText('Kimi Antonelli');
  });

  test('a refresh that changes nothing keeps keyboard focus on the reveal button', async ({ page }) => {
    await page.goto('/f1');
    const reveal = page.locator('.f1-page').getByRole('button', { name: 'Reveal F1 results' });
    await reveal.focus();
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.clock.runFor(1000);
    await expect(reveal).toBeFocused();
  });

  test('toggling spoiler-free mode off while an F1 feed errors does not crash', async ({ page }) => {
    await page.route(/racing\/f1\/standings/, (r) => r.fulfill({ status: 500, body: 'oops', headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/f1');
    const f1 = page.locator('.f1-page');
    await expect(f1).toContainText('Race results and championship standings are hidden in spoiler-free mode.');
    await ui(page).openSettings();
    await ui(page).drawer.locator('input[data-set="hideScores"]').uncheck();
    await expect(f1).toContainText("Couldn't load this right now");
  });
});
