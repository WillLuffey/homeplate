import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadHP, ALL_FILES } from './load.mjs';

const IMG = path.resolve(import.meta.dirname, '../../site/img/fx');
const SCHOOLS = fs.readdirSync(path.resolve(import.meta.dirname, '../../site/js/fx-ncaa')).map((f) => f.slice(0, -'.js'.length));
const SHARED = [...ALL_FILES, 'js/fx-teams.js', 'js/fx-kit.js', 'js/fx-nfl.js', 'js/fx-nba.js', 'js/fx-mlb.js', 'js/fx-mls.js', 'js/fx-ncaa.js'];
const COLLEGE = ['ncaaf', 'ncaam', 'ncaaw', 'ncaamh', 'ncaawh', 'ncaaml', 'ncaawl'];
let HP;
beforeAll(() => { HP = loadHP({ files: [...SHARED, ...SCHOOLS.map((id) => `js/fx-ncaa/${id}.js`)] }); });

const layers = (s) => [s.css, s.sky, s.neon, s.back, s.front].join('');

describe('each team\'s own art', () => {
  it('covers every NHL, NFL, NBA, MLB and MLS team, and every college', () => {
    for (const lg of ['nhl', 'nfl', 'nba', 'mlb', 'mls']) expect(HP.leagues[lg].teams.filter((t) => !HP.fxTeams.has(lg, t.id)).map((t) => t.name)).toEqual([]);
    for (const lg of COLLEGE) expect(HP.leagues[lg].teams.filter((t) => !HP.fxTeams.has(lg, t.id)).map((t) => t.name), lg).toEqual([]);
    expect(new Set(HP.fxTeams.teams.map((t) => `${t.lg}:${t.id}`)).size).toBe(HP.fxTeams.teams.length);
  });
  it('builds every scene the same way each time, from pictures the app ships', () => {
    const pictures = new Set();
    for (const { lg, id } of HP.fxTeams.teams) {
      const s = HP.fxTeams.build(lg, id);
      expect(layers(s).match(/(?:undefined|NaN|\bnull\b|https?:).{0,30}/g), s.key).toBeNull();
      expect(HP.fxTeams.build(lg, id)).toEqual(s);
      expect(s.eyebrow).toBeTruthy();
      expect(s.flips).toHaveLength(2);
      if (lg !== 'nhl') expect(s.neon, s.key).not.toBe('');
      if (s.key === 'DAL' && lg === 'nhl') expect(s.neon).toContain('fxt-ring'); // the Stars' big neon star
      [s.icon, ...(layers(s).match(/img\/fx\/[a-z0-9-]+\.svg/g) || [])].forEach((src) => pictures.add(path.basename(src)));
    }
    expect([...pictures].sort()).toEqual(fs.readdirSync(IMG).sort()); // none missing, none left over
  });
  it('shrinks the chants to fit a narrow screen, by how wide their words are', () => {
    const fits = (s) => layers(s).match(/font-size:min\((\d+)px, calc\(\(100vw \/ var\(--s, 1\) - \d+px\) \/ ([\d.]+)\)\)/);
    const red = fits(HP.fxTeams.build('ncaamh', '2528')), seawolves = fits(HP.fxTeams.build('ncaamh', '1')); // "GO RED!" and "GO SEAWOLVES!"
    expect(red[1]).toBe('104');
    expect(Number(seawolves[2])).toBeGreaterThan(Number(red[2]) * 1.5);
  });
  it('keeps a racing number readable when the animal turns for home', () => {
    const racer = layers(HP.fxTeams.build('ncaaf', '93')); // Murray State's racehorse wears the number 1
    expect(racer.match(/<text x="168"/g)).toHaveLength(1);
    expect(racer.match(/<text transform="translate\(336 0\) scale\(-1 1\)" x="168"/g)).toHaveLength(1);
  });
  it('never claims a win in a home run scene, which plays mid-game', () => {
    for (const { lg, id } of HP.fxTeams.teams.filter((t) => t.lg === 'mlb')) {
      const s = HP.fxTeams.build(lg, id);
      expect(layers(s), s.key).not.toMatch(/WIN THE DAY|\bWINS!/); // the Twins own name is not a claim
    }
  });
  it('runs each school\'s own breed of dog, with every joint moving', () => {
    const K = HP.fxKit, names = [], S = { kf: (body) => { names.push(body); return `k${names.length}`; } };
    const gait = K.stride(S, 0.4), joints = names.length, coat = { f: '#aaa', fd: '#555' };
    const dogs = ['greyhound', 'saluki', 'dane', 'dalmatian', 'coonhound', 'retriever', 'collie', 'wolfhound', 'wolf', 'boston'].map((b) => K.hound(gait, b, coat));
    expect(new Set(dogs).size).toBe(dogs.length);
    for (const t of [0.25, 0.46]) for (const pair of [K.stride(S, t).fore, K.stride(S, t).hind]) { // the far leg trails the near one, however fast the dog
      const [far, near] = pair.map(([joint]) => Number(/ -([\d.]+)s infinite/.exec(joint)[1]));
      expect(far - near).toBeCloseTo(t * 0.12, 3);
    }
    for (const d of dogs) {
      expect(d).not.toMatch(/undefined|NaN/);
      for (let i = 1; i <= joints; i++) expect(d).toContain(`animation:k${i} `); // three joints fore and hind, the ears and the tail
    }
    const plain = K.hound(gait, 'collie', coat), tee = K.hound(gait, 'collie', { ...coat, carry: '<i id="tee"/>' });
    expect(tee).toContain('<i id="tee"/>');
    expect(plain).toContain('#f08a98'); // a tongue, unless the mouth is full
    expect(tee).not.toContain('#f08a98');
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
    expect(HP.fxTeams.has('ncaam', '999999')).toBe(false);
    expect(HP.fxTeams.has('nfl', '194')).toBe(false);
  });
  it('has a file for each school it offers, holding that school and no other', () => {
    expect(HP.fxTeams.offered().map((t) => t.id).sort()).toEqual([...SCHOOLS].sort());
    expect(HP.fxTeams.teams.filter((t) => t.lg === 'ncaaf').map((t) => t.id).sort()).toEqual([...SCHOOLS].sort());
    for (const id of SCHOOLS) expect(COLLEGE.some((lg) => HP.leagues[lg].teamById(id)), id).toBe(true);
  });
  it('fetches a school once, when it is wanted, and asks again after a failure', async () => {
    const app = loadHP({ files: SHARED });
    const asked = [];
    let fail = true;
    app.loadScript = (src) => { asked.push(src); return fail ? Promise.reject(new Error('offline')) : Promise.resolve(); };
    expect(app.fxTeams.has('ncaam', '194')).toBe(true);
    expect(app.fxTeams.build('ncaam', '194')).toBeNull();
    await app.fxTeams.fetch('ncaam', '194');
    fail = false;
    const first = app.fxTeams.fetch('ncaaf', '194');
    expect(app.fxTeams.fetch('ncaaw', '194')).toBe(first);
    await first;
    expect(asked).toEqual(['js/fx-ncaa/194.js', 'js/fx-ncaa/194.js']);
    expect(app.fxTeams.fetch('nhl', '29')).toBeNull();
    expect(app.fxTeams.fetch('ncaaf', '999999')).toBeNull();
    expect(HP.fxTeams.fetch('ncaaf', '194')).toBeNull(); // here already
  });
  it('takes numbers or text for a team id', () => {
    expect(HP.fxTeams.has('nhl', 29)).toBe(true);
  });
});

describe('the art\'s animations', () => {
  it('are all defined by the scene that uses them', () => {
    const missing = HP.fxTeams.teams.flatMap((t) => {
      const s = HP.fxTeams.build(t.lg, t.id);
      const used = layers(s).match(new RegExp(`fxt-${s.key}-\\d+`, 'g')) || [];
      const defined = new Set([...s.css.matchAll(/@keyframes (fxt-[\w-]+)/g)].map((m) => m[1]));
      return used.filter((n) => !defined.has(n)).map((n) => `${t.lg}:${t.id} ${n}`);
    });
    expect(missing).toEqual([]);
  });
});
