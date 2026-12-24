/* Visual regression: a picture of each widget state, each clock style and a few whole pages on a light and a dark theme, compared with the
   baselines in tests/component/__screenshots__/. Run by `npm run test:visual` and the "Visual" workflow.

   Baselines are made on the CI runner (GitHub's ubuntu-latest), because text is drawn a little
   differently on every operating system: pictures made on a laptop would never match. To make or
   refresh them, see "Visual baselines" in docs/operations.md. */
import { test, expect, WIDGETS, THEMES, CLOCK_STYLE_IDS, mountWidget, badgeImages } from './harness.mjs';
import { NOW } from '../fixtures/espn.mjs';

/** The widgets and states worth a picture. Loading and error look the same for every card (one shared
    placeholder and one shared message), so three cards stand for all; the rest get every state that differs. */
const SHARED_LOOKS = ['games', 'news', 'standings'];
const LONG = ['myteams', 'schedule', 'standings', 'players', 'news', 'rankings', 'leaders', 'links'];

test.describe.configure({ mode: 'parallel' });

for (const [id, { states }] of Object.entries(WIDGETS)) {
  for (const state of states) {
    if ((state === 'loading' || state === 'error') && !SHARED_LOOKS.includes(id)) continue;
    if (state === 'long' && !LONG.includes(id)) continue;
    for (const theme of Object.keys(THEMES)) {
      test(`${id} ${state} ${theme}`, async ({ page }) => {
        const card = await mountWidget(page, id, { state, theme, freeze: true });
        await expect(card).toHaveScreenshot(`${id}-${state}-${theme}.png`);
      });
    }
  }
}

// The MLB WAR leaders widget reads another host and is tested apart from the list above; its picture states are these.
for (const state of ['ready', 'loading', 'empty', 'error', 'long']) {
  for (const theme of Object.keys(THEMES)) {
    test(`war ${state} ${theme}`, async ({ page }) => {
      const card = await mountWidget(page, 'war', { state, theme, freeze: true });
      await expect(card).toHaveScreenshot(`war-${state}-${theme}.png`);
    });
  }
}

// The other clock styles (the scoreboard is in the pictures above).
for (const style of CLOCK_STYLE_IDS.filter((s) => s !== 'scoreboard')) {
  for (const theme of Object.keys(THEMES)) {
    test(`clock style ${style} ${theme}`, async ({ page }) => {
      const card = await mountWidget(page, 'clock', { theme, freeze: true, settings: { widgetPrefs: { 'clock.style': style, 'clock.bg': 'card' } } });
      await page.evaluate(() => document.fonts.ready); // each style's font is loaded when the style is first drawn
      await expect(card).toHaveScreenshot(`clock-style-${style}-${theme}.png`);
    });
  }
}

/** Whole pages: what no single widget shows (the header and tabs, how sections sit together, Customize, a game page). */
const SIZES = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } };
const settled = async (page) => {
  await expect(page.locator('.skeleton, .sk-wrap')).toHaveCount(0);
  // Lazy images below the fold load only when scrolled to, which a full-page picture would do halfway through.
  await page.evaluate(() => { for (const img of document.images) img.loading = 'eager'; });
  await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every((i) => i.complete));
};
const PAGES = {
  dashboard: { path: '/', ready: async () => {}, options: { fullPage: true } },
  customize: { path: '/', ready: async (page) => { await page.getByRole('button', { name: 'Customize HomePlate' }).click(); await expect(page.locator('#drawer')).toHaveClass(/\bon\b/); }, options: {} },
  game: { path: '/#/game/nhl/9005', ready: async (page) => { await expect(page.locator('#dt-h')).toHaveText('Pittsburgh Penguins at Columbus Blue Jackets'); }, options: { fullPage: true } },
};
for (const [theme, id] of Object.entries(THEMES)) {
  test.describe(`whole pages ${theme}`, () => {
    test.use({ savedSettings: { theme: id, gamesFilter: 'all', widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto' } } });
    for (const [name, { path, ready, options }] of Object.entries(PAGES)) {
      for (const [size, viewport] of Object.entries(SIZES)) {
        test(`page ${name} ${size} ${theme}`, async ({ page }) => {
          await page.setViewportSize(viewport);
          await badgeImages(page);
          await page.addInitScript(() => { try { sessionStorage.setItem('hp:seed', 'fixed'); } catch (e) { /* no storage */ } });
          await page.clock.pauseAt(new Date(NOW.getTime() + 1000));
          await page.goto(path);
          await settled(page);
          await ready(page);
          await settled(page);
          await expect(page).toHaveScreenshot(`page-${name}-${size}-${theme}.png`, options);
        });
      }
    }
  });
}
