/* Which file the dev server (tools/serve.mjs) answers a path with, kept apart so the rules can be tested
   with Windows paths on any system. */
import path from 'node:path';

/**
 * The file for a decoded URL path, or null when the path must not be served. The published site also has the
 * license files, which live above site/ in the repository: with `repo` set, those are read from there, and
 * nothing else is.
 */
export function fileFor(urlPath, { root, repo, exists, p = path }) {
  const license = !!repo && /^\/(LICENSE$|licenses\/)/.test(path.posix.normalize(urlPath));
  const base = p.resolve(license ? repo : root);
  // A tab address such as /nhl is the page itself, as on Cloudflare (see wrangler.jsonc).
  const tabRoute = /^\/[a-z0-9-]+$/i.test(urlPath) && !exists(p.join(base, urlPath));
  // The built site has a page of its own for some leagues (tools/league-pages.mjs): /nfl is nfl.html, as on Cloudflare.
  const ownPage = tabRoute && exists(p.join(base, `${urlPath}.html`));
  const file = p.join(base, ownPage ? `${urlPath}.html` : urlPath === '/' || tabRoute ? 'index.html' : urlPath);
  if (!file.startsWith(base + p.sep) || /[\\/](node_modules|\.git|tests)([\\/]|$)/i.test(file.slice(base.length))) return null;
  // On Windows a backslash also separates folders, so check where a license address actually ended up.
  if (license && file !== p.join(base, 'LICENSE') && !file.startsWith(p.join(base, 'licenses') + p.sep)) return null;
  return file;
}
