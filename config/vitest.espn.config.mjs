/* Real ESPN feeds, checked through the app's league code: `npm run test:espn`.
   Needs the network; GitHub Actions runs it daily (.github/workflows/espn-feeds.yml). */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  test: {
    environment: 'jsdom',
    include: ['tests/espn/**/*.test.mjs'],
    testTimeout: 60_000,
    hookTimeout: 120_000,
    retry: 1, // one more try if ESPN is briefly slow
  },
});
