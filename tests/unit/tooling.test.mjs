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
  function run(env, github = gh) {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-smoke-')), 'output');
    fs.writeFileSync(out, '');
    const res = spawnSync('bash', ['-c', `${github}\n${script}`], { env: { PATH: process.env.PATH, GITHUB_OUTPUT: out, GITHUB_EVENT_NAME: 'workflow_dispatch', REPO: 'o/r', RUN_URL: 'https://x.test/run', DEFAULT_BRANCH: 'main', HEAD_BRANCH: '', ...env } });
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
  // A pull request's preview, as a finished build check leads to it. `files` stands in for the file list request.
  const onPullRequest = (files) => run({ GITHUB_EVENT_NAME: 'check_run', HEAD_SHA: sha, HEAD_BRANCH: 'topic' }, gh.replace('echo site/index.html', files).replace('*) return 1', '*statuses*) echo posted >&2;; *) return 1'));
  it.skipIf(!hasJq)('fails, rather than calling it documentation only, when the file list cannot be read', () => {
    const res = onPullRequest('return 1');
    expect(res.status).not.toBe(0);
    expect(res.log).not.toContain('Documentation-only');
  });
  it('skips a pull request of documentation only', () => {
    expect(onPullRequest('echo docs/a.md').log).toContain('Documentation-only');
  });
  it('asks for the old name of a renamed file too', () => {
    expect(script).toContain('.previous_filename // empty');
  });
  it('refuses something that is not a commit id', () => {
    expect(run({ INPUT_SHA: 'main', HEAD_SHA: 'main' })).toEqual({ status: 1, output: '', log: '::error::sha must be a full commit id\n' });
  });
});

// A required check that never reports leaves a pull request waiting for ever, so these must start on every one.
describe('the workflows that end in a check to require', () => {
  const read = (name) => fs.readFileSync(path.join(ROOT, '.github/workflows', name), 'utf8').replace(/\r\n/g, '\n');

  it.each(['visual', 'cross-browser', 'lighthouse'])('%s starts on every pull request and always reports', (name) => {
    const text = read(`${name}.yml`);
    const trigger = text.match(/\n {2}pull_request:\n((?: {4}.*\n)*)/)[1];
    expect(trigger).not.toMatch(/paths/);
    const gate = text.split(`\n  ${name}:\n`)[1];
    expect(gate).toMatch(/^ {4}needs: \[changes, /);
    expect(gate).toContain('\n    if: always()\n');
    expect(gate).not.toContain('\n    name:'); // the check is named after the job
  });

  it('cross-browser runs every browser project, each in one job', () => {
    const config = fs.readFileSync(path.join(ROOT, 'config/playwright.config.mjs'), 'utf8').replace(/\r\n/g, '\n');
    const block = config.split('process.env.CROSS_BROWSER\n      ? [')[1].split(']\n      : []')[0];
    const projects = [...block.matchAll(/name: '([a-z-]+)'/g)].map((m) => m[1]);
    const run = [...read('cross-browser.yml').matchAll(/- \{ name: [a-z-]+, project: ([a-z-]+),/g)].map((m) => m[1]);
    expect(projects).toContain('webkit-component');
    expect(run.sort()).toEqual(projects.sort());
  });

  it('a commit of new baselines asks for each of them, since its push starts nothing', () => {
    const commit = read('visual.yml');
    for (const workflow of ['test.yml', 'codeql.yml', 'secret-scan.yml', 'cross-browser.yml', 'lighthouse.yml']) {
      expect(commit).toMatch(new RegExp(`for workflow in [^\n]*${workflow.replace('.', '\\.')}`));
      expect(read(workflow)).toContain('workflow_dispatch:');
    }
    expect(commit).toContain('gh workflow run visual.yml --ref "$BRANCH" -f compare=true');
    // The old commit's runs that are cancelled are exactly the ones asked for again.
    const again = commit.match(/for workflow in ([^;]+); do/)[1].split(' ');
    const cancelled = commit.match(/test\("\/\(([a-z|-]+)\)\[\.\]yml"\)/)[1].split('|').map((n) => `${n}.yml`);
    expect(cancelled.sort()).toEqual(again.sort());
  });

  // The action's own script, run as written against a two-commit repository.
  describe.skipIf(noBash)('deciding whether there is anything to check', () => {
    const action = fs.readFileSync(path.join(ROOT, '.github/actions/changes/action.yml'), 'utf8').replace(/\r\n/g, '\n');
    const script = action.split('      run: |\n')[1].replace(/^ {8}/gm, '');
    const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-changes-'));
    afterAll(() => fs.rmSync(repo, { recursive: true, force: true }));
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: repo, encoding: 'utf8' }).trim();
    const commit = (file) => { fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true }); fs.appendFileSync(path.join(repo, file), 'x\n'); git('add', '-A'); git('commit', '-qm', file); return git('rev-parse', 'HEAD'); };
    git('init', '-q');
    git('remote', 'add', 'origin', repo);

    const ask = (file, matters = '') => {
      const base = commit('start');
      commit(file);
      const out = path.join(repo, '.git', 'out');
      fs.writeFileSync(out, '');
      execFileSync('bash', ['-c', script], { cwd: repo, env: { ...process.env, BASE_SHA: base, MATTERS: matters, GITHUB_OUTPUT: out } });
      return fs.readFileSync(out, 'utf8').trim();
    };

    it('skips documentation, unless told which files matter', () => {
      expect(ask('docs/a.md')).toBe('run=false');
      expect(ask('site/js/app.js')).toBe('run=true');
      expect(ask('tools/x.mjs', '^site/')).toBe('run=false');
      expect(ask('site/a.css', '^site/')).toBe('run=true');
    });
  });
});
