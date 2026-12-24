/* Vitest setup, loaded only when COVERAGE is set: records which parts of the app's scripts the unit, contract and
   migration tests ran. tests/unit/load.mjs names each script it evaluates (`//# sourceURL=js/core.js`), which is
   how they are recognised here. Only test files that import load.mjs are measured: V8 runs much slower while it
   counts, and the ones that run no app code (the site build, the SEO tags) would get close to the time limit. */
import fs from 'node:fs';
import { Session } from 'node:inspector/promises';
import { afterAll, expect } from 'vitest';
import { collector, measuredFiles } from './lines.mjs';

if (fs.readFileSync(expect.getState().testPath, 'utf8').includes('load.mjs')) {
  const session = new Session();
  session.connect();
  await session.post('Profiler.enable');
  await session.post('Profiler.startPreciseCoverage', { callCount: true, detailed: true });

  afterAll(async () => {
    const { result } = await session.post('Profiler.takePreciseCoverage');
    session.disconnect();
    const measured = new Set(measuredFiles());
    const data = collector('unit');
    for (const script of result) if (measured.has(script.url)) data.add(script.url, script.functions);
    data.save();
  });
}
