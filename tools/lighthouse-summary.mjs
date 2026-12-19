/* Writes the Lighthouse results as a table into the run's job summary (GITHUB_STEP_SUMMARY), or to the
   screen when run by hand: `node tools/lighthouse-summary.mjs [.lighthouseci]`.
   Reads the reports Lighthouse CI saved (lhr-*.json) and shows the median run of each number,
   next to the limits in config/lighthouserc.json. Never fails the build: the assertions do that. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2] || '.lighthouseci';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const budget = JSON.parse(fs.readFileSync(path.join(root, 'config/lighthouserc.json'), 'utf8')).ci.assert.assertions;

const runs = fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => /^lhr-.*\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
  : [];
/** ✅ within the limit; otherwise ❌ for a limit that fails the build and ⚠️ for one that only warns. */
const mark = (rule, ok) => (ok ? '✅' : rule?.[0] === 'warn' ? '⚠️' : '❌');
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

const out = ['## Lighthouse', ''];
if (!runs.length) out.push('No Lighthouse reports were saved; see the job log.', '');
else {
  const rows = [];
  for (const cat of ['performance', 'accessibility', 'best-practices', 'seo']) {
    const v = median(runs.map((r) => (r.categories[cat]?.score ?? 0) * 100));
    const min = budget[`categories:${cat}`]?.[1]?.minScore;
    rows.push([cat, Math.round(v), min != null ? `≥ ${Math.round(min * 100)}` : '', mark(budget[`categories:${cat}`], min == null || v >= min * 100)]);
  }
  const metrics = [['first-contentful-paint', 'First contentful paint', 'ms'], ['largest-contentful-paint', 'Largest contentful paint', 'ms'],
    ['total-blocking-time', 'Total blocking time', 'ms'], ['cumulative-layout-shift', 'Layout shift', ''], ['total-byte-weight', 'Page weight', 'KB']];
  for (const [id, name, unit] of metrics) {
    const raw = median(runs.map((r) => r.audits[id]?.numericValue ?? 0));
    const max = budget[id]?.[1]?.maxNumericValue;
    const show = (n) => (unit === 'KB' ? `${Math.round(n / 1024)} KB` : unit === 'ms' ? `${Math.round(n)} ms` : n.toFixed(3));
    rows.push([name, show(raw), max != null ? `≤ ${show(max)}` : '', mark(budget[id], max == null || raw <= max)]);
  }
  out.push(`Median of ${runs.length} runs (Lighthouse CI itself passes a limit if any run is within it; ⚠️ only warns).`, '', '| | Result | Limit | |', '| --- | --- | --- | --- |', ...rows.map((r) => `| ${r.join(' | ')} |`), '',
    'The full reports (open the `.html` files) are under **Artifacts** at the bottom of this page.', '');
}
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join('\n'));
else console.log(out.join('\n'));
