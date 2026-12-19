/* Visual regression for the dashboard widgets: `npm run test:visual`.
   Baselines in tests/component/__screenshots__/ are made on the CI runner (see the "Visual" workflow
   and docs/operations.md), so a run on another computer will differ. With no baselines a run writes them and reports failure; do not commit those. */
import { defineConfig, devices } from '@playwright/test';
import { TIMEZONE } from '../tests/fixtures/espn.mjs';

const PORT = 4173;

export default defineConfig({
  testDir: '../tests/component',
  outputDir: '../test-results',
  testMatch: /visual\.spec/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 3 : undefined, // 2-core runners; see config/playwright.config.mjs
  retries: 0, // a picture that differs is a finding, not a flake
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report-visual' }], ['../tests/reporters/ci-summary.mjs']] : 'list',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.002 } },
  use: { ...devices['Desktop Chrome'], deviceScaleFactor: 1, baseURL: `http://localhost:${PORT}`, locale: 'en-US', timezoneId: TIMEZONE, screenshot: 'only-on-failure' },
  webServer: { command: 'node tools/serve.mjs',
    cwd: '..', url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI, env: { PORT: String(PORT) } },
});
