import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Linter } from 'eslint';
import { afterAll, describe, expect, it } from 'vitest';
import { buildSite, checkOutDir, FONT_SHEETS, LATER_ASSETS, localRefs, shellAssets, stampServiceWorker, stripComments } from '../../tools/build-site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-site-'));
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('site build', () => {
  const site = buildSite(path.join(tmp, 'site'));
  const files = fs.readdirSync(site, { recursive: true }).map((f) => f.split(path.sep).join('/'));

  it('includes every stylesheet and script that index.html loads', () => {
    const refs = localRefs(fs.readFileSync(path.join(site, 'index.html'), 'utf8'));
    expect(refs).toContain('js/app.js');
    expect(refs).toContain('css/style.css');
    for (const ref of refs) expect(files).toContain(ref);
  });

  const scripts = files.filter((f) => /^js\/.*\.js$/.test(f));
  it('publishes every script, smaller for losing its comments', () => {
    expect(scripts).toContain('js/app.js');
    const size = (dir) => scripts.reduce((sum, f) => sum + fs.statSync(path.join(dir, f)).size, 0);
    expect(size(path.join(ROOT, 'site')) - size(site)).toBeGreaterThan(20000);
  });
  // Twenty at a time, as every script is parsed twice and each college has one.
  it.each(Array.from({ length: Math.ceil(scripts.length / 20) }, (_, i) => [i * 20 + 1, scripts.slice(i * 20, i * 20 + 20)]))('leaves the code of the scripts from number %i on unchanged', (_, some) => {
    const linter = new Linter();
    const code = (dir, f) => {
      const errors = linter.verify(fs.readFileSync(path.join(dir, f), 'utf8'), { languageOptions: { sourceType: 'script' } }).filter((m) => m.fatal);
      expect(errors, f).toEqual([]);
      return linter.getSourceCode().ast.tokens.map((t) => t.value);
    };
    for (const f of some) expect(code(site, f), f).toEqual(code(path.join(ROOT, 'site'), f));
  });

  it('keeps comments that carry a license', () => {
    const src = '/*! keep */\n/* drop */\n  // drop\n// Copyright (c) someone\n/* @license MIT */\nrun(); // stays\n';
    expect(stripComments(src, true)).toBe('/*! keep */\n// Copyright (c) someone\n/* @license MIT */\nrun(); // stays\n');
  });

  it('ships the license and third-party notices', () => {
    expect(files).toContain('LICENSE');
    expect(files).toContain('_headers');
    expect(files).toContain('_redirects');
    expect(files).toContain('licenses/SORTABLEJS-LICENSE.txt');
  });

  it('ships the logo, icons and search engine files', () => {
    for (const f of ['favicon.ico', 'robots.txt', 'sitemap.xml', 'img/logo.png', 'img/logo-mark.png', 'img/og-image.png', 'img/icon-192.png', 'img/apple-touch-icon.png']) {
      expect(files).toContain(f);
    }
    const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
    const imgs = [...html.matchAll(/<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]).filter((r) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(r));
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) expect(files).toContain(img);
  });

  it('keeps Content-Security-Policy in parity between index.html and _headers', () => {
    const html = fs.readFileSync(path.join(ROOT, 'site/index.html'), 'utf8');
    const headers = fs.readFileSync(path.join(ROOT, 'site/_headers'), 'utf8');
    const metaCsp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)[1];
    const hdrCsp = headers.match(/^\s*Content-Security-Policy:\s*(.+)$/m)[1].trim();
    const parse = (s) => Object.fromEntries(s.split(';').map((p) => p.trim()).filter(Boolean).map((p) => { const [k, ...v] = p.split(/\s+/); return [k, v]; }));
    const m = parse(metaCsp), h = parse(hdrCsp);
    for (const [dir, vals] of Object.entries(m)) {
      if (dir === 'connect-src') {
        expect(h[dir], 'header connect-src').toEqual(expect.arrayContaining(["'self'", ...vals]));
        expect(h[dir].length).toBe(vals.length + 1);
      } else {
        expect(h[dir], `header ${dir}`).toEqual(vals);
      }
    }
    expect(h['frame-ancestors']).toEqual(["'none'"]);
    expect(headers).toMatch(/^\s*Cross-Origin-Opener-Policy:\s*same-origin\s*$/m);
  });

  it('points social previews and the sitemap at files that exist', () => {
    const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
    const urls = [...html.matchAll(/https:\/\/homeplate\.page\/([^"'\s]+\.(?:png|xml))/g)].map((m) => m[1]);
    expect(urls).toContain('img/og-image.png');
    for (const u of urls) expect(files).toContain(u);
    expect(fs.readFileSync(path.join(site, 'robots.txt'), 'utf8')).toMatch(/^Sitemap: https:\/\/homeplate\.page\/sitemap\.xml$/m);
  });

  it('leaves out tests, tooling, packages and the extension manifest', () => {
    const top = new Set(files.map((f) => f.split('/')[0]));
    for (const name of ['site', 'tests', 'tools', 'node_modules', 'fonts', 'package.json', 'manifest.json', 'README.md', '.github']) {
      expect(top.has(name)).toBe(false);
    }
  });

  it('stamps the service worker with every file the page loads and a version', () => {
    const sw = fs.readFileSync(path.join(site, 'sw.js'), 'utf8');
    const version = JSON.parse(sw.match(/const VERSION = ("[^"]*");/)[1]);
    const assets = JSON.parse(sw.match(/const ASSETS = (\[[^\]]*\]);/)[1]);
    expect(version).toMatch(/^[0-9a-f]{16}$/);
    expect(assets[0]).toBe('./');
    expect(assets).toEqual(expect.arrayContaining(['js/app.js', 'css/style.css', 'css/fonts/dseg7.css', 'img/logo-mark.png', 'favicon.ico']));
    for (const a of assets.slice(1)) expect(files).toContain(a);
    // The repository's copy stays unstamped.
    expect(fs.readFileSync(path.join(ROOT, 'site/sw.js'), 'utf8')).toContain("'__HP_VERSION__'");
  });

  it('gives the service worker a new version when a file changes', () => {
    const versionOf = (dir) => fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/const VERSION = "([^"]*)";/)[1];
    const again = buildSite(path.join(tmp, 'again'));
    expect(versionOf(again)).toBe(versionOf(site));
    fs.appendFileSync(path.join(again, 'js', 'app.js'), '\n// changed');
    fs.copyFileSync(path.join(ROOT, 'site/sw.js'), path.join(again, 'sw.js'));
    stampServiceWorker(again);
    expect(versionOf(again)).not.toBe(versionOf(site));
  });

  it('lists the page, its scripts, styles and images for the service worker', () => {
    expect(shellAssets('<link rel="icon" href="a.ico"><link href="https://x.test/c.css" rel="stylesheet"><script src="js/a.js"></script><img src="img/b.png"><img src="https://x.test/d.png">'))
      .toEqual(['./', 'a.ico', 'js/a.js', 'img/b.png', ...LATER_ASSETS]);
  });

  it('keeps the files the page loads after it has drawn, and index.html does not list them', () => {
    const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
    expect(LATER_ASSETS).toEqual(expect.arrayContaining(['js/detail.js', 'vendor/sortable.min.js', 'css/fonts/dseg7.css']));
    for (const a of LATER_ASSETS) { expect(localRefs(html)).not.toContain(a); expect(files).toContain(a); }
  });

  it('keeps one font stylesheet per clock font, each reachable from a clock style', () => {
    const onDisk = fs.readdirSync(path.join(ROOT, 'site/css/fonts')).map((f) => `css/fonts/${f}`).sort();
    expect([...FONT_SHEETS].sort()).toEqual(onDisk);
    const app = fs.readFileSync(path.join(ROOT, 'site/js/app.js'), 'utf8');
    for (const sheet of FONT_SHEETS) expect(app).toContain(`'${sheet.slice('css/fonts/'.length, -'.css'.length)}'`); // each is reachable from a clock style
  });

  it('starts a new cache when a font kept on first use changes, without downloading it up front', () => {
    const versionOf = (dir) => fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/const VERSION = "([^"]*)";/)[1];
    expect(LATER_ASSETS).not.toContain('css/fonts/monoton.css');
    const again = buildSite(path.join(tmp, 'fonts'));
    fs.appendFileSync(path.join(again, 'css/fonts/monoton.css'), '\n/* changed */');
    fs.copyFileSync(path.join(ROOT, 'site/sw.js'), path.join(again, 'sw.js'));
    stampServiceWorker(again);
    expect(versionOf(again)).not.toBe(versionOf(site));
  });
  it('starts a new cache when the school art kept on first use changes, without downloading it up front', () => {
    const versionOf = (dir) => fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/const VERSION = "([^"]*)";/)[1];
    expect(shellAssets(fs.readFileSync(path.join(site, 'index.html'), 'utf8'))).not.toContain('js/fx-ncaa/194.js');
    const again = buildSite(path.join(tmp, 'schools'));
    fs.appendFileSync(path.join(again, 'js/fx-ncaa/194.js'), '\n// changed');
    fs.copyFileSync(path.join(ROOT, 'site/sw.js'), path.join(again, 'sw.js'));
    stampServiceWorker(again);
    expect(versionOf(again)).not.toBe(versionOf(site));
  });

  it('rebuilds over an earlier build', () => {
    expect(() => buildSite(site)).not.toThrow();
  });

  it('only picks up local references', () => {
    expect(localRefs('<link href="data:x"><script src="https://x.test/a.js"></script><script src="js/a.js?v=2"></script>'))
      .toEqual(['js/a.js']);
  });

  it('refuses output folders it must not empty', () => {
    expect(() => checkOutDir(ROOT)).toThrow(/contains the repository/);
    expect(() => checkOutDir(path.dirname(ROOT))).toThrow(/contains the repository/);
    expect(() => checkOutDir(path.join(ROOT, 'site'))).toThrow(/website's source/);
    expect(() => checkOutDir(path.join(ROOT, 'site', 'out'))).toThrow(/website's source/);
    const other = path.join(tmp, 'other');
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, 'keep.txt'), 'x');
    expect(() => checkOutDir(other)).toThrow(/isn't empty/);
    fs.writeFileSync(path.join(other, 'index.html'), '<p>another website</p>');
    expect(() => checkOutDir(other)).toThrow(/isn't empty/);
    fs.writeFileSync(path.join(other, 'sw.js'), 'self.addEventListener("install", () => {});');
    expect(() => checkOutDir(other)).toThrow(/isn't empty/);
    expect(() => checkOutDir(path.join(ROOT, '_site'))).not.toThrow();
  });
});

describe('service worker install', () => {
  /** Runs sw.js's install step with every download failing, and returns the caches it deleted. */
  async function failedInstall(existing) {
    const src = fs.readFileSync(path.join(ROOT, 'site/sw.js'), 'utf8').replace("'__HP_VERSION__'", '"v1"').replace("['__HP_ASSETS__']", '["./"]');
    const handlers = {}, deleted = [];
    const caches = { has: async () => existing, open: async () => ({ put: async () => {} }), delete: async (k) => { deleted.push(k); } };
    const self = { addEventListener: (type, fn) => { handlers[type] = fn; }, skipWaiting: async () => {} };
    new Function('self', 'caches', 'fetch', 'Request', src)(self, caches, async () => ({ ok: false, status: 503 }), class {});
    let done;
    handlers.install({ waitUntil: (p) => { done = p; } });
    await expect(done).rejects.toThrow("Couldn't cache");
    return deleted;
  }
  it('takes the fonts kept on use along to the new version', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'site/sw.js'), 'utf8').replace("'__HP_VERSION__'", '"v2"').replace("['__HP_ASSETS__']", '["./","css/fonts/dseg7.css"]');
    const scope = 'https://x.test/';
    const handlers = {}, put = [];
    const old = ['css/fonts/monoton.css', 'css/fonts/dseg7.css', 'js/app.js'].map((p) => ({ url: scope + p }));
    const caches = { has: async () => false, keys: async () => ['homeplate-shell-v1', 'other'], open: async (name) => ({ put: async (p) => { put.push(`${name} ${p}`); }, keys: async () => old }), delete: async () => {} };
    const self = { registration: { scope }, addEventListener: (type, fn) => { handlers[type] = fn; }, skipWaiting: async () => {} };
    new Function('self', 'caches', 'fetch', 'Request', src)(self, caches, async () => ({ ok: true }), class {});
    let done;
    handlers.install({ waitUntil: (p) => { done = p; } });
    await done;
    expect(put.sort()).toEqual(['homeplate-shell-v2 ./', 'homeplate-shell-v2 css/fonts/dseg7.css', 'homeplate-shell-v2 css/fonts/monoton.css']);
  });

  it('removes the cache it made, but never one the active worker may be using', async () => {
    expect(await failedInstall(false)).toEqual(['homeplate-shell-v1']);
    expect(await failedInstall(true)).toEqual([]);
  });
});
