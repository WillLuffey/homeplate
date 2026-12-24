/* Real feeds (ESPN and the other data sources), checked through the app's own code: `npm run test:espn`.
   Needs the network; GitHub Actions runs it daily (.github/workflows/espn-feeds.yml). */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  test: {
    // On GitHub Actions the github-actions reporter also writes a summary (counts, slowest files, failures) to the run's page.
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
    environment: 'jsdom',
    include: ['tests/espn/**/*.test.mjs'],
    testTimeout: 60_000,
    hookTimeout: 120_000,
    retry: 1, // one more try if ESPN is briefly slow
  },
});
