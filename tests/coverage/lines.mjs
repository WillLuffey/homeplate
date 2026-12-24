/* Coverage bookkeeping shared by the Vitest setup, the Playwright fixtures and tools/coverage.mjs.

   Both test runners ask V8 which parts of the app's scripts ran. That answer is kept per token (a word, number or
   punctuation mark, so comments and blank lines never count), in one string of 0s and 1s per file, and written to
   coverage/raw/. Merging is then just "ran in any test". */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenize } from 'espree';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const RAW = path.join(ROOT, 'coverage', 'raw');

/** The scripts that are measured, as paths under site/: everything in site/js but the generated team data.
    (sw.js is left out: neither runner can see inside a service worker.) */
export const measuredFiles = () => fs.readdirSync(path.join(ROOT, 'site', 'js'), { recursive: true })
  .map((f) => `js/${String(f).replaceAll('\\', '/')}`)
  .filter((f) => f.endsWith('.js') && f !== 'js/data/teams.js')
  .sort();

const cache = new Map();
/** The tokens of a measured file, each with its start offset and the lines it is on (a template can span several). */
export function tokensOf(file) {
  if (!cache.has(file)) {
    const source = fs.readFileSync(path.join(ROOT, 'site', file), 'utf8');
    const tokens = tokenize(source, { ecmaVersion: 'latest', range: true, loc: true })
      .map((t) => ({ start: t.range[0], line: t.loc.start.line, end: t.loc.end.line }));
    const hash = crypto.createHash('sha256').update(source).digest('hex').slice(0, 16);
    cache.set(file, { source, tokens, hash });
  }
  return cache.get(file);
}

/** Saved with a file's flags, so flags from an older version of it are never applied to the new one. */
export const hashOf = (file) => tokensOf(file).hash;

/** One flag per token from V8's function list for a script: ranges nest, and the innermost one says whether it ran. */
export function ranTokens(tokens, length, functions) {
  const ran = new Uint8Array(length);
  const ranges = functions.flatMap((f) => f.ranges).sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  for (const r of ranges) ran.fill(r.count > 0 ? 1 : 0, r.startOffset, r.endOffset);
  return tokens.map((t) => ran[t.start]);
}

/** Collects V8 results in memory and saves them to one file in coverage/raw/ for this process. */
export function collector(kind) {
  const hits = new Map();
  const out = path.join(RAW, `${kind}-${process.pid}-${Math.random().toString(36).slice(2, 8)}.json`);
  return {
    add(file, functions) {
      const { source, tokens } = tokensOf(file);
      const ran = ranTokens(tokens, source.length, functions);
      const seen = hits.get(file);
      if (seen) ran.forEach((v, i) => { if (v) seen[i] = 1; });
      else hits.set(file, ran);
    },
    save() {
      if (!hits.size) return;
      fs.mkdirSync(RAW, { recursive: true });
      fs.writeFileSync(out, JSON.stringify(Object.fromEntries([...hits].map(([f, ran]) => [f, `${hashOf(f)}:${ran.join('')}`]))));
    },
  };
}
