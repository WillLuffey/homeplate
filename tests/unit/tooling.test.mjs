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

describe.skipIf(noBash)('the live smoke workflow picks what to test', () => {
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/live-smoke.yml'), 'utf8').replace(/\r\n/g, '\n');
  const script = /- name: Find the site to test\n[\s\S]*?run: \|\n([\s\S]*?)\n\n {6}- name:/.exec(workflow)?.[1].replace(/^ {10}/gm, '');
  const sha = 'a'.repeat(40);
  const preview = 'https://abc123-homeplate.contact-homeplate.workers.dev';
  const comment = Buffer.from(JSON.stringify({ rows: [{ commit_hash: sha, deployment_urls: [preview] }] })).toString('base64');
  // Stands in for GitHub: the commit is on pull request 7, which changes a page file and has Cloudflare's comment.
  const gh = `gh() { case "$*" in *commits/*/pulls*) echo 7;; *pulls/7/files*) echo site/index.html;; *issues/7/comments*) echo '[cloudflare-bot-data]: #${comment}';; *) return 1;; esac; }`;
  function run(env) {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-smoke-')), 'output');
    fs.writeFileSync(out, '');
    const res = spawnSync('bash', ['-c', `${gh}\n${script}`], { env: { PATH: process.env.PATH, GITHUB_OUTPUT: out, GITHUB_EVENT_NAME: 'workflow_dispatch', REPO: 'o/r', DEFAULT_BRANCH: 'main', HEAD_BRANCH: '', ...env } });
    const output = fs.readFileSync(out, 'utf8');
    fs.rmSync(path.dirname(out), { recursive: true, force: true });
    return { status: res.status, output, log: String(res.stdout) };
  }
  const hasJq = !noBash && spawnSync('bash', ['-c', 'command -v jq']).status === 0;

  it.skipIf(!hasJq)('a commit asked for by hand: its preview, not the default address, reported on that commit', () => {
    expect(run({ INPUT_SHA: sha, HEAD_SHA: sha, INPUT_URL: 'https://homeplate.page' })).toEqual({ status: 0, output: `sha=${sha}\nurl=${preview}\n`, log: expect.any(String) });
  });
  it('an address asked for by hand', () => {
    expect(run({ INPUT_URL: 'https://homeplate.page' })).toEqual({ status: 0, output: 'url=https://homeplate.page\n', log: expect.any(String) });
  });
  it('the daily run: the live site', () => {
    expect(run({ GITHUB_EVENT_NAME: 'schedule' })).toEqual({ status: 0, output: 'url=https://homeplate.page\n', log: expect.any(String) });
  });
  it('refuses something that is not a commit id', () => {
    expect(run({ INPUT_SHA: 'main', HEAD_SHA: 'main' })).toEqual({ status: 1, output: '', log: '::error::sha must be a full commit id\n' });
  });
});
