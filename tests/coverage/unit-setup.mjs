/* Vitest setup, loaded only when COVERAGE is set: records which parts of the app's scripts the unit, contract and
   migration tests ran. tests/unit/load.mjs names each script it evaluates (`//# sourceURL=js/core.js`), which is
   how they are recognised here. */
import { Session } from 'node:inspector/promises';
import { afterAll } from 'vitest';
import { collector, measuredFiles } from './lines.mjs';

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
