import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadHP, ALL_FILES } from './load.mjs';

const IMG = path.resolve(import.meta.dirname, '../../site/img/fx');
let HP;
beforeAll(() => { HP = loadHP({ files: [...ALL_FILES, 'js/fx-teams.js'] }); });

const layers = (s) => [s.css, s.sky, s.neon, s.back, s.front].join('');

describe('each team\'s own art', () => {
  it('covers every NHL team, and the Bengals, Reds, Crew and Ohio State', () => {
    const missing = HP.leagues.nhl.teams.filter((t) => !HP.fxTeams.has('nhl', t.id)).map((t) => t.name);
    expect(missing).toEqual([]);
    for (const [lg, id] of [['nfl', '4'], ['mlb', '17'], ['mls', '183'], ['ncaaf', '194']]) expect(HP.fxTeams.has(lg, id)).toBe(true);
    expect(HP.fxTeams.build('nfl', '1')).toBeNull();
  });
  it('builds every scene the same way each time, from pictures the app ships', () => {
    const pictures = new Set();
    for (const { lg, id } of HP.fxTeams.teams) {
      const s = HP.fxTeams.build(lg, id);
      expect(layers(s), s.key).not.toMatch(/undefined|NaN|\bnull\b|https?:/);
      expect(HP.fxTeams.build(lg, id)).toEqual(s);
      expect(s.eyebrow).toBeTruthy();
      expect(s.flips).toHaveLength(2);
      [s.icon, ...(layers(s).match(/img\/fx\/[a-z-]+\.svg/g) || [])].forEach((src) => pictures.add(path.basename(src)));
    }
    expect([...pictures].sort()).toEqual(fs.readdirSync(IMG).sort()); // none missing, none left over
  });
  it('takes numbers or text for a team id', () => {
    expect(HP.fxTeams.has('nhl', 29)).toBe(true);
  });
});
