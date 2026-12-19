/* Live smoke test against a deployed site: `SMOKE_URL=<url> npm run test:live`.
   No mocks and no local server; see tests/live/smoke.spec.mjs. */
import { defineConfig, devices } from '@playwright/test';

const url = process.env.SMOKE_URL;
if (!url || !/^https?:\/\//.test(url)) throw new Error('Set SMOKE_URL to the site to test, e.g. SMOKE_URL=https://homeplate.page');

export default defineConfig({
  testDir: '../tests/live',
  outputDir: '../test-results',
  forbidOnly: !!process.env.CI,
  retries: 2, // a fresh deploy can be briefly unavailable
  timeout: 90_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report-live' }], ['../tests/reporters/ci-summary.mjs']] : 'list',
  use: {
    baseURL: url,
    locale: 'en-US',
    timezoneId: 'America/New_York', // the fake ESPN feed's time zone
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /loads and shows/ },
  ],
});
