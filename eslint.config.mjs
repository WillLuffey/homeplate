import js from '@eslint/js';
import globals from 'globals';

// Bug-catching rules only. Formatting is left to Prettier (see "prettier" in package.json).
export default [
  {
    ignores: [
      'node_modules/',
      '.stryker-tmp/',
      'reports/',
      '_site/',
      'site/vendor/',
      'playwright-report*/',
      'test-results/',
      'coverage/',
      'site/js/data/teams.js',
    ],
  },
  js.configs.recommended,
  {
    // Browser scripts: no modules, everything hangs off the HP global.
    files: ['site/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser, Sortable: 'readonly', HP: 'writable' },
    },
    rules: { 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }] },
  },
  {
    // The service worker runs in its own global scope.
    files: ['site/sw.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: { ...globals.serviceworker } },
    rules: { 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }] },
  },
  {
    // Node tooling and tests (ES modules).
    files: ['tools/**/*.mjs', 'tests/**/*.mjs', 'config/**/*.mjs', '*.mjs'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }] },
  },
];
