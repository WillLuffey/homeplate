/* Live smoke test against a deployed site: `SMOKE_URL=<url> npm run test:live`.
   No mocks and no local server; see tests/live/smoke.spec.mjs. */
import { defineConfig, devices } from '@playwright/test';

const url = process.env.SMOKE_URL;
if (!url || !/^https?:\/\//.test(url)) throw new Error('Set SMOKE_URL to the site to test, e.g. SMOKE_URL=https://homeplate.page');

export default defineConfig({
  testDir: 'tests/live',
  forbidOnly: !!process.env.CI,
  retries: 2, // live data and a fresh deploy can be briefly unavailable
  timeout: 90_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-live' }]] : 'list',
  use: {
    baseURL: url,
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /loads and shows live/ },
  ],
});
