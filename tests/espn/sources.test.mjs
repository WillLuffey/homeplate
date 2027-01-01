/* The other real data sources, checked through the app's own code like the ESPN feeds in feeds.test.mjs: Formula 1
   and player search (ESPN), weather (Open-Meteo), MLB's Stats API and the CBS Sports news feed. Every other test
   answers these from fakes, so without this a change on their side would first be seen by a visitor.

   Run: npm run test:espn (needs the network). GitHub Actions runs it daily. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadHP } from '../unit/load.mjs';

let HP;
beforeAll(() => { HP = loadHP({ settings: { newsCbs: true } }); });

/** The app reads these from a web page, so each host must still allow one to. */
async function expectOpenToWebPages(url) {
  const res = await fetch(url, { headers: { origin: 'https://homeplate.page' }, signal: AbortSignal.timeout(30000) });
  expect(res.status, url).toBe(200);
  expect(['*', 'https://homeplate.page'], `${url} CORS header`).toContain(res.headers.get('access-control-allow-origin'));
}

describe('Formula 1', () => {
  it('has a calendar with named, dated races', async () => {
    const season = await HP.f1.season();
    expect(season.season).toBeGreaterThan(2000);
    expect(season.races.length).toBeGreaterThan(0);
    expect(season.races.filter((r) => !r.name || !r.start || !r.circuit)).toEqual([]);
  });

  it('has both championships, with points and each weekend\'s scores once the season has started', async () => {
    const [season, drivers, teams] = await Promise.all([HP.f1.season(), HP.f1.drivers(), HP.f1.teams()]);
    if (!season.last) return; // before the first race there may be no table yet
    expect(drivers.length).toBeGreaterThan(10);
    expect(teams.length).toBeGreaterThan(5);
    expect(drivers.some((d) => d.points > 0 && Object.keys(d.gp).length > 0)).toBe(true);
  });
});

describe('player search', () => {
  it('finds a well known player', async () => {
    const found = await HP.findPlayers('LeBron James');
    expect(found.fuzzy).toBe(false);
    expect(found.filter((p) => p.lg === 'nba' && p.id && p.name === 'LeBron James')).toHaveLength(1);
  });

  it('can still be narrowed to a sport and a league, as the search over everything does', async () => {
    const hockey = await HP.findPlayers('smith', 40, undefined, ['nhl']);
    expect(hockey.length).toBeGreaterThan(5); // ESPN's own narrowing: asked across every sport, only a handful are hockey players
    expect(hockey.every((p) => p.lg === 'nhl')).toBe(true);
  });

  it.each([['golf', 'Scottie Scheffler'], ['tennis', 'Carlos Alcaraz'], ['ufc', 'Islam Makhachev'], ['nascar', 'Kyle Larson']])('finds a %s athlete under its tab', async (tab, name) => {
    const found = await HP.findPlayers(name, 20, undefined, [tab]);
    expect(found.filter((p) => p.lg === tab && p.name === name && p.id).length).toBeGreaterThan(0);
  });

  it('is still open to web pages', async () => {
    await expectOpenToWebPages('https://site.web.api.espn.com/apis/common/v3/search?query=james&limit=5&type=player');
  });
});

describe('Open-Meteo', () => {
  it('finds a city and forecasts it', async () => {
    const [place] = await HP.weather.search('Columbus');
    expect(place).toMatchObject({ name: 'Columbus' });
    const f = await HP.weather.forecast(place);
    expect(f.tz).toContain('/');
    expect(f.days).toHaveLength(5);
    expect([f.current.temp, f.current.feels, f.current.code, f.current.wind].filter((v) => v === null)).toEqual([]);
  });

  it('is still open to web pages', async () => {
    await expectOpenToWebPages('https://geocoding-api.open-meteo.com/v1/search?name=Columbus&count=1');
    await expectOpenToWebPages('https://api.open-meteo.com/v1/forecast?latitude=39.96&longitude=-83&current=temperature_2m');
  });
});

describe('MLB Stats API', () => {
  const API = 'https://statsapi.mlb.com/api/v1';

  it.each([['hitting', /^wRC\+ /], ['pitching', /^FIP /]])('has %s WAR leaders', async (group, line) => {
    const { rows } = await HP.mlb.war(group);
    expect(rows.length).toBeGreaterThan(5);
    for (const r of rows) expect(r.line).toMatch(line);
  });

  it('matches a game and has where each ball landed', async () => {
    // The last World Series that has been played: there is always one, in season or out.
    const year = new Date().getFullYear() - 1;
    const j = await HP.fetchJSON(`${API}/schedule?sportId=1&season=${year}&gameType=W`, 30000);
    const x = j.dates.flatMap((d) => d.games)[0];
    const hits = await HP.mlb.hits({ id: 'live-check', state: 'post', date: x.gameDate, home: { name: x.teams.home.team.name }, away: { name: x.teams.away.team.name } });
    expect(hits, 'the game was matched in the schedule').not.toBeNull();
    expect(hits.home.length).toBeGreaterThan(5);
    expect(hits.away.length).toBeGreaterThan(5);
    expect([...hits.home, ...hits.away].some((h) => h.ev > 0 && h.dist > 0 && h.who)).toBe(true);
  });

  it('is still open to web pages', async () => {
    await expectOpenToWebPages(`${API}/schedule?sportId=1`);
  });
});

describe('CBS Sports news', () => {
  it.each(['nfl', 'nba', 'mlb', 'nhl', 'ncaaf', 'ncaam', 'wnba', 'epl'])('%s: the feed has stories with headlines, links and pictures', async (lg) => {
    const res = await fetch(`https://www.cbssports.com/rss/headlines/${{ ncaaf: 'college-football', ncaam: 'college-basketball', epl: 'soccer' }[lg] || lg}/`, { signal: AbortSignal.timeout(30000) });
    const items = HP.parseFeed(await res.text(), /(^|\.)cbssports\.com$/);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((a) => a.image)).toBe(true);
  });

  it('loads through the app, and is still open to web pages', async () => {
    expect((await HP.externalNews('cbs', 'nfl')).length).toBeGreaterThan(0);
    await expectOpenToWebPages('https://www.cbssports.com/rss/headlines/nfl/');
  });
});

describe('golf, tennis, UFC and NASCAR', () => {
  const text = async (tab, title) => HP.events.cards(tab, { h24: false, hide: false }).find((c) => c.title === title).load();

  it('has a schedule for each', async () => {
    for (const [tab, title] of [['golf', 'PGA Tour schedule'], ['golf', 'LPGA Tour schedule'], ['ufc', 'Coming up'], ['nascar', 'Coming up']]) expect(await text(tab, title), `${tab} ${title}`).toContain('<li>');
  });

  it('has headlines with pictures for each', async () => {
    for (const tab of ['golf', 'tennis', 'ufc', 'nascar']) expect(await text(tab, 'News'), tab).toMatch(/class="news" data-key="https:[\s\S]*<img src="https:/);
  });

  it('still files athlete photos under their numbers', async () => {
    const src = (await text('nascar', "Drivers' standings")).match(/<img src="(https:\/\/a\.espncdn\.com\/combiner[^"]+)"/)[1].replace(/&amp;/g, '&');
    expect((await fetch(src)).status).toBe(200);
  });

  it('has NASCAR standings', async () => {
    expect(await text('nascar', "Drivers' standings")).toContain('<td>');
  });

  it('is still open to web pages', async () => {
    for (const path of ['golf/pga', 'tennis/atp', 'mma/ufc', 'racing/nascar-premier']) await expectOpenToWebPages(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard`);
  });
});
