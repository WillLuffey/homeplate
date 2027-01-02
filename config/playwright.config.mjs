import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';
import { TIMEZONE } from '../tests/fixtures/espn.mjs';

const PORT = 4173;
const CORE = /(smoke|games|settings|favorites)\.spec/;
// Theme readability tests check colors, which don't differ between engines, so only Chromium runs them.
const NOT_THEMES = /@theme/;

// Some cloud development machines ship their own headless Chromium, which may not be the build this Playwright
// version downloads. Use it there (it cannot show a window, so no --headed); CI and the cross-browser run keep
// Playwright's own browsers.
const SHELL = '/opt/pw-browsers/chromium_headless_shell';
const installed = !process.env.CI && !process.env.CROSS_BROWSER && existsSync(SHELL) ? SHELL : undefined;

export default defineConfig({
  testDir: '../tests/e2e',
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // CI runners for a public repository have 4 cores and Playwright would use 2 workers; the tests mostly wait on the browser, so 4 is faster.
  // Firefox and WebKit use more CPU per test than Chromium, so they get 3.
  workers: process.env.CI ? (process.env.CROSS_BROWSER ? 3 : 4) : process.env.CROSS_BROWSER ? undefined : '100%', // Chromium locally: one per core
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report' }], ['../tests/reporters/ci-summary.mjs']]
    : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-US',
    timezoneId: TIMEZONE,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    ...(installed && { launchOptions: { executablePath: installed } }),
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // A quick phone-sized pass over the main journey.
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /smoke\.spec/, grep: /first visit/ },
    // Each widget in each state (ready, loading, empty, error, long text), by itself. See tests/component/harness.mjs.
    { name: 'component', testDir: '../tests/component', testMatch: /widgets\.spec/, use: { ...devices['Desktop Chrome'] } },
    // Saved settings from older versions, booted in a real page. The unit side is in tests/migration/migration.test.mjs.
    { name: 'migration', testDir: '../tests/migration', testMatch: /\.spec/, use: { ...devices['Desktop Chrome'] } },
    // Firefox and Safari's engine, plus an iPhone, on the core journeys (WebKit also on every widget state)
    // (the "Cross-browser" workflow sets CROSS_BROWSER; npm run test:e2e does not).
    ...(process.env.CROSS_BROWSER
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: CORE, grepInvert: NOT_THEMES },
          { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: CORE, grepInvert: NOT_THEMES },
          { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: CORE, grepInvert: NOT_THEMES },
          { name: 'android', use: { ...devices['Pixel 7'] }, testMatch: CORE },
          { name: 'webkit-component', testDir: '../tests/component', testMatch: /widgets\.spec/, use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],
  webServer: {
    command: 'node tools/serve.mjs',
    cwd: '..',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI && !process.env.SITE_DIR, // test:site must serve the build, not a server already running
    env: { PORT: String(PORT) },
  },
});
