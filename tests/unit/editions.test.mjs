import { describe, expect, it } from 'vitest';
import { betweenEditions } from '../../tools/editions.mjs';

const teams = (year) => ({ sports: [{ leagues: [{ year, teams: [] }] }] });
const table = (season) => ({ standings: { season, entries: [{}] } });

describe('a cup between editions', () => {
  it('is one whose tables are for an earlier season than its team list', () => {
    expect(betweenEditions('lib', teams(2027), { children: [table(2026), table(2026)] })).toBe(true);
    expect(betweenEditions('ucl', teams(2027), table(2026))).toBe(true);
  });

  it('is over once the new tables are out', () => {
    expect(betweenEditions('lib', teams(2027), { children: [table(2027)] })).toBe(false);
  });

  it('is not claimed for a league, or when ESPN gives no table or season', () => {
    expect(betweenEditions('arg', teams(2027), table(2026))).toBe(false);
    expect(betweenEditions('lib', teams(2027), {})).toBe(false);
    expect(betweenEditions('lib', teams(2027), { children: [{ standings: { season: 2026, entries: [] } }] })).toBe(false);
    expect(betweenEditions('lib', teams(undefined), table(2026))).toBe(false);
  });
});
