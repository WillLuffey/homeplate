import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Same time zone as the fake ESPN data and the end-to-end tests.
process.env.TZ = 'America/New_York';

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  test: {
    // On GitHub Actions the github-actions reporter also writes a summary (counts, slowest files, failures) to the run's page.
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.mjs', 'tests/migration/**/*.test.mjs', 'tests/contract/**/*.test.mjs'],
    // With COVERAGE set, also record what of the app's scripts ran (see tools/coverage.mjs).
    setupFiles: process.env.COVERAGE ? ['tests/coverage/unit-setup.mjs'] : [],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
