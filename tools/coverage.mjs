/* The test coverage gates.

     npm run test:coverage            run the unit and browser tests with coverage on, then check the gates
     node tools/coverage.mjs [--base <ref>]   check what is already in coverage/raw/

   Two gates, both set in config/coverage.json, on lines of site/js (see tests/coverage/lines.mjs). A line counts
   as covered when all of its code ran in at least one test.
     overall  the share of all lines that are covered
     changed  the share of the lines added or edited since --base that are covered
   CI runs this after the test shards, with --base set to the branch the pull request goes into. */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAW, ROOT, hashOf, measuredFiles, tokensOf } from '../tests/coverage/lines.mjs';

/** file → { line: covered } for every line with code, from any number of saved results. */
export function lineCoverage(results, files = measuredFiles()) {
  return new Map(files.map((file) => {
    const { tokens } = tokensOf(file);
    const ran = new Uint8Array(tokens.length);
    for (const result of results) {
      if (!result[file]) continue;
      const [hash, flags] = result[file].split(':');
      if (hash !== hashOf(file)) throw new Error(`coverage/raw is from another version of ${file}; delete coverage/ and run again`);
      for (let i = 0; i < flags.length; i++) if (flags[i] === '1') ran[i] = 1;
    }
    const lines = new Map();
    tokens.forEach((t, i) => {
      for (let n = t.line; n <= t.end; n++) lines.set(n, (lines.get(n) ?? true) && !!ran[i]);
    });
    return [file, lines];
  }));
}

/** file → numbers of the added or edited lines, from `git diff --unified=0`. */
export function changedLines(diff) {
  const changed = new Map();
  let file = null;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) file = line.startsWith('+++ b/site/') ? line.slice('+++ b/site/'.length) : null;
    const hunk = file && /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!hunk) continue;
    const list = changed.get(file) ?? [];
    for (let i = 0; i < Number(hunk[2] ?? 1); i++) list.push(Number(hunk[1]) + i);
    changed.set(file, list);
  }
  return changed;
}

const percent = (covered, total) => (total ? (100 * covered) / total : 100);
/** Rounded down, so 89.96% never reads as the 90.0% it did not reach. */
const show = (n) => `${(Math.floor(n * 10) / 10).toFixed(1)}%`;

/** The numbers for both gates. `changed` is null when there is nothing to compare with. */
export function summarize(coverage, changed) {
  const files = [...coverage].map(([file, lines]) => {
    const covered = [...lines.values()].filter(Boolean).length;
    return { file, covered, total: lines.size, percent: percent(covered, lines.size) };
  });
  const sum = (key) => files.reduce((n, f) => n + f[key], 0);
  const overall = { covered: sum('covered'), total: sum('total') };
  overall.percent = percent(overall.covered, overall.total);
  if (!changed) return { files, overall, changed: null };
  const missed = [];
  let covered = 0;
  let total = 0;
  for (const [file, numbers] of changed) {
    const lines = coverage.get(file);
    if (!lines) continue; // not a measured file
    const code = numbers.filter((n) => lines.has(n)); // comments and blank lines don't count
    const not = code.filter((n) => !lines.get(n));
    total += code.length;
    covered += code.length - not.length;
    if (not.length) missed.push({ file, lines: not });
  }
  return { files, overall, changed: { covered, total, percent: percent(covered, total), missed } };
}

/** 12, 13, 14, 20 → "12-14, 20". */
export function ranges(numbers) {
  const out = [];
  for (const n of numbers) {
    const last = out[out.length - 1];
    if (last && n === last[1] + 1) last[1] = n;
    else out.push([n, n]);
  }
  return out.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', ');
}

export function report(summary, limits) {
  const { files, overall, changed } = summary;
  const failures = [];
  const text = ['## Test coverage', ''];
  text.push(`- All app code: **${show(overall.percent)}** (${overall.covered} of ${overall.total} lines, at least ${limits.overall}% needed)`);
  if (overall.percent < limits.overall) failures.push(`coverage of all app code is ${show(overall.percent)}, below ${limits.overall}%`);
  if (changed) {
    text.push(`- Changed code: **${show(changed.percent)}** (${changed.covered} of ${changed.total} lines, at least ${limits.changed}% needed)`);
    if (changed.percent < limits.changed) failures.push(`coverage of changed lines is ${show(changed.percent)}, below ${limits.changed}%`);
    if (changed.missed.length) text.push('', 'Changed lines no test ran:', '', ...changed.missed.map((m) => `- \`site/${m.file}\`: ${ranges(m.lines)}`));
  }
  text.push('', '| File | Covered | Lines |', '| --- | ---: | ---: |');
  for (const f of files) text.push(`| \`site/${f.file}\` | ${show(f.percent)} | ${f.covered} of ${f.total} |`);
  return { text: text.join('\n') + '\n', failures };
}

function runTests() {
  fs.rmSync(path.join(ROOT, 'coverage'), { recursive: true, force: true });
  const env = { ...process.env, COVERAGE: '1' };
  const bin = (...p) => path.join(ROOT, 'node_modules', ...p);
  for (const args of [
    [bin('vitest', 'vitest.mjs'), 'run', '-c', 'config/vitest.config.mjs'],
    [bin('@playwright', 'test', 'cli.js'), 'test', '-c', 'config/playwright.config.mjs'],
  ]) {
    const run = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit', env });
    if (run.status !== 0) process.exit(run.status ?? 1);
  }
}

function main(args) {
  if (args.includes('--run')) runTests();
  const at = args.indexOf('--base');
  // Against the point the branch left the base, including edits not committed yet.
  let base = at >= 0 ? args[at + 1] : null;
  // An empty ref must not quietly turn the changed-lines gate off.
  if (at >= 0 && !base) throw new Error('--base needs a branch or commit to compare with');
  if (at < 0 && args.includes('--run')) base = 'origin/main';
  let changed = null;
  if (base) {
    const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const from = git('merge-base', base, 'HEAD').trim();
    // The prefixes are spelled out because a developer's git settings can change them.
    changed = changedLines(git('diff', '--unified=0', '--no-color', '--no-ext-diff', '--src-prefix=a/', '--dst-prefix=b/', from, '--', 'site/js'));
    // New files not added to git yet are changes too, every line of them.
    for (const added of git('ls-files', '--others', '--exclude-standard', '--', 'site/js').split('\n').filter(Boolean)) {
      const file = added.slice('site/'.length);
      if (measuredFiles().includes(file)) changed.set(file, [...new Set(tokensOf(file).tokens.flatMap((t) => Array.from({ length: t.end - t.line + 1 }, (_, i) => t.line + i)))]);
    }
  }
  const names = fs.existsSync(RAW) ? fs.readdirSync(RAW).filter((f) => f.endsWith('.json')) : [];
  // Both runners have to be there, or the numbers would be wrong without saying so.
  for (const kind of ['unit', 'e2e']) if (!names.some((f) => f.startsWith(`${kind}-`))) throw new Error(`No ${kind} coverage in coverage/raw. Run: npm run test:coverage`);
  const results = names.map((f) => JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')));
  const limits = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'coverage.json'), 'utf8'));
  const { text, failures } = report(summarize(lineCoverage(results), changed), limits);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  for (const f of failures) console.log(`::error::Test coverage gate: ${f}`);
  process.exit(failures.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
