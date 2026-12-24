/* Checks on the tooling around the app: generated files that must match their source, and the address check in
   the live smoke workflow, which decides what that workflow (and its write token's run) is pointed at. */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('generated font stylesheets', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-fonts-'));
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it('match what tools/build-fonts.mjs makes from tools/fonts/', () => {
    execFileSync(process.execPath, ['tools/build-fonts.mjs', out], { cwd: ROOT });
    const committed = path.join(ROOT, 'site/css/fonts');
    expect(fs.readdirSync(committed).sort()).toEqual(fs.readdirSync(out).sort());
    for (const f of fs.readdirSync(out)) {
      // A plain comparison: a difference would otherwise print the whole inlined font.
      expect(fs.readFileSync(path.join(committed, f)).equals(fs.readFileSync(path.join(out, f))), `${f} is out of date: run node tools/build-fonts.mjs`).toBe(true);
    }
  });
});

// The workflow runs on Linux; a computer without bash can't run its check.
const noBash = spawnSync('bash', ['-c', 'true']).status !== 0;
describe.skipIf(noBash)('the live smoke workflow only tests our own hosts', () => {
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/live-smoke.yml'), 'utf8').replace(/\r\n/g, '\n'); // a Windows checkout may have CRLF
  // The check as the workflow runs it, from its comment to the line that hands the address on.
  const script = /# Only ever test our own hosts\.\n([\s\S]*?)\n\s*echo "url=/.exec(workflow)?.[1];
  const accepts = (url) => spawnSync('bash', ['-c', `set -euo pipefail\n${script}`], { env: { ...process.env, url } }).status === 0;

  it('is still where this test looks for it', () => expect(script).toContain('exit 1'));

  it.each([
    'https://homeplate.page', 'https://homeplate.page/', 'https://25271795-homeplate.contact-homeplate.workers.dev',
  ])('accepts %s', (url) => expect(accepts(url)).toBe(true));

  it.each([
    'http://homeplate.page', 'https://homeplate.page.evil.example', 'https://evil.example/https://homeplate.page', 'https://homeplate.page@evil.example',
    'https://homeplatexpage', 'https://evil-homeplate.contact-homeplate.workers.dev.evil.example', 'https://a.b-homeplate.contact-homeplate.workers.dev',
    'https://x-homeplate.someone-else.workers.dev', 'https://homeplate.page/path', 'https://homeplate.page\nhttps://evil.example', 'https://evil.example\r\nhttps://homeplate.page', '',
  ])('refuses %j', (url) => expect(accepts(url)).toBe(false));
});
