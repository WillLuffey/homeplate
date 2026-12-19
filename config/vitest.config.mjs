import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Same time zone as the fake ESPN data and the end-to-end tests.
process.env.TZ = 'America/New_York';

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.mjs', 'tests/migration/**/*.test.mjs', 'tests/contract/**/*.test.mjs'],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
