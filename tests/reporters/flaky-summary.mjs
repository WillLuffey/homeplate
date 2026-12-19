// Playwright reporter: lists every test that failed and then passed on a retry,
// so a retry can never hide a flaky test. Writes a table to the job summary and
// a warning annotation per test. Real failures stay red; this only reports.
import fs from 'node:fs';

export default class FlakySummary {
  flaky = [];

  onTestEnd(test, result) {
    if (result.status === 'passed' && result.retry > 0) {
      this.flaky.push({
        title: test.titlePath().slice(2).join(' › '),
        project: test.parent.project()?.name ?? '',
        retries: result.retry,
      });
    }
  }

  onEnd() {
    if (!this.flaky.length) return;
    for (const t of this.flaky) {
      console.log(`::warning title=Flaky test::[${t.project}] ${t.title} passed only on retry ${t.retries}`);
    }
    const summary = process.env.GITHUB_STEP_SUMMARY;
    if (summary) {
      const rows = this.flaky.map((t) => `| ${t.project} | ${t.title.replace(/\|/g, '\\|')} | ${t.retries} |`);
      fs.appendFileSync(
        summary,
        ['', '### Flaky tests (passed only on retry)', '', '| Project | Test | Retry |', '| --- | --- | --- |', ...rows, ''].join('\n'),
      );
    }
  }
}
