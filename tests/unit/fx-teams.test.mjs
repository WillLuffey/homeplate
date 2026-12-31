import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadHP, ALL_FILES } from './load.mjs';

const IMG = path.resolve(import.meta.dirname, '../../site/img/fx');
let HP;
beforeAll(() => { HP = loadHP({ files: [...ALL_FILES, 'js/fx-teams.js', 'js/fx-kit.js', 'js/fx-nfl.js', 'js/fx-nba.js'] }); });

const layers = (s) => [s.css, s.sky, s.neon, s.back, s.front].join('');

describe('each team\'s own art', () => {
  it('covers every NHL, NFL and NBA team, and the Reds, Crew and Ohio State', () => {
    for (const lg of ['nhl', 'nfl', 'nba']) expect(HP.leagues[lg].teams.filter((t) => !HP.fxTeams.has(lg, t.id)).map((t) => t.name)).toEqual([]);
    for (const [lg, id] of [['mlb', '17'], ['mls', '183'], ['ncaaf', '194']]) expect(HP.fxTeams.has(lg, id)).toBe(true);
    expect(HP.fxTeams.build('mlb', '1')).toBeNull();
    expect(new Set(HP.fxTeams.teams.map((t) => `${t.lg}:${t.id}`)).size).toBe(HP.fxTeams.teams.length);
  });
  it('builds every scene the same way each time, from pictures the app ships', () => {
    const pictures = new Set();
    for (const { lg, id } of HP.fxTeams.teams) {
      const s = HP.fxTeams.build(lg, id);
      expect(layers(s), s.key).not.toMatch(/undefined|NaN|\bnull\b|https?:/);
      expect(HP.fxTeams.build(lg, id)).toEqual(s);
      expect(s.eyebrow).toBeTruthy();
      expect(s.flips).toHaveLength(2);
      if (lg === 'nfl' || lg === 'nba') expect(s.neon, s.key).not.toBe('');
      [s.icon, ...(layers(s).match(/img\/fx\/[a-z0-9-]+\.svg/g) || [])].forEach((src) => pictures.add(path.basename(src)));
    }
    expect([...pictures].sort()).toEqual(fs.readdirSync(IMG).sort()); // none missing, none left over
  });
  it('keeps every moving piece within its loop', () => {
    for (const { lg, id } of HP.fxTeams.teams) {
      const s = HP.fxTeams.build(lg, id);
      const late = [...s.css.matchAll(/([\d.]+)%(?=[,{])/g)].map((m) => Number(m[1])).filter((n) => n > 100);
      expect(late, s.key).toEqual([]);
    }
  });
  it('draws each league the same, neon and all, without the other\'s file or in either order', () => {
    const load = (...files) => loadHP({ files: [...ALL_FILES, 'js/fx-teams.js', 'js/fx-kit.js', ...files] });
    const scenes = (app, lg) => app.fxTeams.teams.filter((t) => t.lg === lg).map((t) => app.fxTeams.build(t.lg, t.id));
    const nbaOnly = load('js/fx-nba.js'), swapped = load('js/fx-nba.js', 'js/fx-nfl.js');
    const whole = load('js/fx-nfl.js', 'js/fx-nba.js');
    expect(scenes(nbaOnly, 'nba')).toEqual(scenes(whole, 'nba'));
    for (const lg of ['nfl', 'nba']) expect(scenes(swapped, lg)).toEqual(scenes(whole, lg));
  });
  it('takes numbers or text for a team id', () => {
    expect(HP.fxTeams.has('nhl', 29)).toBe(true);
  });
});
