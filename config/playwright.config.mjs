import { defineConfig, devices } from '@playwright/test';
import { TIMEZONE } from '../tests/fixtures/espn.mjs';

const PORT = 4173;
const CORE = /(smoke|games|settings|favorites)\.spec/;

export default defineConfig({
  testDir: '../tests/e2e',
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // CI runners have 2 cores and Playwright would use 1 worker; the tests mostly wait on the browser, so 3 keeps both busy (measured: 161 s with 1, 111 s with 2, 98 s with 3 on 2 cores).
  // Firefox and WebKit use more CPU per test than Chromium, and 3 workers made them slower than 2 in CI.
  workers: process.env.CI ? (process.env.CROSS_BROWSER ? 2 : 3) : undefined,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report' }], ['../tests/reporters/flaky-summary.mjs']]
    : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-US',
    timezoneId: TIMEZONE,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // A quick phone-sized pass over the main journey.
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /smoke\.spec/, grep: /first visit/ },
    // Each widget in each state (ready, loading, empty, error, long text), by itself. See tests/component/harness.mjs.
    { name: 'component', testDir: '../tests/component', testMatch: /widgets\.spec/, use: { ...devices['Desktop Chrome'] } },
    // Saved settings from older versions, booted in a real page. The unit side is in tests/migration/migration.test.mjs.
    { name: 'migration', testDir: '../tests/migration', testMatch: /\.spec/, use: { ...devices['Desktop Chrome'] } },
    // Firefox and Safari's engine, plus an iPhone, on the core journeys only
    // (the "Cross-browser" workflow sets CROSS_BROWSER; npm run test:e2e does not).
    ...(process.env.CROSS_BROWSER
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: CORE },
          { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: CORE },
          { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: CORE },
          { name: 'android', use: { ...devices['Pixel 7'] }, testMatch: CORE },
        ]
      : []),
  ],
  webServer: {
    command: 'node tools/serve.mjs',
    cwd: '..',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
});
