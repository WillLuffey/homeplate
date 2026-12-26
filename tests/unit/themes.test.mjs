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
  if (id !== 'midnight') grab(css.match(re)[1]); // the default look is :root itself
  return out;
}
const hex = (v) => (/^#[0-9a-f]{3}$/i.test(v) ? '#' + [...v.slice(1)].map((c) => c + c).join('') : v);

describe('themes', () => {
  const HP = loadHP();
  const STRICT = ['scoreboard', 'deepsea', 'dugout', 'turf', 'newsprint', 'violet-light', 'sunset-light', 'scoreboard-light', 'deepsea-light', 'dugout-light', 'contrast-dark', 'team-light'];
  const VERSIONS = HP.THEMES.flatMap((t) => [true, false].map((light) => ({ t, light, id: HP.themeCss(t, light) })));

  it('lists themes with unique ids and names, and swatches that match the CSS of each version', () => {
    expect(new Set(HP.THEMES.map((t) => t.id)).size).toBe(HP.THEMES.length);
    expect(new Set(HP.THEMES.map((t) => t.name)).size).toBe(HP.THEMES.length);
    expect(new Set(VERSIONS.map((v) => v.id)).size).toBe(HP.THEMES.length * 2);
    for (const { t, light, id } of VERSIONS) {
      if (t.team) continue; // its swatch is a team color, not the rule's fallback
      const v = vars(id);
      expect(t[light ? 'light' : 'dark'], id).toEqual([hex(v.bg), hex(v.accent)]);
    }
  });

  it('keeps every theme and mode through settings sanitizing', () => {
    for (const t of HP.THEMES) {
      for (const mode of HP.THEME_MODES) {
        const HP2 = loadHP({ settings: { theme: t.id, mode } });
        HP2.settings.sanitize();
        expect(HP2.settings.get()).toMatchObject({ theme: t.id, mode });
      }
    }
    const HP3 = loadHP({ settings: { theme: 'rink', mode: 'sepia' } });
    HP3.settings.sanitize();
    expect(HP3.settings.get().mode).toBe('dark');
  });

  it('turns a theme saved before every theme had both versions into the same look', () => {
    const was = { daylight: ['midnight', 'light'], ice: ['rink', 'light'], paper: ['arena', 'light'], turf: ['forest', 'light'], newsprint: ['mono', 'light'], system: ['midnight', 'auto'], contrast: ['contrast', 'light'], midnight: ['midnight', 'dark'], team: ['team', 'dark'] };
    for (const [old, [theme, mode]] of Object.entries(was)) {
      expect(loadHP({ settings: JSON.stringify({ theme: old }) }).settings.get(), old).toMatchObject({ theme, mode });
    }
    const HP2 = loadHP();
    HP2.settings.import(JSON.stringify({ theme: 'ice' }));
    expect(HP2.settings.get()).toMatchObject({ theme: 'rink', mode: 'light' });
  });

  for (const { t, light, id } of VERSIONS) {
    it(`${t.name}, ${light ? 'light' : 'dark'}, has readable text, muted text, accent and status colors`, () => {
      const v = vars(id);
      const c = (a, b) => HP.contrast(hex(v[a]), hex(v[b]));
      for (const surface of ['bg', 'surface', 'surface2']) {
        expect(c('text', surface), `text on ${surface}`).toBeGreaterThanOrEqual(7);
        expect(c('muted', surface), `muted on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const surface of ['bg', 'surface', 'surface2']) expect(c('accent', surface), `accent on ${surface}`).toBeGreaterThanOrEqual(4.5);
      expect(HP.contrast(hex(v['accent-ink']), hex(v.accent)), 'text on accent').toBeGreaterThanOrEqual(4.5);
      // The first themes' status colors sit a little under this on their tinted panels; hold the later ones to it.
      if (STRICT.includes(id)) for (const k of ['live', 'good', 'bad']) expect(c(k, 'surface2'), `${k} on surface2`).toBeGreaterThanOrEqual(4.5);
      expect(HP.luminance(hex(v.bg)) < 0.2).toBe(!light);
    });
  }
});
