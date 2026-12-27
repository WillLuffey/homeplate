/* Shared Playwright setup for every HomePlate journey:
   - the clock is frozen at the fake season's NOW,
   - ESPN feeds are answered from tests/fixtures/espn.mjs,
   - ESPN images get a tiny placeholder,
   - any other outside request is blocked and recorded, so a test fails if
     the app starts calling hosts it shouldn't (privacy promise),
   - an uncaught script error fails the test. */
import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { NOW, espnRespond } from '../fixtures/espn.mjs';
import { OPEN_METEO_API, openMeteoRespond } from '../fixtures/openmeteo.mjs';
import { MLB_API, mlbRespond } from '../fixtures/mlb.mjs';
import { collector, measuredFiles, tokensOf } from '../coverage/lines.mjs';

// With COVERAGE set, what each page ran of the app's scripts is saved for tools/coverage.mjs (Chromium only: V8).
const coverage = process.env.COVERAGE ? collector('e2e') : null;
const measured = coverage && new Set(measuredFiles());

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const ESPN_API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;
const CBS_FEED = /^https:\/\/www\.cbssports\.com\/rss\/headlines\//;
export const CBS_RSS = `<?xml version="1.0" encoding="UTF-8" ?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>CBS Sports Headlines</title>
<item><title> CBS test headline one </title><link> https://www.cbssports.com/nhl/news/test-one/ </link><description>Body text that must not be shown</description><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate><guid isPermaLink="false">cbs-1</guid><enclosure url="https://sportshub.cbsistatic.com/i/test-one.jpg" length="1" type="image/jpeg" /></item>
<item><title>Off-site link is dropped</title><link>https://evil.example/x</link><pubDate>Thu, 15 Jan 2026 22:00:00 +0000</pubDate><guid>cbs-2</guid></item></channel></rss>`;
const ESPN_IMG = /^https:\/\/([a-z0-9.-]*espncdn\.com|espnmedia-cdn\.akamaized\.net|sportshub\.cbsistatic\.com)\//;

/** Seeded visitors follow the Columbus Blue Jackets (a fresh install follows no one). A test's own favorites are added league by league. */
const FOLLOWING = { mainTeam: 'nhl:29', favorites: { nhl: { teams: ['29'], players: [] } } };

/** Syncs the live fake game (Penguins at Blue Jackets, 1-2 in the 2nd) to a stream `lag` ms behind, as its game page would. */
export const syncToStream = (page, lag) => page.addInitScript((ms) => {
  const w = Date.now() - 3600e3;
  localStorage.setItem('hp:sync', JSON.stringify({ 'nhl:9005': { lag: ms, at: Date.now(), tl: [{ w, n: 2, period: 2, s: 492, clock: '8:12', away: 1, home: 2 }] } }));
}, lag);

export const test = base.extend({
  /** Settings to put in localStorage before the page loads (or null for the usual start; false for a browser that has never opened HomePlate). */
  savedSettings: [null, { option: true }],

  /** Every outside URL the page tried that we did not expect. */
  strayRequests: async ({ context }, use) => {
    const stray = [];
    await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => {
      const url = route.request().url();
      if (ESPN_API.test(url)) {
        const { status, body } = espnRespond(url);
        return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
      }
      if (OPEN_METEO_API.test(url)) {
        const { status, body } = openMeteoRespond(url);
        return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
      }
      if (MLB_API.test(url)) {
        const { status, body } = mlbRespond(url);
        return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
      }
      if (CBS_FEED.test(url)) return route.fulfill({ status: 200, body: CBS_RSS, contentType: 'text/xml', headers: { 'access-control-allow-origin': '*' } });
      if (ESPN_IMG.test(url)) return route.fulfill({ status: 200, body: PNG, contentType: 'image/png' });
      stray.push(url);
      return route.abort('blockedbyclient');
    });
    await use(stray);
  },

  page: async ({ page, savedSettings, strayRequests, browserName }, use) => {
    void strayRequests; // make sure routing is installed first
    const errors = [];
    // WebKit reports "ResizeObserver loop completed with undelivered notifications" as an uncaught error when a layout change (a
    // container query re-evaluating as the drawer opens or a theme changes) lands while an observer is delivering. The HTML spec calls
    // it a warning: nothing is lost. Only that exact message is let through, and only a few times per page; a real feedback loop
    // repeats, so more than that, or any other uncaught error, still fails the test.
    let roWarnings = 0;
    page.on('pageerror', (e) => { if (e.message === 'ResizeObserver loop completed with undelivered notifications.') roWarnings++; else errors.push(e.message); });
    const measuring = coverage && browserName === 'chromium';
    if (measuring) await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await page.clock.install({ time: NOW });
    // Journeys that are about the games list start on "All"; a fresh install shows Favorites on My Sports (see games.spec.mjs), so those
    // journeys opt in with savedSettings: { gamesFilter: '' }. A test that passes savedSettings gets the same default.
    const seed = savedSettings === false ? null : savedSettings || { gamesFilter: 'all', widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto' } }; // a returning visitor who has the clock a new dashboard gets
    if (seed) {
      await page.addInitScript((s) => {
        if (!sessionStorage.getItem('hp-test-seeded')) {
          localStorage.setItem('hp:settings:v1', JSON.stringify(s));
          sessionStorage.setItem('hp-test-seeded', '1');
        }
      }, { greetingWidget: true, gamesFilter: 'all', ...FOLLOWING, ...seed, favorites: { ...FOLLOWING.favorites, ...seed.favorites } }); // a test's own layout is used as it is; pass greetingWidget: undefined to test the move of older saves
    }
    await use(page);
    if (measuring && !page.isClosed()) {
      for (const entry of await page.coverage.stopJSCoverage()) {
        const file = URL.canParse(entry.url) ? new URL(entry.url).pathname.slice(1) : '';
        // Only the repository's own copy: the offsets would not fit a changed or stripped one.
        if (measured.has(file) && entry.source === tokensOf(file).source) coverage.add(file, entry.functions);
      }
      coverage.save();
    }
    expect(strayRequests, 'page contacted unexpected hosts').toEqual([]);
    expect(roWarnings, 'ResizeObserver loop warnings (a runaway loop repeats)').toBeLessThanOrEqual(5);
    expect(errors, 'uncaught errors in the page').toEqual([]);
  },
});

export { expect };

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** Accessibility problems axe finds in the page as it is now (WCAG 2.2 A and
    AA, plus axe's best practices), one line each. Transitions finish first
    so colors are read at rest. */
export async function axeProblems(page, include) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getTiming().iterations !== Infinity) // a pulsing dot never finishes
    .map((a) => a.finished.catch(() => {}))));
  let axe = new AxeBuilder({ page }).withTags(AXE_TAGS);
  if (include) axe = axe.include(include);
  const { violations } = await axe.analyze();
  // The header's row of tabs scrolls under the ones pinned at its ends, and axe reads a tab caught part way under as too small.
  // It is scrolled, not small: accessibility.spec.mjs checks that each tab comes fully into view when the keyboard reaches it.
  const scrolledUnder = (rule, node) => rule === 'target-size' && /partially obscured/.test(node.failureSummary) && /^#tabs > \.tab\b/.test(node.target.join(' ')) && !/aria-current/.test(node.html);
  return violations.flatMap((v) => v.nodes.filter((n) => !scrolledUnder(v.id, n)).map((n) => `${v.id} (${v.impact}) at ${n.target.join(' ')}: ${v.help}. ${n.failureSummary.replace(/\s+/g, ' ')}`));
}

/** Fails the test if the page, or the part of it matching `include`, has
    accessibility problems. `state` names what's on screen, for the report. */
export async function expectAccessible(page, state, include) {
  expect(await axeProblems(page, include), `accessibility problems: ${state}`).toEqual([]);
}

/** Handy locators for the dashboard. */
export const ui = (page) => ({
  widget: (id) => page.locator(`[data-w="${id}"]`),
  games: page.locator('[data-w="games"]'),
  /** A game row, by ESPN id (and league, NHL by default). */
  gameRow: (id, lg = 'nhl') => page.locator('.game').filter({ has: page.locator(`.game-main[data-id="${lg}:${id}"]`) }),
  gameIds: () => page.locator('[data-w="games"] .game-main').evaluateAll((els) => els.map((e) => e.dataset.id.split(':')[1])),
  tab: (name) => page.locator('#tabs').getByRole('link', { name, exact: true }),
  drawer: page.locator('#drawer'),
  picker: page.locator('#picker'),
  toast: page.locator('.toast'),
  themes: page.locator('#themes'),
  async openThemes() {
    await page.getByRole('button', { name: 'Theme', exact: true }).click();
    await expect(page.locator('#themes')).toBeVisible();
  },
  async openSettings() {
    await page.getByRole('button', { name: 'Customize HomePlate' }).click();
    await expect(page.locator('#drawer')).toHaveClass(/\bon\b/);
  },
});
