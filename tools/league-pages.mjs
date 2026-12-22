/* One page per major league for search engines: _site/nfl.html is served at /nfl and is the same
   app, with its own title, description, canonical address, heading and "About" text. A tab address
   without a page here (/laliga) still gets index.html. Only these leagues have one: each needs copy
   that says something true and particular about it, or search engines treat the set as duplicates.
   Used by tools/build-site.mjs, which writes them and lists them in the sitemap. */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://homeplate.page/';

export const LEAGUE_PAGES = [
  { id: 'nfl', name: 'NFL', title: 'NFL Scores, Schedule and Standings',
    desc: "Live NFL scores, this week's schedule, standings and news on one free page, with your teams first. No sign-up.",
    about: ["Follow the NFL from your home page or new tab: live scores, kickoff times, TV listings and betting lines, with your teams' games first.",
      'Standings mark the teams in a playoff spot, and each game page has the box score, scoring, team stats and a win probability line.'] },
  { id: 'nba', name: 'NBA', title: 'NBA Scores, Schedule and Standings',
    desc: "Live NBA scores, tonight's schedule, standings and player stats on one free page, with your teams first. No sign-up.",
    about: ["See tonight's NBA games, live scores and TV listings as soon as you open your browser, with your teams first.",
      'Follow players to keep their season stats in view. Game pages have the box score, shot maps and a win probability line.'] },
  { id: 'mlb', name: 'MLB', title: 'MLB Scores, Schedule and Standings',
    desc: "Live MLB scores, today's schedule, division standings and news on one free page, with your teams first. No sign-up.",
    about: ["Keep the day's MLB games on your home page: line scores, first pitch times, TV listings and your team's recent form.",
      'Standings cover every division, and game pages have the box score, scoring and a win probability line.'] },
  { id: 'nhl', name: 'NHL', title: 'NHL Scores, Schedule and Standings',
    desc: "Live NHL scores, tonight's schedule, standings and power play notes on one free page, with your teams first. No sign-up.",
    about: ["Track tonight's NHL games from your home page or new tab, with goal celebrations and power play notes for your teams.",
      'Standings show points percentage, and game pages have shot maps, three stars and the full box score.'] },
  { id: 'wnba', name: 'WNBA', title: 'WNBA Scores, Schedule and Standings',
    desc: 'Live WNBA scores, schedule, standings and news on one free page you can set as your home page. No sign-up.',
    about: ['Put the WNBA on your home page: live scores, tip-off times, standings and news for the teams and players you follow.',
      'Team pages have the schedule, results, roster and leaders.'] },
  { id: 'ncaaf', name: 'College Football', title: 'College Football Scores and Rankings',
    desc: 'Live college football scores, the Top 25 rankings, schedules and conference standings on one free page. No sign-up.',
    about: ["Follow college football from your browser's home page: live scores and kickoff times, with your schools first.",
      'Filter to the Top 25, check the polls in the rankings, and see conference standings.'] },
  { id: 'ncaam', name: "Men's College Basketball", title: "Men's College Basketball Scores",
    desc: "Live men's college basketball scores, Top 25 rankings, schedules and conference standings on one free page. No sign-up.",
    about: ["See men's college basketball scores by the day on your home page or new tab, with your schools first.",
      'The Top 25 filter, poll rankings and conference standings help sort out a crowded night.'] },
  { id: 'ncaaw', name: "Women's College Basketball", title: "Women's College Basketball Scores",
    desc: "Live women's college basketball scores, Top 25 rankings, schedules and conference standings on one free page.",
    about: ["Keep women's college basketball on your home page or new tab: live scores and tip-off times, with your schools first.",
      'Check the Top 25, the poll rankings and each conference standings table.'] },
  { id: 'mls', name: 'MLS', title: 'MLS Scores, Schedule and Standings',
    desc: 'Live MLS scores, match schedule, standings and club news on one free page you can set as your home page. No sign-up.',
    about: ['Follow Major League Soccer from your home page: live match scores, kickoff times in your time zone, standings and news.',
      'Pick your clubs and their matches and results come first.'] },
  { id: 'epl', name: 'Premier League', title: 'Premier League Scores and Table',
    desc: 'Live Premier League scores, fixtures in your time zone, the table and club news on one free page. No sign-up.',
    about: ['Open your browser to Premier League scores and fixtures, with kickoff times in your own time zone.',
      "Pick your club to put its matches, results, table position and news up front."] },
  { id: 'ucl', name: 'Champions League', title: 'Champions League Scores and Fixtures',
    desc: 'Live Champions League scores, fixtures in your time zone, standings and news on one free page. No sign-up.',
    about: ['Follow Champions League match nights from your home page or new tab: live scores, fixtures in your time zone and standings.',
      'Follow a club here and in its domestic league, and both show up together on My Teams.'] },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Replaces the one match of `re`, and fails the build if index.html no longer has it. */
function swap(html, re, to) {
  if (!re.test(html)) throw new Error(`index.html has nothing to replace for ${re}`);
  return html.replace(re, to);
}

/** The league's page, made from index.html. */
export function leaguePage(html, page) {
  const title = `${page.title} · HomePlate`;
  const url = SITE + page.id;
  // Already HTML text, so only the quote that would end the attribute needs replacing.
  const attr = (re) => html.match(re)?.[1].replace(/"/g, '&quot;');
  const homeTitle = attr(/<title>([^<]*)<\/title>/);
  const homeH1 = attr(/<h1 class="sr-only">([^<]*)<\/h1>/);
  let out = swap(html, /<html lang="en"/, () => `<html lang="en" data-league="${page.id}" data-home-title="${homeTitle}" data-home-h1="${homeH1}"`);
  out = swap(out, /<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  out = swap(out, /(<link rel="canonical" href=")[^"]*/, (m, a) => a + url);
  out = swap(out, /(<meta property="og:url" content=")[^"]*/, (m, a) => a + url);
  for (const key of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    out = swap(out, new RegExp(`(<meta ${key} content=")[^"]*`), (m, a) => a + esc(page.desc));
  }
  for (const key of ['property="og:title"', 'name="twitter:title"']) {
    out = swap(out, new RegExp(`(<meta ${key} content=")[^"]*`), (m, a) => a + esc(title));
  }
  out = swap(out, /<h1 class="sr-only">[^<]*<\/h1>/, () => `<h1 class="sr-only">${esc(page.title)}</h1>`);
  // The home page's list of sports stays, so every league page links to the others.
  out = swap(out, /(<h2 id="about-h">)[\s\S]*?(<p class="about-sports">)/, (m, h2, sports) => `${h2}${esc(page.name)} on HomePlate</h2>\n`
    + page.about.map((p) => `    <p>${esc(p)}</p>\n`).join('')
    + `    <p>HomePlate is free, with no account and no tracking: your teams and settings stay in this browser. <a href="/#home" data-act="sport-link" data-v="home">See every sport on the dashboard</a>.</p>\n    ${sports}`);
  return out;
}

/** Writes the league pages into the built site and adds them to its sitemap. */
export function writeLeaguePages(out) {
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  for (const page of LEAGUE_PAGES) fs.writeFileSync(path.join(out, `${page.id}.html`), leaguePage(html, page));
  const file = path.join(out, 'sitemap.xml');
  const sitemap = fs.readFileSync(file, 'utf8');
  const lastmod = sitemap.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1];
  if (!lastmod) throw new Error('sitemap.xml has no lastmod date for the league pages to take');
  const entries = LEAGUE_PAGES.map((p) => `  <url>\n    <loc>${SITE}${p.id}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>\n`).join('');
  fs.writeFileSync(file, swap(sitemap, /<\/urlset>/, () => `${entries}</urlset>`));
}
