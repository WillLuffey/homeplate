/* What search engines, link previews and browsers read from the page head,
   robots.txt, the sitemap and the extension manifest. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = 'https://homeplate.page/';
const SITE_DIR = path.join(ROOT, 'site');
const read = (f) => fs.readFileSync(path.join(SITE_DIR, f), 'utf8');
const doc = new DOMParser().parseFromString(read('index.html'), 'text/html');
const meta = (sel) => doc.querySelector(`meta[${sel}]`)?.getAttribute('content');
/** A local file for a URL on homeplate.page, or a relative path. */
const localFile = (u) => path.join(SITE_DIR, new URL(u, SITE).pathname);

describe('page head', () => {
  it('has a title and description of a length search results show in full', () => {
    const title = doc.title;
    expect(title).toMatch(/^HomePlate\b/);
    expect(title.length).toBeLessThanOrEqual(60);
    const desc = meta('name="description"');
    expect(desc.length).toBeGreaterThanOrEqual(70);
    expect(desc.length).toBeLessThanOrEqual(160);
  });

  it('says what people search for in the title, description, heading and About text', () => {
    for (const text of [doc.title, meta('name="description"'), doc.querySelector('h1').textContent, doc.querySelector('.about p').textContent]) {
      expect(text).toMatch(/sports homepage/i);
      expect(text).toMatch(/dashboard/i);
    }
  });

  it('names one canonical address', () => {
    const links = doc.querySelectorAll('link[rel="canonical"]');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe(SITE);
  });

  it('has a complete link preview for social sites and chat apps', () => {
    expect(meta('property="og:type"')).toBe('website');
    expect(meta('property="og:url"')).toBe(SITE);
    for (const p of ['og:site_name', 'og:title', 'og:description', 'og:image:alt']) expect(meta(`property="${p}"`), p).toBeTruthy();
    expect(meta('name="twitter:card"')).toBe('summary_large_image');
    for (const n of ['twitter:title', 'twitter:description']) expect(meta(`name="${n}"`), n).toBeTruthy();
    // Both previews use the same image, it exists, and its stated size is its real size.
    const img = meta('property="og:image"');
    expect(img.startsWith(SITE)).toBe(true);
    expect(meta('name="twitter:image"')).toBe(img);
    const png = fs.readFileSync(localFile(img));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([Number(meta('property="og:image:width"')), Number(meta('property="og:image:height"'))]);
  });

  it('has valid structured data that matches the page', () => {
    const blocks = [...doc.querySelectorAll('script[type="application/ld+json"]')];
    expect(blocks).toHaveLength(1);
    const data = JSON.parse(blocks[0].textContent);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('WebApplication');
    expect(data.name).toBe('HomePlate');
    expect(data.url).toBe(SITE);
    expect(data.description).toBeTruthy();
    expect(fs.existsSync(localFile(data.image)), data.image).toBe(true);
  });

  it('links icons that exist', () => {
    const hrefs = [...doc.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')].map((l) => l.getAttribute('href'));
    expect(hrefs.length).toBeGreaterThanOrEqual(3);
    for (const h of hrefs) expect(fs.existsSync(localFile(h)), h).toBe(true);
  });

  it('declares the language, character set and a mobile viewport', () => {
    expect(doc.documentElement.getAttribute('lang')).toBe('en');
    expect(doc.querySelector('meta[charset]').getAttribute('charset').toLowerCase()).toBe('utf-8');
    expect(meta('name="viewport"')).toContain('width=device-width');
    expect(meta('name="viewport"')).toContain('viewport-fit=cover');
    expect(meta('name="theme-color"')).toBe('#0d1117');
  });

  it('includes a skip-to-content link targeting main and explicit button types', () => {
    const skip = doc.querySelector('a.skip-link');
    expect(skip).toBeTruthy();
    expect(skip.getAttribute('href')).toBe('#main');
    expect(doc.querySelector('main#main')?.getAttribute('tabindex')).toBe('-1');
    const missing = [...doc.querySelectorAll('button')].filter((b) => !b.getAttribute('type'));
    expect(missing).toHaveLength(0);
  });
});

describe('robots.txt and the sitemap', () => {
  it('lets search engines in and points them at the sitemap', () => {
    const robots = read('robots.txt');
    // Each block of lines is the rules for the crawlers it names. Only the ones that collect AI training data are shut out.
    const groups = robots.split(/\n\s*\n/).map((g) => ({ agents: [...g.matchAll(/^User-agent: (.+)$/gm)].map((m) => m[1]), rules: g })).filter((g) => g.agents.length);
    const blocked = groups.filter((g) => /^Disallow:/m.test(g.rules)).flatMap((g) => g.agents);
    expect(blocked.sort()).toEqual(['Applebot-Extended', 'CCBot', 'ClaudeBot', 'GPTBot']);
    const open = groups.filter((g) => /^Allow: \/$/m.test(g.rules));
    expect(open.flatMap((g) => g.agents)).toEqual(expect.arrayContaining(['*', 'OAI-SearchBot', 'Claude-SearchBot']));
    for (const g of open) expect(g.rules).toMatch(/^Content-Signal: search=yes, ai-input=yes, ai-train=no$/m);
    expect(robots).toMatch(`Sitemap: ${SITE}sitemap.xml`);
  });

  it('lists the canonical address with a valid date', () => {
    const sm = new DOMParser().parseFromString(read('sitemap.xml'), 'application/xml');
    expect(sm.querySelector('parsererror')).toBeNull();
    expect([...sm.getElementsByTagName('loc')].map((l) => l.textContent)).toEqual([SITE]);
    const mod = sm.getElementsByTagName('lastmod')[0]?.textContent;
    expect(mod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(mod))).toBe(false);
  });
});

describe('extension manifest', () => {
  it('is valid and its icons exist', () => {
    const m = JSON.parse(read('manifest.json'));
    expect(m.manifest_version).toBe(3);
    expect(m.name).toBe('HomePlate');
    expect(m.chrome_url_overrides.newtab).toBe('index.html');
    expect(m.version).toBe(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version);
    for (const f of Object.values(m.icons)) expect(fs.existsSync(path.join(SITE_DIR, f)), f).toBe(true);
  });
});
