import { describe, it, expect } from 'vitest';
import { loadHP } from './load.mjs';

const G = (id, extra = {}) => ({ id, league: 'nhl', date: '2026-02-01T00:30:00Z', away: { name: 'Pittsburgh Penguins' }, home: { name: 'Columbus Blue Jackets' }, venue: 'Nationwide Arena, Columbus', ...extra });

describe('calendar export (.ics)', () => {
  it('writes one event per game with UTC times, escaped text and CRLF lines', () => {
    const { icsFile } = loadHP();
    const out = icsFile([G('1', { venue: 'Arena, A; B' }), G('1'), G('2', { hours: 2.5 })], new Date('2026-01-15T12:00:00Z'));
    expect(out.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(out.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(out.match(/BEGIN:VEVENT/g)).toHaveLength(2); // the repeat of game 1 is dropped
    expect(out).toContain('UID:nhl-1@homeplate.page');
    expect(out).toContain('DTSTART:20260201T003000Z');
    expect(out).toContain('DTEND:20260201T033000Z');
    expect(out).toContain('DTSTAMP:20260115T120000Z');
    expect(out).toContain('SUMMARY:Pittsburgh Penguins at Columbus Blue Jackets');
    expect(out).toContain('LOCATION:Arena\\, A\\; B');
    expect(out).toContain('DTEND:20260201T030000Z'); // game 2 is 2.5 hours
    expect(out.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });
  it('leaves out games without a start time or teams, and never lets text start a new line', () => {
    const { icsFile } = loadHP();
    const out = icsFile([G('3', { date: 'nonsense' }), G('4', { away: null }), G('5', { venue: 'Rink\r\nEND:VCALENDAR' }), null]);
    expect(out.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(out.match(/^END:VCALENDAR/gm)).toHaveLength(1);
  });
  it('folds long lines at 75 bytes', () => {
    const { icsFile } = loadHP();
    const out = icsFile([G('6', { venue: 'é'.repeat(100) })]);
    out.split('\r\n').forEach((l) => expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75));
  });
  it('is an empty calendar for no games', () => {
    expect(loadHP().icsFile([])).not.toContain('VEVENT');
    expect(loadHP().icsFile(null)).not.toContain('VEVENT');
  });
});

describe('playoff math', () => {
  const row = (id, w, l) => ({ teamId: id, rec: { w, l, t: 0, gp: w + l, pts: 0 } });
  // 82 games, two make it. A: 50-20, B: 40-30, C: 35-35, D: 30-40 (12 games left each).
  const rows = [row('C', 35, 35), row('A', 50, 20), row('D', 30, 40), row('B', 40, 30)];
  it('ranks by wins and counts the magic number against the best team that is out', () => {
    const m = loadHP().playoffMath(rows, 82, 'wins', 2);
    expect(m.get('A')).toEqual({ magic: 35 + 12 + 1 - 50, rival: 'C' }); // C can reach 47 wins; A needs 48
    expect(m.get('B')).toEqual({ magic: 8, rival: 'C' });
    expect(m.get('C')).toEqual({ out: true, eliminated: false });
  });
  it('says clinched at zero or less, and eliminated when a team cannot reach the last one in', () => {
    const late = [row('A', 60, 10), row('B', 55, 15), row('C', 30, 40), row('D', 20, 50)];
    const m = loadHP().playoffMath(late, 82, 'wins', 2);
    expect(m.get('A').magic).toBeLessThanOrEqual(0);
    expect(m.get('D')).toEqual({ out: true, eliminated: true });
    expect(m.get('C').eliminated).toBe(true); // 30 + 12 = 42 wins at most, B already has 55
  });
  it('uses points in hockey', () => {
    const h = (id, pts, gp) => ({ teamId: id, rec: { w: 0, l: 0, t: 0, gp, pts } });
    const m = loadHP().playoffMath([h('A', 90, 60), h('B', 80, 60), h('C', 75, 60), h('D', 60, 60)], 82, 'points', 2);
    expect(m.get('A').magic).toBe(75 + 44 + 1 - 90);
  });
  it('counts football ties as half a win', () => {
    const t = (id, w, l, tie) => ({ teamId: id, rec: { w, l, t: tie, gp: w + l + tie, pts: 0 } });
    const m = loadHP().playoffMath([t('A', 9, 6, 1), t('B', 9, 7, 0), t('C', 5, 11, 0)], 17, 'wins', 1);
    expect(m.get('A').magic).toBe(1.5); // B can reach 10 wins, A has 9.5
    expect(m.get('B')).toEqual({ out: true, eliminated: false });
    expect(m.get('C')).toEqual({ out: true, eliminated: true }); // 6 wins at most, A already has 9.5
  });
  it('says nothing before the season is under way', () => {
    const { playoffMath } = loadHP();
    expect(playoffMath([row('A', 0, 0), row('B', 0, 0), row('C', 0, 0)], 82, 'wins', 2)).toBeNull();
    expect(playoffMath([row('A', 3, 2), row('B', 2, 3), row('C', 1, 4)], 82, 'wins', 2)).toBeNull();
  });
  it('gives nothing when the numbers are missing, the season is over, or there is nobody to chase', () => {
    const { playoffMath } = loadHP();
    expect(playoffMath([row('A', NaN, 20), row('B', 40, 30), row('C', 35, 35)], 82, 'wins', 2)).toBeNull();
    expect(playoffMath([row('A', 82, 0), row('B', 0, 82), row('C', 0, 82)], 82, 'wins', 2)).toBeNull(); // 82 games played all round
    expect(playoffMath(rows, 82, 'wins', 4)).toBeNull();
    expect(playoffMath(rows, 82, 'wins', 0)).toBeNull();
    expect(playoffMath(rows, 0, 'wins', 2)).toBeNull();
    expect(playoffMath(null, 82, 'wins', 2)).toBeNull();
  });
});
