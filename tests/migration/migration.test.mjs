/* Settings migration: what people saved with older versions of HomePlate still loads.

   tests/migration/saved/ holds settings as each release wrote them (rebuilt from the git
   history of js/core.js), and share-codes.json holds HP1 codes made by an independent
   encoder. Both are frozen on purpose: if one of these tests fails, the app changed what
   it does with data that is already out there. Fix the app, not the fixture, unless a
   migration is being dropped deliberately (then say so in the pull request). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { loadHP, savedSettings } from '../unit/load.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (...p) => JSON.parse(fs.readFileSync(path.join(HERE, ...p), 'utf8'));
const SAVED = fs.readdirSync(path.join(HERE, 'saved')).filter((f) => f.endsWith('.json')).sort();
const L = (cols, ...items) => ({ cols, items });
const G = L('1', ['greeting']); // older saves showed the greeting above the page; it is now a widget put on top of every layout that had it

/** Boots the way the page does: load the saved settings, then sanitize once leagues exist. */
function boot(file) {
  const HP = loadHP({ settings: JSON.stringify(read('saved', file)) });
  HP.settings.sanitize();
  return HP;
}

// What each saved file must turn into. Only what the fixture is there to prove.
const EXPECTED = {
  'v1-first-release.json': {
    layout: [G, L('1', ['myteams']), L('2-1', ['games'], ['news', 'standings', 'players'])], // schedule was switched off
    mainTeam: 'nhl:29', theme: 'rink', userName: 'Sam', hideScores: true, gamesFilter: 'favorites', timeFormat: '24', autoRefresh: false, background: 'grid',
    teams: { nhl: ['29', '16'] }, players: { nhl: ['5001'] },
  },
  'v2-widget-places.json': {
    layout: [G, L('1', ['myteams']), L('1', ['standings']), L('2-1', ['games'], ['schedule', 'news'])], // My Sports moved to full width; players off
    mainTeam: 'nba:2', theme: 'arena', accent: '#ff8a3d', heroStyle: 'cards', // the removed timeline style falls back to cards
    standingsGroup: { nba: 'Atlantic' }, teams: { nhl: ['29'], nba: ['2'] },
  },
  'v3-layout-version-2.json': {
    layout: [G, L('1', ['myteams']), L('1', ['games']), L('2-1', ['news'], ['schedule', 'standings', 'players'])],
    mainTeam: 'nfl:9', theme: 'midnight', mode: 'light', view: 'nfl', showClock: false, heroStyle: 'list', teams: { nfl: ['9'] },
  },
  'v4-sections.json': {
    layout: [G, L('1', ['myteams']), L('1-2', ['standings', 'schedule'], ['games']), L('1-1', ['news'], ['players'])], // the widget that no longer exists is dropped
    mainTeam: 'ncaam:150', theme: 'forest', gamesFilter: 'top25', standingsGroup: { nhl: 'Metropolitan' }, teams: { nhl: ['29'], ncaam: ['150'] },
    tabLayouts: {}, layoutPresets: [], links: [],
  },
  'v5-per-tab-and-presets.json': {
    layout: [G, L('1', ['clock']), L('1', ['myteams']), L('2-1', ['games'], ['schedule', 'standings', 'leaders']), L('1', ['news'])],
    mainTeam: 'nhl:29', theme: 'team', view: 'ncaam', hideScores: true, heroStyle: 'list', teams: { nhl: ['29', '16'], nba: ['2'], ncaam: ['150'] }, players: { nhl: ['5001'] },
    tabLayouts: { ncaam: [G, L('1', ['rankings']), L('2-1', ['games'], ['standings', 'countdown'])], nhl: [G, L('1-1-1', ['games'], ['upcoming'], ['news', 'links'])] },
    presetNames: ['Game day', 'Quiet'],
    widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto', 'rankings.poll:ncaam': 'Coaches Poll', 'news.count': '12', 'upcoming.days': '14' },
    links: [{ name: 'ESPN', url: 'https://www.espn.com/' }, { name: 'Schedule', url: 'https://example.com/schedule' }],
  },
  'v6-greeting-off.json': {
    layout: [L('1', ['clock']), L('2-1', ['games'], ['standings'])], // the greeting was switched off, so it stays off
    theme: 'rink', mode: 'light', userName: 'Sky', tabLayouts: { nba: [L('1', ['games'])] }, teams: { nhl: ['29'] },
  },
  'v7-greeting-widget-removed.json': {
    layout: [L('1', ['myteams']), L('1-2', ['news'], ['games'])], // already moved to the widget, then removed by the owner: not added back
    theme: 'arena', mode: 'light', userName: 'Max', teams: { nhl: ['29'] },
  },
  'v8-extra-rows-and-opt-ins.json': {
    layout: [L('1', ['myteams']), { cols: '2-1', items: [['games'], ['news']], more: [[['war'], ['weather']]] }], // f1 moves to a tab; 1-col more collapses; 2-1 more kept
    theme: 'sunset', daysBack: 6, leagues: ['mlb', 'nhl', 'f1'], teams: { nhl: ['29'] },
    venueWeather: true, newsCbs: true, newsEspn: true, alertStart: true, celebrate: false, celebrateFavsOnly: true,
    weather: { name: 'Columbus', region: 'Ohio, United States', lat: 39.96, lon: -83 },
    widgetPrefs: { 'war.group': 'pitching', 'search.engine': 'duckduckgo', 'search.target': 'new', 'weather.unit': 'c', 'clock.align': 'center', 'clock.valign': 'bottom' },
  },
};

it('has an expectation for every saved file (and no stale ones)', () => {
  expect(Object.keys(EXPECTED).sort()).toEqual(SAVED);
});

describe.each(SAVED)('saved settings: %s', (file) => {
  const want = EXPECTED[file];

  it('loads into the layout and choices the owner had', () => {
    const s = boot(file).settings.get();
    expect(s.layout).toEqual(want.layout);
    for (const k of ['mainTeam', 'theme', 'mode', 'accent', 'view', 'userName', 'showClock', 'hideScores', 'gamesFilter', 'timeFormat', 'autoRefresh', 'background', 'heroStyle', 'standingsGroup', 'tabLayouts', 'widgetPrefs', 'links', 'daysBack', 'leagues', 'venueWeather', 'newsCbs', 'newsEspn', 'alertStart', 'celebrate', 'celebrateFavsOnly', 'weather']) {
      if (k in want) expect(s[k], k).toEqual(want[k]);
    }
    for (const [lg, ids] of Object.entries(want.teams)) expect(s.favorites[lg].teams, `${lg} teams`).toEqual(ids);
    for (const [lg, ids] of Object.entries(want.players || {})) expect(s.favorites[lg].players.map((p) => p.id), `${lg} players`).toEqual(ids);
    if (want.presetNames) expect(s.layoutPresets.map((p) => p.name)).toEqual(want.presetNames);
  });

  it('comes out in the current shape: nothing left of older formats, every value valid', () => {
    const HP = boot(file);
    const s = HP.settings.get();
    for (const k of ['widgets', 'layoutVersion', 'league', 'standingsView', 'daysAhead']) expect(s, `legacy key ${k}`).not.toHaveProperty(k);
    expect(HP.THEMES.map((t) => t.id)).toContain(s.theme);
    expect(s.leagues.every((id) => HP.leagues[id])).toBe(true);
    expect(s.view === 'home' || s.leagues.includes(s.view)).toBe(true);
    expect(HP.favs.all().some((f) => `${f.lg}:${f.id}` === s.mainTeam), 'main team is a favorite').toBe(true);
    const everyLayout = [s.layout, ...Object.values(s.tabLayouts), ...s.layoutPresets.map((p) => p.layout)];
    for (const layout of everyLayout) {
      expect(layout.length).toBeGreaterThan(0);
      const ids = layout.flatMap((sec) => [sec.items, ...(sec.more || [])].flat(2));
      expect(new Set(ids).size, 'each widget at most once').toBe(ids.length);
      for (const sec of layout) {
        expect(HP.LAYOUTS).toContain(sec.cols);
        const cols = sec.cols.split('-').length;
        expect(sec.items).toHaveLength(cols);
        for (const row of sec.more || []) expect(row).toHaveLength(cols);
      }
      expect(ids.every((id) => HP.WIDGETS.includes(id))).toBe(true);
    }
  });

  it('is saved back in the current shape, and sanitizing again changes nothing', () => {
    const HP = boot(file);
    const once = JSON.stringify(HP.settings.get());
    expect(JSON.stringify(savedSettings())).toBe(once);
    HP.settings.sanitize();
    expect(JSON.stringify(HP.settings.get())).toBe(once);
  });

  it('survives export, import and a restart', () => {
    const HP = boot(file);
    const exported = HP.settings.export();
    const HP2 = loadHP({ settings: exported });
    HP2.settings.sanitize();
    expect(JSON.stringify(HP2.settings.get())).toBe(JSON.stringify(HP.settings.get()));
    // Importing the original (old) file into a running page lands in the same place as booting with it.
    const HP3 = loadHP();
    HP3.settings.import(JSON.stringify(read('saved', file)));
    HP3.settings.sanitize();
    expect(JSON.stringify(HP3.settings.get())).toBe(JSON.stringify(HP.settings.get()));
  });
});

describe('saved layouts and share codes', () => {
  const CODES = read('share-codes.json');

  it.each(CODES.map((c) => [c.why, c]))('still reads a code: %s', (_why, c) => {
    const HP = loadHP();
    expect(HP.readLayoutCode(c.code)).toEqual(c.expect);
  });

  it('reads a code with line breaks or spaces added when it was pasted', () => {
    const HP = loadHP();
    const { code, expect: want } = CODES[0];
    expect(HP.readLayoutCode(`  ${code.slice(0, 20)}\n${code.slice(20)}  `)).toEqual(want);
  });

  it('makes codes the old reader format would accept: HP1 prefix and base64url JSON', () => {
    const HP = loadHP();
    const code = HP.layoutCode('Mine', [L('1-2', ['games'], ['news'])]);
    expect(code).toMatch(/^HP1\.[A-Za-z0-9_-]+$/);
    expect(JSON.parse(Buffer.from(code.slice(4), 'base64url').toString('utf8'))).toEqual({ n: 'Mine', l: [L('1-2', ['games'], ['news'])] });
    expect(HP.readLayoutCode(code)).toEqual({ name: 'Mine', layout: [L('1-2', ['games'], ['news'])] });
  });

  it.each([
    ['not a code', 'hello'],
    ['another version', 'HP2.eyJsIjpbXX0'],
    ['broken base64', 'HP1.!!!!'],
    ['JSON that is not a layout', `HP1.${Buffer.from('{"l":"nope"}').toString('base64url')}`],
    ['a layout with no known widgets', `HP1.${Buffer.from('{"l":[{"cols":"1","items":[["nope"]]}]}').toString('base64url')}`],
    ['empty', ''],
  ])('refuses %s', (_why, code) => {
    expect(loadHP().readLayoutCode(code)).toBeNull();
  });

  it('keeps every saved preset and per-tab layout of an old file working as a share code', () => {
    const HP = boot('v5-per-tab-and-presets.json');
    for (const p of HP.settings.get().layoutPresets) {
      expect(HP.readLayoutCode(HP.layoutCode(p.name, p.layout))).toEqual({ name: p.name, layout: p.layout });
    }
  });

  it('limits a preset list from an old file to 12 and trims names', () => {
    const many = Array.from({ length: 15 }, (_, i) => ({ name: `  Preset ${i}  `, layout: [L('1', ['news'])] }));
    const HP = loadHP({ settings: { layoutPresets: many } });
    HP.settings.sanitize();
    const got = HP.settings.get().layoutPresets;
    expect(got).toHaveLength(HP.MAX_PRESETS);
    expect(got[0].name).toBe('Preset 0');
  });
});
