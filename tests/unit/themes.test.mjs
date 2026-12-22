import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { loadHP } from './load.mjs';

const css = fs.readFileSync('site/css/style.css', 'utf8');

/** The CSS variables a theme sets on its [data-theme] rule, merged over :root. */
function vars(id) {
  const out = {};
  const grab = (block) => { for (const m of block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim(); };
  grab(css.match(/:root\s*\{([\s\S]*?)\n\}/)[1]);
  const re = new RegExp(`\\[data-theme="${id}"\\]\\s*\\{([\\s\\S]*?)\\}`);
  grab(css.match(re)[1]);
  return out;
}
const hex = (v) => (/^#[0-9a-f]{3}$/i.test(v) ? '#' + [...v.slice(1)].map((c) => c + c).join('') : v);

describe('themes', () => {
  const HP = loadHP();
  const NEW = ['scoreboard', 'deepsea', 'dugout', 'turf', 'newsprint'];

  it('lists the new themes with unique ids, names and swatches that match the CSS', () => {
    const ids = HP.THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(HP.THEMES.map((t) => t.name)).size).toBe(ids.length);
    for (const id of NEW) {
      const t = HP.THEMES.find((x) => x.id === id);
      expect(t, id).toBeTruthy();
      const v = vars(id);
      expect(t.sw).toEqual([hex(v.bg), hex(v.accent)]);
    }
  });

  it('keeps the new themes through settings sanitizing', () => {
    for (const id of NEW) expect(loadHP({ settings: JSON.stringify({ theme: id }) }).settings.get().theme).toBe(id);
  });

  for (const t of HP.THEMES.filter((x) => NEW.includes(x.id))) {
    it(`${t.name} has readable text, muted text, accent, status colors and a dark/light flag that matches`, () => {
      const v = vars(t.id);
      const c = (a, b) => HP.contrast(hex(v[a]), hex(v[b]));
      for (const surface of ['bg', 'surface', 'surface2']) {
        expect(c('text', surface), `text on ${surface}`).toBeGreaterThanOrEqual(7);
        expect(c('muted', surface), `muted on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const surface of ['bg', 'surface', 'surface2']) expect(c('accent', surface), `accent on ${surface}`).toBeGreaterThanOrEqual(4.5);
      expect(HP.contrast(hex(v['accent-ink']), hex(v.accent)), 'text on accent').toBeGreaterThanOrEqual(4.5);
      for (const k of ['live', 'good', 'bad']) expect(c(k, 'surface2'), `${k} on surface2`).toBeGreaterThanOrEqual(4.5);
      expect(HP.luminance(hex(v.bg)) < 0.2).toBe(t.dark);
    });
  }
});
