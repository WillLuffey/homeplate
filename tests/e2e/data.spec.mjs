import fs from 'node:fs/promises';
import { test, expect, ui } from './fixtures.mjs';

const settingsFile = (obj) => ({ name: 'homeplate-settings.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(obj)) });

test.describe('your data: export, import, reset', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('export downloads the current settings as JSON', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    await u.themes.locator('.theme-opt[data-v="forest"]').click();
    await page.keyboard.press('Escape');
    await u.openSettings();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      u.drawer.getByRole('button', { name: 'Export settings' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('homeplate-settings.json');
    const json = JSON.parse(await fs.readFile(await download.path(), 'utf8'));
    expect(json.theme).toBe('forest');
    expect(json.favorites.nhl.teams).toEqual(['29']);
  });

  test('importing a file restores theme, favorites and widgets', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await page.locator('#import-file').setInputFiles(settingsFile({
      theme: 'paper', timeFormat: '24', userName: 'Imported',
      favorites: { nhl: { teams: ['6'], players: [{ id: '5001', name: 'Sam Skater', teamId: '29', pos: 'C', jersey: '11' }] } },
      widgets: [{ id: 'news', on: false }],
    }));
    await expect(u.toast).toHaveText('Settings imported');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#greet-h')).toHaveText('Good evening, Imported');
    await expect(u.widget('myteams').locator('.hero')).toContainText('Edmonton Oilers');
    await expect(u.widget('players')).toContainText('Sam Skater');
    await expect(u.widget('news')).toHaveCount(0);
    await expect(u.gameRow('9007')).toContainText('21:00');
    await expect(u.drawer.locator('.theme-current')).toContainText('Arena · Light');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
  });

  test('a bad file is rejected and nothing changes', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await page.locator('#import-file').setInputFiles({ name: 'oops.json', mimeType: 'application/json', buffer: Buffer.from('this is not json') });
    await expect(u.toast).toHaveText('That file is not a valid settings export');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'midnight');
    await expect(u.widget('myteams').locator('.hero')).toContainText('Columbus Blue Jackets');
  });

  test('a hostile file cannot inject markup', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await page.locator('#import-file').setInputFiles(settingsFile({
      theme: 'x" onmouseover="alert(1)', userName: '<img src=x onerror=alert(1)>',
      favorites: { nhl: { teams: ['29'], players: [{ id: '1', name: '<b>bold</b>', headshot: 'javascript:alert(1)' }] } },
      layout: [{ cols: '2-1', items: [['games'], ['players']] }],
    }));
    await expect(u.toast).toHaveText('Settings imported');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'midnight');
    await expect(page.locator('#greet-h')).toHaveText('Good evening, <img src=x onerror=alert(1)>');
    await expect(page.locator('#greet-h img')).toHaveCount(0);
    await expect(u.widget('players').locator('b', { hasText: 'bold' })).toHaveCount(0);
    await expect(u.widget('players')).toContainText('<b>bold</b>');
  });

  test('reset everything asks first, then restores defaults', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    await u.themes.locator('[data-act="theme-mode"][data-v="light"]').click();
    await u.themes.locator('.theme-opt[data-v="rink"]').click();
    await page.keyboard.press('Escape');
    await u.openSettings();

    await u.drawer.getByRole('button', { name: 'Reset everything' }).click();
    await expect(u.drawer.locator('#reset-confirm')).toContainText("Reset all settings and favorites? This can't be undone.");
    await u.drawer.getByRole('button', { name: 'Cancel' }).click();
    await expect(u.drawer.locator('#reset-confirm')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'ice');

    await u.drawer.getByRole('button', { name: 'Reset everything' }).click();
    await u.drawer.getByRole('button', { name: 'Yes, reset' }).click();
    await expect(u.toast).toHaveText('HomePlate was reset');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'midnight');
    await expect(u.drawer.locator('.theme-current')).toContainText('Classic · Dark');
  });

  test('clear cached data keeps settings', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    await u.themes.locator('.theme-opt[data-v="violet"]').click();
    await page.keyboard.press('Escape');
    await u.openSettings();
    expect(await page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('hp:c3:')))).toBe(true);
    await page.evaluate(() => localStorage.setItem('hp:c3:test-leftover', '{}')); // nothing would ever rewrite this one
    await u.drawer.getByRole('button', { name: 'Clear cached data' }).click();
    expect(await page.evaluate(() => localStorage.getItem('hp:c3:test-leftover'))).toBeNull();
    await expect(u.toast).toHaveText('Cached data cleared');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'violet');
    await expect(u.games.locator('.game')).toHaveCount(4); // refetched
  });
});
