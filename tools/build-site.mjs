/* Copies only the files the web page needs into a folder for Cloudflare
   (default: _site/). Tests, tooling, node_modules and the extension manifest
   stay out. Fails if index.html points at a local file that wasn't copied.

   Usage: node tools/build-site.mjs [outDir] */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeLeaguePages } from './league-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** The website's own files. The license files are published too, but stay at the repository root. */
const SITE = path.join(ROOT, 'site');
export const ROOT_FILES = ['LICENSE', 'licenses'];

/** Everything the hosted page serves, relative to site/ (or the repo root for ROOT_FILES). */
export const SITE_FILES = ['index.html', 'site.webmanifest', 'sw.js', '_headers', '_redirects', 'LICENSE', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'css', 'js', 'img', 'vendor', 'licenses'];

/** Local files that index.html loads (stylesheets and scripts). */
export function localRefs(html) {
  const refs = [];
  for (const m of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const ref = m[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) continue; // data:, https:, protocol-relative, anchors
    refs.push(ref.split(/[?#]/)[0]);
  }
  return refs;
}

/** Local images the page shows from its HTML (the header mark). */
export function localImages(html) {
  return [...html.matchAll(/<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/gi)]
    .map((m) => m[1]).filter((ref) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)).map((ref) => ref.split(/[?#]/)[0]);
}

/** Files the page loads after it has drawn (js/app.js adds them), so index.html doesn't list them; the
    service worker still keeps them so the page works offline. */
const sheets = (keys) => keys.map((k) => `css/fonts/${k}.css`);
/** The service worker downloads these up front. The rest of the clock fonts it keeps once the page has loaded one (see sw.js),
    so a visitor who never picks a new style or opens the picker doesn't download them. */
const KEPT_FONTS = sheets(['bebas', 'shoulders', 'dseg7', 'orbitron', 'playfair']);
export const FONT_SHEETS = [...KEPT_FONTS, ...sheets(['graduate', 'pacifico', 'racing', 'tiltneon', 'monoton', 'limelight', 'pressstart', 'vt323'])];
export const LATER_ASSETS = [...KEPT_FONTS, 'js/detail.js', 'js/search.js', 'js/events.js', 'js/alerts.js', 'js/celebrate.js', 'js/fx-teams.js', 'js/fx-kit.js', 'js/fx-nfl.js', 'js/fx-nba.js', 'js/fx-mlb.js', 'js/fx-mls.js', 'js/fx-ncaa.js', 'img/fx/cannon.svg', 'vendor/sortable.min.js', 'vendor/qrcode.js'];

/** The files the service worker keeps for the page to open offline and instantly: the page
    itself ('./'), and every stylesheet, script, icon and image index.html loads. */
export function shellAssets(html) {
  return ['./', ...new Set([...localRefs(html), ...localImages(html), ...LATER_ASSETS])];
}

/** A comment that must travel with the code. */
const KEEP_COMMENT = /^\/\*!|licen[sc]e|@preserve|copyright|spdx/i;

/** Takes out the comments that stand on lines of their own, which is most of what the browser would otherwise download.
    Comments after code stay, and so does any that names a license. Line-based on purpose, so the build needs no
    dependencies; tests/unit/site.test.mjs checks that every published script still has the same tokens as its source. */
export function stripComments(src, js) {
  const drop = (comment) => (KEEP_COMMENT.test(comment.trim()) ? comment : '');
  const out = src.replace(/^[ \t]*\/\*(?:(?!\*\/)[\s\S])*\*\/[ \t]*\r?\n/gm, drop);
  return js ? out.replace(/^[ \t]*\/\/.*\r?\n/gm, drop) : out;
}

/** Strips the comments from the app's own scripts and stylesheet in out/ (vendor/ and licenses/ are left as they are). */
function stripPublished(out) {
  const files = fs.readdirSync(path.join(out, 'js'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join('js', f));
  for (const rel of [...files, path.join('css', 'style.css')]) {
    const file = path.join(out, rel);
    fs.writeFileSync(file, stripComments(fs.readFileSync(file, 'utf8'), rel.endsWith('.js')));
  }
}

/** Each school's own celebration art, one file per school, kept once the page has loaded it. */
export function schoolArt(site) {
  const dir = path.join(site, 'js', 'fx-ncaa');
  return fs.existsSync(dir) ? fs.readdirSync(dir).sort().map((f) => `js/fx-ncaa/${f}`) : [];
}

/** Writes the asset list and a version (a hash of every listed file) into out/sw.js. */
export function stampServiceWorker(out) {
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const assets = shellAssets(html);
  const hash = crypto.createHash('sha256');
  // Fonts and schools' art kept on first use aren't downloaded up front, but a change to one must still start a new cache.
  for (const a of [...assets, ...FONT_SHEETS.filter((f) => !assets.includes(f)), ...schoolArt(out)]) {
    hash.update(a + '\0');
    hash.update(fs.readFileSync(path.join(out, a === './' ? 'index.html' : a)));
  }
  const version = hash.digest('hex').slice(0, 16);
  const file = path.join(out, 'sw.js');
  const src = fs.readFileSync(file, 'utf8');
  if (!src.includes("'__HP_VERSION__'") || !src.includes("['__HP_ASSETS__']")) throw new Error('sw.js is missing its version or asset placeholders');
  fs.writeFileSync(file, src.replace("'__HP_VERSION__'", JSON.stringify(version)).replace("['__HP_ASSETS__']", JSON.stringify(assets)));
  return { version, assets };
}

/** Throws unless outDir is safe to empty: not the repo or a folder that holds
    it, not site/ or a folder inside it, and either missing, empty, or an earlier build (has HomePlate's service worker). */
export function checkOutDir(outDir) {
  const out = path.resolve(outDir);
  const rel = path.relative(out, ROOT);
  if (!(rel === '..' || rel.startsWith('..' + path.sep))) throw new Error(`Refusing to build into ${out}: it contains the repository`);
  // site/ has an index.html, so it would otherwise pass as an earlier build.
  const fromSite = path.relative(SITE, out);
  if (!(fromSite === '..' || fromSite.startsWith('..' + path.sep) || path.isAbsolute(fromSite))) {
    throw new Error(`Refusing to build into ${out}: it is the website's source`);
  }
  // index.html alone is any website; only an earlier build has this service worker.
  const sw = path.join(out, 'sw.js');
  if (fs.existsSync(out) && fs.readdirSync(out).length && !(fs.existsSync(sw) && fs.readFileSync(sw, 'utf8').includes('homeplate-shell-'))) {
    throw new Error(`Refusing to build into ${out}: it isn't empty and isn't an earlier build`);
  }
  return out;
}

export function buildSite(outDir = path.join(ROOT, '_site')) {
  const out = checkOutDir(outDir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const entry of SITE_FILES) {
    fs.cpSync(path.join(ROOT_FILES.includes(entry) ? ROOT : SITE, entry), path.join(out, entry), { recursive: true });
  }
  stripPublished(out);
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const missing = [...localRefs(html), ...localImages(html)].filter((ref) => !fs.existsSync(path.join(out, ref)));
  if (missing.length) throw new Error(`index.html loads files missing from the site: ${missing.join(', ')}`);
  writeLeaguePages(out);
  stampServiceWorker(out);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = buildSite(process.argv[2]);
  console.log(`Site built in ${path.relative(process.cwd(), out) || '.'}`);
}
