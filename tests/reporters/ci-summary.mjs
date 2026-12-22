// Playwright reporter for CI: writes a readable summary into the run's job summary (the page that opens
// when you click a run in the Actions tab) and a warning annotation for every test that passed only on a
// retry, so a retry can never hide a flaky test. Real failures stay red; this only reports.
// Without GITHUB_STEP_SUMMARY (a run on your computer) it prints nothing but the annotations' text.
import fs from 'node:fs';

const MAX_FAILURES = 15; // the full list is in the HTML report
const SLOWEST = 10;
const COLORS = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g'); // color codes in error text
const strip = (s) => String(s ?? '').replace(COLORS, '');
const cell = (s) => strip(s).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;

export default class CiSummary {
  tests = []; // { title, project, status, ms, retry, error }

  constructor(options = {}) {
    this.heading = options.heading || process.env.SUMMARY_HEADING || 'Browser tests';
  }

  onTestEnd(test, result) {
    // Only the last attempt of a test counts; earlier attempts are what made it flaky.
    this.tests = this.tests.filter((t) => t.id !== test.id);
    this.tests.push({
      id: test.id,
      title: test.titlePath().slice(2).join(' › '),
      project: test.parent.project()?.name ?? '',
      // outcome() knows about expected failures (test.fail) and retries; a plain status does not.
      status: { expected: result.status === 'skipped' ? 'skipped' : 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' }[test.outcome()],
      ms: result.duration,
      retry: result.retry,
      error: strip(result.error?.message).split('\n').find((l) => l.trim()) ?? '',
    });
  }

  onEnd(result) {
    const by = (s) => this.tests.filter((t) => t.status === s);
    const passed = by('passed'), flaky = by('flaky'), skipped = by('skipped');
    const failed = this.tests.filter((t) => ['failed', 'timedOut', 'interrupted'].includes(t.status));
    for (const t of flaky) console.log(`::warning title=Flaky test::[${t.project}] ${t.title} passed only on retry ${t.retry}`);

    const file = process.env.GITHUB_STEP_SUMMARY;
    if (!file) return;
    const out = [`## ${this.heading}`, ''];
    out.push(`${failed.length ? '❌ **Failed**' : '✅ **Passed**'} in ${secs(result.duration)}: ` +
      `${passed.length + flaky.length} passed, ${failed.length} failed, ${flaky.length} flaky, ${skipped.length} skipped (${this.tests.length} tests).`, '');
    if (failed.length) {
      out.push('### Failures', '', '| Project | Test | Why |', '| --- | --- | --- |');
      for (const t of failed.slice(0, MAX_FAILURES)) out.push(`| ${cell(t.project)} | ${cell(t.title)} | ${cell(t.error).slice(0, 200)} |`);
      if (failed.length > MAX_FAILURES) out.push('', `…and ${failed.length - MAX_FAILURES} more; see the HTML report.`);
      out.push('');
    }
    if (flaky.length) {
      out.push('### Flaky tests (passed only on retry)', '', '| Project | Test | Retry |', '| --- | --- | --- |');
      for (const t of flaky) out.push(`| ${cell(t.project)} | ${cell(t.title)} | ${t.retry} |`);
      out.push('');
    }
    const slow = [...this.tests].filter((t) => t.status !== 'skipped').sort((a, b) => b.ms - a.ms).slice(0, SLOWEST);
    if (slow.length) {
      out.push(`<details><summary>Slowest ${slow.length} tests</summary>`, '', '| Time | Project | Test |', '| --- | --- | --- |');
      for (const t of slow) out.push(`| ${secs(t.ms)} | ${cell(t.project)} | ${cell(t.title)} |`);
      out.push('', '</details>', '');
    }
    out.push('The full report (every test, with screenshots and traces for failures) is under **Artifacts** at the bottom of this page.', '');
    fs.appendFileSync(file, out.join('\n'));
  }
}
