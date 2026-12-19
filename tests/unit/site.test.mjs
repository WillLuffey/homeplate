import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { buildSite, checkOutDir, localRefs } from '../../tools/build-site.mjs';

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

  it('ships the license and third-party notices', () => {
    expect(files).toContain('LICENSE');
    expect(files).toContain('_headers');
    expect(files).toContain('licenses/SORTABLEJS-LICENSE.txt');
  });

  it('ships the logo, icons and search engine files', () => {
    for (const f of ['favicon.ico', 'robots.txt', 'sitemap.xml', 'img/logo.png', 'img/logo-mark.png', 'img/og-image.png', 'img/icon-192.png', 'img/apple-touch-icon.png']) {
      expect(files).toContain(f);
    }
    expect(files.some((f) => f.startsWith('brand/'))).toBe(false);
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
    for (const name of ['tests', 'tools', 'node_modules', 'fonts', 'package.json', 'manifest.json', 'README.md', '.github']) {
      expect(top.has(name)).toBe(false);
    }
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
    const other = path.join(tmp, 'other');
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, 'keep.txt'), 'x');
    expect(() => checkOutDir(other)).toThrow(/isn't empty/);
    expect(() => checkOutDir(path.join(ROOT, '_site'))).not.toThrow();
  });
});
