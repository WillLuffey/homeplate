/* The per-league pages the site build makes for search engines (tools/league-pages.mjs). */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { buildSite } from '../../tools/build-site.mjs';
import { LEAGUE_PAGES, leaguePage } from '../../tools/league-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-leagues-'));
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));
const parse = (html) => new DOMParser().parseFromString(html, 'text/html');
const source = fs.readFileSync(path.join(ROOT, 'site/index.html'), 'utf8');

describe('league pages', () => {
  const site = buildSite(path.join(tmp, 'site'));
  const pages = LEAGUE_PAGES.map((p) => ({ ...p, doc: parse(fs.readFileSync(path.join(site, `${p.id}.html`), 'utf8')) }));

  it('are for leagues the app has', () => {
    const espn = fs.readFileSync(path.join(ROOT, 'site/js/leagues/espn.js'), 'utf8');
    for (const p of LEAGUE_PAGES) expect(espn, p.id).toContain(`id: '${p.id}'`);
  });

  it('each name their own address, title, description and heading', () => {
    for (const { id, doc } of pages) {
      const url = `https://homeplate.page/${id}`;
      const meta = (sel) => doc.querySelector(`meta[${sel}]`).getAttribute('content');
      expect(doc.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(url);
      expect(meta('property="og:url"')).toBe(url);
      expect(doc.title.length, doc.title).toBeLessThanOrEqual(60);
      expect(meta('property="og:title"')).toBe(doc.title);
      const desc = meta('name="description"');
      expect(desc.length, desc).toBeGreaterThanOrEqual(70);
      expect(desc.length, desc).toBeLessThanOrEqual(160);
      expect(meta('property="og:description"')).toBe(desc);
      expect(doc.querySelectorAll('h1')).toHaveLength(1);
    }
    for (const get of [(d) => d.title, (d) => d.querySelector('h1').textContent, (d) => d.querySelector('meta[name="description"]').content, (d) => d.querySelector('.about').textContent]) {
      expect(new Set(pages.map((p) => get(p.doc))).size).toBe(pages.length);
    }
  });

  it('keep the home title and heading for when another tab is opened', () => {
    const home = parse(source);
    for (const { id, doc } of pages) {
      expect(doc.documentElement.dataset.league).toBe(id);
      expect(doc.documentElement.dataset.homeTitle).toBe(home.title);
      expect(doc.documentElement.dataset.homeH1).toBe(home.querySelector('h1').textContent);
    }
  });

  it('are all linked from the home page and each other, and listed in the sitemap', () => {
    const ids = LEAGUE_PAGES.map((p) => p.id);
    for (const doc of [parse(source), ...pages.map((p) => p.doc)]) {
      expect([...doc.querySelectorAll('.about-sports a')].map((a) => a.getAttribute('href'))).toEqual(ids.map((id) => `/${id}`));
    }
    const sm = new DOMParser().parseFromString(fs.readFileSync(path.join(site, 'sitemap.xml'), 'utf8'), 'application/xml');
    expect([...sm.getElementsByTagName('loc')].map((l) => l.textContent)).toEqual(['', ...ids].map((id) => `https://homeplate.page/${id}`));
  });

  it('fail the build when index.html no longer has what they replace', () => {
    expect(() => leaguePage(source.replace('rel="canonical"', 'rel="x"'), LEAGUE_PAGES[0])).toThrow(/canonical/);
  });
});
