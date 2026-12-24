import { describe, it, expect, beforeAll } from 'vitest';
import { loadHP } from './load.mjs';

let HP;
beforeAll(() => { HP = loadHP(); });

describe('power play time left', () => {
  const pen = (id, teamId, clock, o = {}) => ({ id, teamId, period: 1, clock, type: 'Tripping', minutes: 2, text: 'Tripping', scoring: false, ...o });
  const at = (plays, until) => HP.powerPlayNow(plays, ['a', 'h'], until);
  it('counts down from the call and ends with it', () => {
    expect(at([pen('1', 'a', '5:00')], 330)).toEqual({ teamId: 'h', seconds: 90, extra: 1 });
    expect(at([pen('1', 'a', '5:00')], 420)).toBeNull();
  });
  it('runs a two-man advantage until the first of the two ends', () => {
    expect(at([pen('1', 'a', '5:00'), pen('2', 'a', '6:00')], 370)).toEqual({ teamId: 'h', seconds: 50, extra: 2 });
  });
  it('lasts until the sides are even, past a matching pair', () => {
    expect(at([pen('1', 'a', '5:00', { minutes: 5 }), pen('2', 'h', '6:00')], 370)).toBeNull();
    expect(at([pen('1', 'a', '5:00', { minutes: 5 })], 400)).toEqual({ teamId: 'h', seconds: 200, extra: 1 });
  });
  it('starts a second penalty to the same player, or a third one, only when its turn comes', () => {
    expect(at([pen('1', 'a', '5:00', { who: 'x' }), pen('2', 'a', '5:00', { who: 'x' })], 330)).toEqual({ teamId: 'h', seconds: 210, extra: 1 });
    expect(at([pen('1', 'a', '5:00'), pen('2', 'a', '5:30'), pen('3', 'a', '6:00')], 370)).toEqual({ teamId: 'h', seconds: 80, extra: 2 });
  });
  it('ends when the other side scores on it', () => {
    expect(at([pen('1', 'a', '5:00'), pen('g', 'h', '5:30', { minutes: 0, scoring: true })], 340)).toBeNull();
  });
});
