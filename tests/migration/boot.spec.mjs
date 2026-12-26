/* Settings saved by older versions, booted in a real page: it loads, shows what the owner had,
   and rewrites the saved settings in the current shape. The rules for each file are in migration.test.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '../e2e/fixtures.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'saved');
const FILES = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
// Widgets that must be on the home page, from the layout each file turns into.
const SHOWS = {
  'v1-first-release.json': ['greeting', 'myteams', 'games', 'news', 'standings', 'players'],
  'v2-widget-places.json': ['greeting', 'myteams', 'standings', 'games', 'schedule', 'news'],
  'v3-layout-version-2.json': ['greeting', 'myteams', 'games', 'news', 'schedule', 'standings', 'players'],
  'v4-sections.json': ['greeting', 'myteams', 'standings', 'schedule', 'games', 'news', 'players'],
  'v5-per-tab-and-presets.json': ['greeting', 'clock', 'myteams', 'games', 'schedule', 'standings', 'leaders', 'news'],
  'v6-greeting-off.json': ['clock', 'games', 'standings'],
  'v7-greeting-widget-removed.json': ['myteams', 'news', 'games'],
  'v8-extra-rows-and-opt-ins.json': ['myteams', 'games', 'news', 'war', 'weather'],
};

// The light themes of old saves are now the light version of a theme; the page looks the same.
const NOW = { daylight: 'midnight', ice: 'rink', paper: 'arena' };

for (const file of FILES) {
  test.describe(file, () => {
    const saved = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
    // The shared fixture marks settings as already moved to the greeting widget; leave that to the file, so the move is tested.
    test.use({ savedSettings: { ...saved, greetingWidget: saved.greetingWidget } });

    test('boots with the owner\'s theme and widgets, and saves the current shape', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', saved.theme);
      // Tabs: a saved view that is a league opens that tab, otherwise the home page.
      const view = saved.view && saved.view !== 'home' ? saved.view : 'home';
      const want = view === 'home' ? SHOWS[file] : null;
      if (want) for (const id of want) await expect(page.locator(`[data-w="${id}"]`), `${id} on the page`).toBeVisible();
      else await expect(page.locator('#layout [data-w]').first()).toBeVisible();
      await expect(page.locator('.sk-wrap')).toHaveCount(0);
      const now = await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));
      expect(now).not.toHaveProperty('widgets');
      expect(now).not.toHaveProperty('layoutVersion');
      expect(Array.isArray(now.layout)).toBe(true);
      expect(JSON.stringify(now.layout).includes('"greeting"'), 'greeting on the page').toBe(SHOWS[file].includes('greeting'));
      expect(now.theme).toBe(NOW[saved.theme] || saved.theme);
    });
  });
}
