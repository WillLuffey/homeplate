/* Copies only the files the web page needs into a folder for Cloudflare
   (default: _site/). Tests, tooling, node_modules and the extension manifest
   stay out. Fails if index.html points at a local file that wasn't copied.

   Usage: node tools/build-site.mjs [outDir] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Everything the hosted page serves, relative to the repo root. */
export const SITE_FILES = ['index.html', '_headers', 'LICENSE', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'css', 'js', 'img', 'vendor', 'licenses'];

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

/** Throws unless outDir is safe to empty: not the repo or a folder that holds
    it, and either missing, empty, or an earlier build (has index.html). */
export function checkOutDir(outDir) {
  const out = path.resolve(outDir);
  const rel = path.relative(out, ROOT);
  if (!(rel === '..' || rel.startsWith('..' + path.sep))) throw new Error(`Refusing to build into ${out}: it contains the repository`);
  if (fs.existsSync(out) && fs.readdirSync(out).length && !fs.existsSync(path.join(out, 'index.html'))) {
    throw new Error(`Refusing to build into ${out}: it isn't empty and isn't an earlier build`);
  }
  return out;
}

export function buildSite(outDir = path.join(ROOT, '_site')) {
  const out = checkOutDir(outDir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const entry of SITE_FILES) {
    fs.cpSync(path.join(ROOT, entry), path.join(out, entry), { recursive: true });
  }
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const missing = localRefs(html).filter((ref) => !fs.existsSync(path.join(out, ref)));
  if (missing.length) throw new Error(`index.html loads files missing from the site: ${missing.join(', ')}`);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = buildSite(process.argv[2]);
  console.log(`Site built in ${path.relative(process.cwd(), out) || '.'}`);
}
