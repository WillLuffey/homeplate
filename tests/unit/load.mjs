/* Loads HomePlate's plain browser scripts into the jsdom window, the same way
   index.html does, and returns a fresh window.HP. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { vi } from 'vitest';
import { espnRespond } from '../fixtures/espn.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../site');
const SETTINGS_KEY = 'hp:settings:v1';

export const ALL_FILES = ['js/util.js', 'js/tables.js', 'js/weather.js', 'js/f1.js', 'js/events.js', 'js/mlb.js', 'js/core.js', 'js/data/teams.js', 'js/leagues/espn.js', 'js/news-sources.js'];

export function loadHP({ files = ALL_FILES, settings, clearStorage = true } = {}) {
  delete window.HP;
  if (clearStorage) localStorage.clear();
  if (settings !== undefined) localStorage.setItem(SETTINGS_KEY, typeof settings === 'string' ? settings : JSON.stringify(settings));
  for (const f of files) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
    (0, eval)(`${code}\n//# sourceURL=${f}`); // indirect eval: runs in the global (window) scope
  }
  return window.HP;
}

/** Saved settings of someone who follows the Columbus Blue Jackets (a fresh install follows no one). */
export const FOLLOWING = { greetingWidget: true, mainTeam: 'nhl:29', favorites: { nhl: { teams: ['29'], players: [] } } };

export const savedSettings = () => JSON.parse(localStorage.getItem(SETTINGS_KEY));

/** Replace fetch with the fake ESPN feeds. Returns the mock so tests can
    inspect calls or override a response. */
export function mockEspnFetch() {
  const fn = vi.fn(async (url) => {
    const { status, body } = espnRespond(String(url));
    return { ok: status >= 200 && status < 300, status, json: async () => structuredClone(body) };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}
