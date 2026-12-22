// @vitest-environment node
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { fileFor } from '../../tools/serve-path.mjs';

describe('dev server paths', () => {
  for (const [name, p, top] of [['Windows', path.win32, 'C:\\hp'], ['macOS and Linux', path.posix, '/hp']]) {
    const root = p.join(top, 'site');
    const get = (urlPath, more) => fileFor(urlPath, { root, repo: top, exists: () => false, p, ...more });

    it(`serves the site and the license files (${name})`, () => {
      expect(get('/')).toBe(p.join(root, 'index.html'));
      expect(get('/nhl')).toBe(p.join(root, 'index.html'));
      expect(get('/js/app.js')).toBe(p.join(root, 'js', 'app.js'));
      expect(get('/licenses/SORTABLEJS-LICENSE.txt')).toBe(p.join(top, 'licenses', 'SORTABLEJS-LICENSE.txt'));
      expect(get('/LICENSE', { exists: () => true })).toBe(p.join(top, 'LICENSE'));
    });

    it(`serves a league's own page where the build made one (${name})`, () => {
      expect(get('/nfl', { exists: (f) => f === p.join(root, 'nfl.html') })).toBe(p.join(root, 'nfl.html'));
    });

    it(`reaches no other repository file (${name})`, () => {
      // What %5c and %2f decode to. Where a backslash is an ordinary character, the name just stays inside licenses/.
      for (const urlPath of ['/licenses/\\..\\package.json', '/licenses/..\\package.json', '/licenses/x\\..\\..\\package.json', '/licenses/../package.json', '/../package.json']) {
        const file = get(urlPath);
        const inside = (dir) => file.startsWith(p.join(top, dir) + p.sep);
        expect(file === null || inside('site') || inside('licenses'), `${urlPath} -> ${file}`).toBe(true);
      }
      for (const blocked of ['/NODE_MODULES/x', '/.GIT/config', '/Tests/a.mjs', '/tests/']) {
        expect(get(blocked), blocked).toBeNull();
      }
      expect(get('/tests', { exists: (f) => f === p.join(root, 'tests') }), '/tests dir').toBeNull();
    });
  }
});
