/* Stand-in team logos for the README pictures. Real logos belong to the teams, so each team gets a plain badge of our own:
   its initials on a simple shape in its colors. Nothing is downloaded and no image file is kept. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const sandbox = { window: {} };
sandbox.HP = sandbox.window.HP = {};
vm.runInNewContext(readFileSync(new URL('../site/js/data/teams.js', import.meta.url), 'utf8'), sandbox);
const TEAMS = new Map(Object.values(sandbox.HP.TEAMDATA).flat().map(([, abbr, , , color, alt, logo]) => [logo, { abbr, color, alt }]));

const SHAPES = [
  '<circle cx="50" cy="50" r="45"/>',
  '<path d="M50 4 91 17v31c0 25-17 40-41 48C26 88 9 73 9 48V17z"/>',
  '<path d="M50 3 91 26.5v47L50 97 9 73.5v-47z"/>',
  '<rect x="8" y="8" width="84" height="84" rx="22"/>',
];
const luminance = (hex) => [0, 2, 4].reduce((t, i, k) => t + [0.2126, 0.7152, 0.0722][k] * (parseInt(hex.slice(i, i + 2), 16) / 255), 0);

/** An SVG badge for an ESPN team logo address (the dark-background variant too), or null for any other address. */
export function badgeFor(url) {
  const found = /\/i\/teamlogos\/([a-z]+)\/500(?:-dark)?\/([^/?&]+\.png)/.exec(url);
  const team = found && TEAMS.get(`${found[1]}/500/${found[2]}`);
  if (!team) return null;
  const fill = team.color || '334155';
  const light = luminance(fill) > 0.6;
  // The team's second color trims the badge when it stands out from the first; otherwise white or near-black does.
  const trim = team.alt && Math.abs(luminance(team.alt) - luminance(fill)) > 0.25 ? team.alt : light ? '111827' : 'ffffff';
  const abbr = team.abbr.slice(0, 4);
  const text = abbr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const shape = SHAPES[[...abbr].reduce((t, c) => t + c.charCodeAt(0), 0) % SHAPES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="500" height="500"><g fill="#${fill}" stroke="#${trim}" stroke-width="6">${shape}</g>`
    + `<text x="50" y="51" fill="#${light ? '111827' : 'ffffff'}" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${abbr.length > 3 ? 24 : 30}" text-anchor="middle" dominant-baseline="central">${text}</text></svg>`;
}
