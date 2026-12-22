/* Tiny static file server for local testing: `npm run serve`, then open
   http://localhost:4173. No dependencies. Set SITE_DIR to serve another
   folder, such as the published build in _site/. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { fileFor } from './serve-path.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(process.env.SITE_DIR || path.join(REPO, 'site'));
const PORT = Number(process.env.PORT) || 4173;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

const safeReal = (p) => { try { return fs.realpathSync(p); } catch (e) { return null; } };
const ROOT_REAL = safeReal(ROOT) || ROOT;
const REPO_REAL = safeReal(REPO) || REPO;

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname); }
  catch (e) { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }).end('Bad request'); return; }
  const useRepo = !process.env.SITE_DIR;
  const file = fileFor(urlPath, { root: ROOT, repo: useRepo ? REPO : null, exists: fs.existsSync });
  if (!file) {
    res.writeHead(404, { 'X-Content-Type-Options': 'nosniff' }).end('Not found');
    return;
  }
  const real = safeReal(file);
  const inRoot = !!real && real.startsWith(ROOT_REAL + path.sep);
  const inLicenses = useRepo && !!real && (real === path.join(REPO_REAL, 'LICENSE') || real.startsWith(path.join(REPO_REAL, 'licenses') + path.sep));
  if (!inRoot && !inLicenses) {
    res.writeHead(404, { 'X-Content-Type-Options': 'nosniff' }).end('Not found');
    return;
  }
  fs.readFile(real, (err, data) => {
    if (err) { res.writeHead(404, { 'X-Content-Type-Options': 'nosniff' }).end('Not found'); return; }
    const type = TYPES[path.extname(real).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
    // Cloudflare compresses text for the real site, so the dev server does too: Lighthouse (config/lighthouserc.json) then
    // measures what visitors download, not the uncompressed files.
    // Brotli quality 5: near the size of the default level, in a few ms instead of hundreds.
    if (/^(text\/|application\/(json|manifest\+json|xml))/.test(type) && /\bbr\b/.test(req.headers['accept-encoding'] || '')) { data = zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); headers['Content-Encoding'] = 'br'; headers.Vary = 'Accept-Encoding'; }
    res.writeHead(200, headers);
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`HomePlate at http://localhost:${PORT}`));
