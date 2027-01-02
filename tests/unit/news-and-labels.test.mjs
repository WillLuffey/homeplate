import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP } from './load.mjs';

afterEach(() => vi.unstubAllGlobals());

const item = (title, path = 'soccer/news/a') => `<item><title>${title}</title><link>https://www.cbssports.com/${path}-${encodeURIComponent(title)}/</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate></item>`;
const feed = (...items) => `<rss><channel>${items.join('')}</channel></rss>`;
const host = /(^|\.)cbssports\.com$/;

describe('betting promotions', () => {
  it('are left out, while other betting stories and promotions up a division stay', () => {
    const HP = loadHP();
    const got = HP.parseFeed(feed(
      item('Best Kalshi promo code CBSSPORTS55: Claim $55 bonus'), item('Use FanDuel promo code to get $150 bonus bets'), item('2026 NBA betting promos: apps'),
      item('Claim a deal today', 'betting/news/draftkings-promo-code'), item('Poinsettia Bowl picks, odds, best bets'), item('Hull City chase promotion again'), item('Star signs with a record signing bonus'),
    ), host).map((a) => a.headline);
    expect(got).toEqual(['Poinsettia Bowl picks, odds, best bets', 'Hull City chase promotion again', 'Star signs with a record signing bonus']);
  });
});

describe('one soccer feed, many competitions', () => {
  const thorns = 'Sophia Wilson will not return to Portland Thorns';
  const usmnt = 'USMNT to hire Roberto Martinez as head coach';
  const spurs = 'Why Spurs are stuck in mid-table';
  const lazio = "Lazio's Supercoppa win over Inter";
  const miami = 'Inter Miami unveil a new signing';
  const women = 'Arsenal women hire Nick Cushing as head coach';
  const all = [thorns, usmnt, spurs, lazio, miami, women];

  it.each([
    ['epl', [spurs]], ['nwsl', [thorns]], ['wc', [usmnt]], ['seriea', [lazio]], ['mls', [miami]], ['bundesliga', []],
  ])('the %s tab keeps its own stories', (lg, want) => {
    const HP = loadHP();
    expect(all.filter((h) => HP.newsFits(lg, h))).toEqual(want);
  });
  it('matches names written without accents, and leaves other sports alone', () => {
    const HP = loadHP();
    expect(HP.newsFits('laliga', 'Atletico edge a tight one')).toBe(true);
    expect(HP.newsFits('nfl', 'Anything at all')).toBe(true);
  });
  it('does not take everyday words and surnames for clubs, and knows common nicknames', () => {
    const HP = loadHP();
    expect(HP.newsFits('ligue1', 'Nice finish as the ceremony returns to Paris')).toBe(false);
    expect(HP.newsFits('mls', 'Austin Trusty signs abroad')).toBe(false);
    expect(HP.newsFits('seriea', 'Juve close in')).toBe(true);
    expect(HP.newsFits('laliga', 'Barça roll on')).toBe(true);
  });
  it('splits the college basketball feed into the men\'s and women\'s games', () => {
    const HP = loadHP();
    expect(['Kentucky climbs the rankings', "Women's basketball rankings: UConn holds"].map((h) => [HP.newsFits('ncaam', h), HP.newsFits('ncaaw', h)])).toEqual([[true, false], [false, true]]);
  });
  it('filters what a tab reads from the shared feed', async () => {
    const HP = loadHP();
    HP.settings.set({ newsCbs: true });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, text: async () => feed(item(thorns), item(spurs)) })));
    expect((await HP.externalNews('cbs', 'epl')).map((a) => a.headline)).toEqual([spurs]);
  });
});

describe('blocked hockey shots', () => {
  const play = (team, text, shooter, abbreviation) => ({ id: text, text, team: { id: team }, type: { abbreviation }, period: { number: 1 }, clock: { displayValue: '1:00' }, participants: [{ type: 'shooter', athlete: { id: shooter } }] });
  const players = (team, id) => ({ team: { id: team }, statistics: [{ athletes: [{ athlete: { id, displayName: `P${id}` } }] }] });

  it('are labeled with the shooter\'s team, not the blocker\'s', async () => {
    const HP = loadHP();
    const event = { id: '1', date: '2026-01-15T00:00Z', competitions: [{ competitors: [{ homeAway: 'home', team: { id: '29' } }, { homeAway: 'away', team: { id: '10' } }], status: { type: { state: 'post' } } }] };
    const summary = {
      header: { id: '1', competitions: event.competitions },
      boxscore: { players: [players('10', '100'), players('29', '200')] },
      plays: [play('29', 'Hutson shot blocked by Werenski', '100', 'shot-blocked'), play('29', 'Unknown shot blocked', '999', 'shot-blocked'), play('29', 'Werenski shot', '200', 'shot')],
    };
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => summary })));
    const d = await HP.leagues.nhl.gameFull('1', false);
    expect(d.plays.map((p) => p.teamId)).toEqual(['10', '', '29']);
  });
});

describe('greeting', () => {
  const live = { team: 'Thunder', opp: 'Pelicans', home: false, state: 'in', mine: 80, theirs: 70, gameKey: 'g' };

  it('gives a pro opponent "the", and leaves a soccer club without it', () => {
    const HP = loadHP();
    for (const seed of 'abcdefghij') {
      expect(HP.greetingLine({ ...live, article: true }, seed)).not.toMatch(/(lead|ahead of) Pelicans/);
      expect(HP.greetingLine({ ...live, team: 'Arsenal', opp: 'Chelsea', bare: true }, seed)).not.toMatch(/\bthe\b (Arsenal|Chelsea)/i);
    }
  });
  it('does not talk of hot streaks on a tab between seasons', () => {
    const HP = loadHP();
    for (let i = 0; i < 300; i++) expect(HP.greetingIdle({ hour: 20, date: new Date(2026, 11, 23), sport: 'baseball', offSeason: true }, `s${i}`)).not.toMatch(/who is hot|hot streak/i);
  });
});

describe('news from other publishers', () => {
  const FEED = `<rss version="2.0"><channel><item><title> A  headline </title><link>https://www.cbssports.com/nfl/news/a/</link><description>secret body</description><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate><guid>g1</guid><enclosure url="https://sportshub.cbsistatic.com/i/a.jpg" type="image/jpeg"/></item>
    <item><title>Other site</title><link>https://evil.example/x</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate></item>
    <item><title>Plain http</title><link>http://www.cbssports.com/x</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate></item>
    <item><title>No date</title><link>https://www.cbssports.com/y/</link></item></channel></rss>`;
  const host = /(^|\.)cbssports\.com$/;
  const load = () => loadHP();

  it('keeps only headline, link and date, and only links to the publisher over https', () => {
    const HP = load();
    expect(HP.parseFeed(FEED, host)).toEqual([{ id: 'g1', headline: 'A headline', url: 'https://www.cbssports.com/nfl/news/a/', published: '2026-01-15T23:00:00.000Z', image: 'https://sportshub.cbsistatic.com/i/a.jpg' }]);
  });
  it('takes a story picture only from an https image on the publisher\'s image host', () => {
    const HP = load();
    const one = (enc) => HP.parseFeed(`<rss><channel><item><title>T</title><link>https://www.cbssports.com/a/</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate>${enc}</item></channel></rss>`, host)[0].image;
    expect(one('<enclosure url="https://evil.example/a.jpg" type="image/jpeg"/>')).toBe('');
    expect(one('<enclosure url="http://sportshub.cbsistatic.com/a.jpg" type="image/jpeg"/>')).toBe('');
    expect(one('<enclosure url="https://sportshub.cbsistatic.com/a.mp3" type="audio/mpeg"/>')).toBe('');
    expect(one('')).toBe('');
  });
  it('refuses pictures from hosts that only look like the image host', () => {
    const HP = load();
    for (const h of ['sportshub.cbsistatic.com.evil.example', 'evilsportshub.cbsistatic.com']) {
      const xml = `<rss><channel><item><title>T</title><link>https://www.cbssports.com/a/</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate><enclosure url="https://${h}/a.jpg" type="image/jpeg"/></item></channel></rss>`;
      expect(HP.parseFeed(xml, host)[0].image, h).toBe('');
    }
  });
  it('fails on an error answer instead of reading it as a feed', async () => {
    const HP = load();
    HP.settings.set({ newsCbs: true });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, text: async () => FEED })));
    await expect(HP.externalNews('cbs', 'nfl')).rejects.toThrow('HTTP 503');
    vi.unstubAllGlobals();
  });
  it('gives up on a feed that has not answered after 15 seconds', async () => {
    vi.useFakeTimers();
    const HP = load();
    HP.settings.set({ newsCbs: true });
    vi.stubGlobal('fetch', vi.fn((url, { signal }) => new Promise((res, rej) => signal.addEventListener('abort', () => rej(new Error('aborted'))))));
    let failed = '';
    HP.externalNews('cbs', 'nfl').catch((e) => { failed = e.message; });
    await vi.advanceTimersByTimeAsync(14999);
    expect(failed).toBe('');
    await vi.advanceTimersByTimeAsync(1);
    expect(failed).toBe('aborted');
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it('treats text that is not a feed as empty', () => {
    const HP = load();
    expect(HP.parseFeed('<html><body>oops', host)).toEqual([]);
    expect(HP.parseFeed('not xml at all <<<', host)).toEqual([]);
  });
  it('asks the league feed, labels the source, and sends no cookies', async () => {
    const HP = load();
    HP.settings.set({ newsCbs: true });
    const f = vi.fn(async () => ({ ok: true, text: async () => FEED }));
    vi.stubGlobal('fetch', f);
    const n = await HP.externalNews('cbs', 'ncaaf');
    expect(f.mock.calls[0][0]).toBe('https://www.cbssports.com/rss/headlines/college-football/');
    expect(f.mock.calls[0][1].credentials).toBe('omit');
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ source: 'CBS Sports', league: 'ncaaf', kind: 'story', description: '', image: 'https://sportshub.cbsistatic.com/i/a.jpg' });
    vi.unstubAllGlobals();
  });
  it('is opt-in: off until turned on, and a source that is off is never requested', async () => {
    const HP = load();
    const f = vi.fn(); vi.stubGlobal('fetch', f);
    expect(HP.settings.get().newsCbs).toBe(false);
    expect(HP.settings.get().newsEspn).toBe(true);
    expect(HP.newsSourceOn('cbs')).toBe(false);
    expect(await HP.externalNews('cbs', 'nfl')).toEqual([]);
    expect(f).not.toHaveBeenCalled();
    HP.settings.set({ newsCbs: true });
    expect(HP.newsSourceOn('cbs')).toBe(true);
    vi.unstubAllGlobals();
  });
  it('asks nothing for a league CBS has no feed for', async () => {
    const HP = load();
    HP.settings.set({ newsCbs: true });
    const f = vi.fn(); vi.stubGlobal('fetch', f);
    expect(await HP.externalNews('cbs', 'nowhere')).toEqual([]);
    expect(f).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('sanitizes the source switches from saved settings', () => {
    const HP = loadHP({ settings: { newsCbs: 'yes', newsEspn: false } });
    HP.settings.sanitize();
    expect(HP.settings.get().newsCbs).toBe(false);
    expect(HP.settings.get().newsEspn).toBe(false);
  });
});

describe('an answer that is not a feed', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  it.each([['an error page', '<html><body>Maintenance</body></html>'], ['nothing', ''], ['a cut-off feed', '<rss><channel><item>'], ['an Atom feed, which is not read', '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>A</title></entry></feed>']])('keeps the saved headlines when the next one is %s', async (_, bad) => {
    vi.useFakeTimers({ now: new Date('2026-01-16T00:00:00Z'), toFake: ['Date'] });
    const HP = loadHP();
    HP.settings.set({ newsCbs: true });
    let body = '<rss><channel><item><title>Saved story</title><link>https://www.cbssports.com/nfl/news/a/</link><pubDate>Thu, 15 Jan 2026 23:00:00 +0000</pubDate></item></channel></rss>';
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, text: async () => body })));
    expect(await HP.externalNews('cbs', 'nfl')).toHaveLength(1);
    body = bad;
    vi.setSystemTime(Date.now() + 11 * 60000);
    expect((await HP.externalNews('cbs', 'nfl')).map((a) => a.headline)).toEqual(['Saved story']);
  });
  it('takes a real feed with no stories as no stories', async () => {
    const HP = loadHP();
    HP.settings.set({ newsCbs: true });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, text: async () => '<rss><channel/></rss>' })));
    expect(await HP.externalNews('cbs', 'nfl')).toEqual([]);
  });
});
