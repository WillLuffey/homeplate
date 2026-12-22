/* Tiny static file server for local testing: `npm run serve`, then open
   http://localhost:4173. No dependencies. Set SITE_DIR to serve another
   folder, such as the published build in _site/. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(process.env.SITE_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const PORT = Number(process.env.PORT) || 4173;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // A tab address such as /nhl is the page itself, as on Cloudflare (see wrangler.jsonc).
  const tabRoute = /^\/[a-z0-9-]+$/i.test(urlPath) && !fs.existsSync(path.join(ROOT, urlPath));
  // The built site has a page of its own for some leagues (tools/league-pages.mjs): /nfl is nfl.html, as on Cloudflare.
  const ownPage = tabRoute && fs.existsSync(path.join(ROOT, `${urlPath}.html`));
  const file = path.join(ROOT, ownPage ? `${urlPath}.html` : urlPath === '/' || tabRoute ? 'index.html' : urlPath);
  if (!file.startsWith(ROOT + path.sep) || /[\\/](node_modules|\.git|tests)[\\/]/.test(file.slice(ROOT.length))) {
    res.writeHead(404).end('Not found');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-store' };
    // Cloudflare compresses text for the real site, so the dev server does too: Lighthouse (config/lighthouserc.json) then
    // measures what visitors download, not the uncompressed files.
    // Brotli quality 5: near the size of the default level, in a few ms instead of hundreds.
    if (/^(text\/|application\/json)/.test(type) && /\bbr\b/.test(req.headers['accept-encoding'] || '')) { data = zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); headers['Content-Encoding'] = 'br'; headers.Vary = 'Accept-Encoding'; }
    res.writeHead(200, headers);
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`HomePlate at http://localhost:${PORT}`));
