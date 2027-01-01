import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadHP, ALL_FILES } from './load.mjs';

const IMG = path.resolve(import.meta.dirname, '../../site/img/fx');
let HP;
beforeAll(() => { HP = loadHP({ files: [...ALL_FILES, 'js/fx-teams.js', 'js/fx-kit.js', 'js/fx-nfl.js', 'js/fx-nba.js', 'js/fx-mlb.js', 'js/fx-mls.js', 'js/fx-ncaa.js'] }); });

const layers = (s) => [s.css, s.sky, s.neon, s.back, s.front].join('');

describe('each team\'s own art', () => {
  it('covers every NHL, NFL, NBA, MLB and MLS team, and a first set of colleges', () => {
    for (const lg of ['nhl', 'nfl', 'nba', 'mlb', 'mls']) expect(HP.leagues[lg].teams.filter((t) => !HP.fxTeams.has(lg, t.id)).map((t) => t.name)).toEqual([]);
    expect(HP.fxTeams.teams.filter((t) => t.lg === 'ncaaf').map((t) => HP.leagues.ncaaf.teamById(t.id).short).sort())
      .toEqual(['Alabama', 'Clemson', 'Colorado', 'Duke', 'Georgia', 'Kansas', 'LSU', 'Miami (OH)', 'Michigan', 'Notre Dame', 'Ohio State', 'Oregon', 'Tennessee', 'Texas']);
    expect(HP.fxTeams.build('ncaaf', '1')).toBeNull();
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
      if (lg !== 'nhl') expect(s.neon, s.key).not.toBe('');
      if (s.key === 'DAL' && lg === 'nhl') expect(s.neon).toContain('fxt-ring'); // the Stars' big neon star
      [s.icon, ...(layers(s).match(/img\/fx\/[a-z0-9-]+\.svg/g) || [])].forEach((src) => pictures.add(path.basename(src)));
    }
    expect([...pictures].sort()).toEqual(fs.readdirSync(IMG).sort()); // none missing, none left over
  });
  it('never claims a win in a home run scene, which plays mid-game', () => {
    for (const { lg, id } of HP.fxTeams.teams.filter((t) => t.lg === 'mlb')) {
      const s = HP.fxTeams.build(lg, id);
      expect(layers(s), s.key).not.toMatch(/WIN THE DAY|\bWINS!/); // the Twins own name is not a claim
    }
  });
  it('lights windows only on the buildings of a home town', () => {
    const num = (tag, name) => Number(tag.match(new RegExp(` ${name}="([\\d.]+)"`))[1]);
    let lit = 0;
    for (const { lg, id } of HP.fxTeams.teams) {
      const s = HP.fxTeams.build(lg, id);
      const rects = String(s.back).match(/<rect [^>]*\/>/g) || [];
      const buildings = rects.filter((r) => /^<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+"( rx="[\d.]+")?\/>$/.test(r));
      const panes = rects.filter((r) => r.includes('width="5" height="8"'));
      const loose = panes.filter((p) => !buildings.some((b) => num(p, 'x') >= num(b, 'x') && num(p, 'x') + 5 <= num(b, 'x') + num(b, 'width')
        && num(p, 'y') >= num(b, 'y') && num(p, 'y') + 8 <= num(b, 'y') + num(b, 'height')));
      expect(loose, s.key).toEqual([]);
      lit += panes.length ? 1 : 0;
    }
    expect(lit).toBeGreaterThan(100);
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
    const whole = load('js/fx-nfl.js', 'js/fx-nba.js', 'js/fx-mlb.js', 'js/fx-mls.js');
    for (const lg of ['mlb', 'mls']) expect(scenes(load(`js/fx-${lg}.js`), lg)).toEqual(scenes(whole, lg));
    expect(scenes(nbaOnly, 'nba')).toEqual(scenes(whole, 'nba'));
    for (const lg of ['nfl', 'nba']) expect(scenes(swapped, lg)).toEqual(scenes(whole, lg));
  });
  it('gives a school the same scene in each of its college sports', () => {
    for (const lg of ['ncaam', 'ncaaw', 'ncaamh', 'ncaawl']) expect(HP.fxTeams.build(lg, '194')).toEqual(HP.fxTeams.build('ncaaf', '194'));
    expect(HP.fxTeams.has('ncaam', '1')).toBe(false);
    expect(HP.fxTeams.has('nfl', '194')).toBe(false);
  });
  it('takes numbers or text for a team id', () => {
    expect(HP.fxTeams.has('nhl', 29)).toBe(true);
  });
});
