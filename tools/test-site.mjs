/* `npm run test:site`: builds the published copy in _site/ and runs the
   first-visit journey against it, so what's tested is what's published. */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from './build-site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = buildSite(path.join(ROOT, '_site'));
const cli = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
const run = spawnSync(process.execPath, [cli, 'test', '-c', 'config/playwright.config.mjs', '--project=chromium', '-g', 'first visit|service worker', ...process.argv.slice(2)], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, SITE_DIR: site },
});
process.exit(run.status ?? 1);
