/* Install-as-app and home page help: browser detection, the web app manifest and the settings default. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadHP, ALL_FILES } from './load.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE_DIR = path.join(ROOT, 'site');
const read = (f) => fs.readFileSync(path.join(SITE_DIR, f), 'utf8');
const UA = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0',
  safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  opera: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 OPR/111.0.0.0',
};

describe('browser detection', () => {
  const HP = loadHP({ files: [...ALL_FILES, 'js/install.js'] });
  const d = (userAgent, extra = {}) => HP.install.detectBrowser({ userAgent, ...extra });
  it('tells the major browsers apart', () => {
    expect(d(UA.chrome)).toBe('chrome');
    expect(d(UA.edge)).toBe('edge');
    expect(d(UA.firefox)).toBe('firefox');
    expect(d(UA.safari)).toBe('safari');
    expect(d(UA.chrome, { brave: { isBrave() {} } })).toBe('brave');
    expect(d(UA.opera)).toBe('other');
    expect(d('')).toBe('other');
  });
  it('spots iPhones and iPads, whatever the browser', () => {
    expect(HP.install.isIOS({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 CriOS/126.0 Mobile/15E148 Safari/604.1' })).toBe(true);
    expect(HP.install.isIOS({ userAgent: UA.safari, platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true); // iPadOS asks for the desktop site
    expect(HP.install.isIOS({ userAgent: UA.safari, platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false);
  });
  it('has home page steps and install help for every browser it names', () => {
    for (const b of [...HP.install.ORDER, 'other']) {
      expect(HP.install.HOME_STEPS[b].length).toBeGreaterThan(1);
      expect(HP.install.INSTALL_STEPS[b]).toBeTruthy();
      expect(HP.install.HOME_STEPS[b].join(' ')).toContain('{url}');
    }
  });
  it('offers nothing to install until the browser makes the offer, and adjusts Chrome copy', async () => {
    expect(HP.install.canPrompt()).toBe(false);
    expect(HP.install.installStep('chrome')).not.toContain('button above');
    expect(await HP.install.prompt()).toBe('unavailable');
    HP.install.listen();
    HP.install.listen(); // idempotent
    let prompted = 0;
    const ev = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt() { prompted++; }, userChoice: Promise.resolve({ outcome: 'accepted' }) });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(HP.install.canPrompt()).toBe(true);
    expect(HP.install.installStep('chrome')).toContain('button above');
    expect(await HP.install.prompt()).toBe('accepted');
    expect(prompted).toBe(1);
    expect(HP.install.canPrompt()).toBe(false); // the offer works once
    const bad = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => { throw new Error('blocked'); }, userChoice: Promise.resolve({ outcome: 'accepted' }) });
    window.dispatchEvent(bad);
    expect(await HP.install.prompt()).toBe('dismissed');
  });
});

describe('web app manifest', () => {
  const m = JSON.parse(read('site.webmanifest'));
  it('meets the install criteria', () => {
    expect(m.name).toBeTruthy();
    expect(m.short_name).toBe('HomePlate');
    expect(m.start_url).toBe('/');
    expect(m.display).toBe('standalone');
    expect(m.background_color).toBe('#0d1117');
    expect(m.theme_color).toBe('#0d1117');
    const sizes = m.icons.map((i) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(m.icons.some((i) => i.purpose === 'maskable' && i.sizes === '512x512')).toBe(true);
    for (const i of m.icons) expect(fs.existsSync(path.join(SITE_DIR, i.src)), i.src).toBe(true);
  });
  it('is linked from the page, asks for nothing and is not the extension manifest', () => {
    expect(read('index.html')).toContain('<link rel="manifest" href="site.webmanifest">');
    expect(m.permissions).toBeUndefined();
    expect(m.manifest_version).toBeUndefined();
  });
  it('is published and kept by the service worker', async () => {
    const { buildSite } = await import('../../tools/build-site.mjs');
    const os = await import('node:os');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'homeplate-pwa-'));
    try {
      const out = buildSite(path.join(tmp, 'site'));
      expect(fs.existsSync(path.join(out, 'site.webmanifest'))).toBe(true);
      expect(read('_headers')).toMatch(/\/site\.webmanifest\s+Content-Type: application\/manifest\+json/);
      const sw = fs.readFileSync(path.join(out, 'sw.js'), 'utf8');
      expect(sw).toContain('site.webmanifest');
      expect(sw).toContain('js/install.js');
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  });
});
