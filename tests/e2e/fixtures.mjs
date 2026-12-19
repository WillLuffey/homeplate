/* Shared Playwright setup for every HomePlate journey:
   - the clock is frozen at the fake season's NOW,
   - ESPN feeds are answered from tests/fixtures/espn.mjs,
   - ESPN images get a tiny placeholder,
   - any other outside request is blocked and recorded, so a test fails if
     the app starts calling hosts it shouldn't (privacy promise),
   - an uncaught script error fails the test. */
import { test as base, expect } from '@playwright/test';
import { NOW, espnRespond } from '../fixtures/espn.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const ESPN_API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;
const ESPN_IMG = /^https:\/\/([a-z0-9.-]*espncdn\.com|espnmedia-cdn\.akamaized\.net)\//;

export const test = base.extend({
  /** Settings to put in localStorage before the page loads (or null). */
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
      if (ESPN_IMG.test(url)) return route.fulfill({ status: 200, body: PNG, contentType: 'image/png' });
      stray.push(url);
      return route.abort('blockedbyclient');
    });
    await use(stray);
  },

  page: async ({ page, savedSettings, strayRequests }, use) => {
    void strayRequests; // make sure routing is installed first
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.clock.install({ time: NOW });
    if (savedSettings) {
      await page.addInitScript((s) => {
        if (!sessionStorage.getItem('hp-test-seeded')) {
          localStorage.setItem('hp:settings:v1', JSON.stringify(s));
          sessionStorage.setItem('hp-test-seeded', '1');
        }
      }, savedSettings);
    }
    await use(page);
    expect(strayRequests, 'page contacted unexpected hosts').toEqual([]);
    expect(errors, 'uncaught errors in the page').toEqual([]);
  },
});

export { expect };

/** Handy locators for the dashboard. */
export const ui = (page) => ({
  widget: (id) => page.locator(`[data-w="${id}"]`),
  games: page.locator('[data-w="games"]'),
  /** A game row, by ESPN id (and league, NHL by default). */
  gameRow: (id, lg = 'nhl') => page.locator('.game').filter({ has: page.locator(`.game-main[data-id="${lg}:${id}"]`) }),
  gameIds: () => page.locator('[data-w="games"] .game-main').evaluateAll((els) => els.map((e) => e.dataset.id.split(':')[1])),
  tab: (name) => page.getByRole('tab', { name, exact: true }),
  drawer: page.locator('#drawer'),
  picker: page.locator('#picker'),
  toast: page.locator('.toast'),
  async openSettings() {
    await page.getByRole('button', { name: 'Customize HomePlate' }).click();
    await expect(page.locator('#drawer')).toHaveClass(/\bon\b/);
  },
});
