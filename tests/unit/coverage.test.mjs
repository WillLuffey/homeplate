import { describe, expect, it } from 'vitest';
import { changedLines, lineCoverage, ranges, report, summarize } from '../../tools/coverage.mjs';
import { hashOf, ranTokens, tokensOf } from '../coverage/lines.mjs';

const FILE = 'js/icons.js';
const flags = (ran) => ({ [FILE]: `${hashOf(FILE)}:${tokensOf(FILE).tokens.map(ran).join('')}` });

describe('coverage gates', () => {
  it('lets the innermost V8 range decide whether a token ran', () => {
    const tokens = [{ start: 0 }, { start: 3 }, { start: 6 }];
    const functions = [{ ranges: [{ startOffset: 0, endOffset: 9, count: 1 }, { startOffset: 3, endOffset: 6, count: 0 }] }];
    expect(ranTokens(tokens, 9, functions)).toEqual([1, 0, 1]);
  });

  it('counts a line once all of its code ran, in one test or several', () => {
    const { tokens } = tokensOf(FILE);
    const first = tokens[0].line;
    const half = (odd) => flags((t, i) => (i % 2 === odd && t.line === first ? '1' : '0'));
    expect(lineCoverage([half(0)], [FILE]).get(FILE).get(first)).toBe(false);
    expect(lineCoverage([half(0), half(1)], [FILE]).get(FILE).get(first)).toBe(true);
  });

  it('counts every line of a token that spans several', () => {
    const { tokens } = tokensOf('js/app.js');
    const long = tokens.find((t) => t.end > t.line);
    const lines = lineCoverage([], ['js/app.js']).get('js/app.js');
    expect(lines.get(long.end)).toBe(false);
  });

  it('refuses results saved from another version of a file', () => {
    expect(() => lineCoverage([{ [FILE]: 'anotherhash:101' }], [FILE])).toThrow(/another version/);
  });

  it('reads the added and edited lines from a diff', () => {
    const diff = ['--- a/site/js/a.js', '+++ b/site/js/a.js', '@@ -3 +3,2 @@', '+x', '+y', '@@ -9,2 +10,0 @@', '@@ -20 +20 @@', '+z',
      '--- a/site/js/gone.js', '+++ /dev/null', '@@ -1,5 +0,0 @@'].join('\n');
    expect(changedLines(diff)).toEqual(new Map([['js/a.js', [3, 4, 20]]]));
  });

  it('judges all code and changed code separately, ignoring lines without code', () => {
    const coverage = new Map([['js/a.js', new Map([[1, true], [2, true], [3, true], [5, false]])]]);
    const summary = summarize(coverage, new Map([['js/a.js', [3, 4, 5]], ['js/data/teams.js', [1]]]));
    expect(summary.overall).toMatchObject({ covered: 3, total: 4, percent: 75 });
    expect(summary.changed).toMatchObject({ covered: 1, total: 2, percent: 50, missed: [{ file: 'js/a.js', lines: [5] }] });
    expect(report(summary, { overall: 75, changed: 50 }).failures).toEqual([]);
    const failed = report(summary, { overall: 76, changed: 51 });
    expect(failed.failures).toHaveLength(2);
    expect(failed.text).toContain('`site/js/a.js`: 5');
  });

  it('passes a change with no code in it', () => {
    const summary = summarize(new Map([['js/a.js', new Map([[1, true]])]]), new Map());
    expect(report(summary, { overall: 100, changed: 100 }).failures).toEqual([]);
  });

  it('shortens runs of line numbers', () => {
    expect(ranges([12, 13, 14, 20])).toBe('12-14, 20');
  });
});
