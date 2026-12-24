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
