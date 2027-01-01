/* Component tests: each dashboard widget on its own, in each state it can be in, on a light and
   a dark theme. These check structure and behavior; the pictures are in visual.spec.mjs. See harness.mjs. */
import { test, expect, WIDGETS, THEMES, PLACEMENT, mountWidget, overflow, CLOCK_STYLE_IDS } from './harness.mjs';
import { expectAccessible } from '../e2e/fixtures.mjs';

/** What a widget shows in each state: a pattern for its text, plus what else must be true. */
const SAYS = {
  myteams: { ready: /Columbus Blue Jackets[\s\S]*Penguins[\s\S]*1 – 2/i, empty: /No upcoming games scheduled/, error: /Couldn't load games right now/ },
  games: { ready: /4 games[\s\S]*Pittsburgh Penguins[\s\S]*Columbus Blue Jackets/, empty: /0 games[\s\S]*No games scheduled/, error: /Couldn't load this right now \(HTTP 503\)/ },
  schedule: { ready: /@ New Jersey Devils[\s\S]*3–2 OT[\s\S]*vs Pittsburgh Penguins[\s\S]*LIVE/, empty: /No more games scheduled/, error: /Couldn't load this right now \(HTTP 503\)/ },
  standings: { ready: /Metropolitan[\s\S]*CAR[\s\S]*CBJ/, empty: /Standings aren't available right now/, error: /Couldn't load this right now \(HTTP 503\)/ },
  players: { ready: /Sam Skater[\s\S]*CBJ · C · #11[\s\S]*44[\s\S]*GP[\s\S]*Last game: @ NYR/, empty: /Sam Skater[\s\S]*Stats not available/, error: /Sam Skater[\s\S]*Stats not available/ },
  news: { ready: /Top story \(nhl team 29\)[\s\S]*2h ago · ESPN/, empty: /No news right now/, error: /No news right now/ },
  greeting: { ready: /Good evening[\s\S]*\S/ },
  clock: { ready: /8:30\s*PM[\s\S]*Thursday, January 15, 2026/i },
  upcoming: { ready: /Live now[\s\S]*Blue Jackets vs Penguins[\s\S]*Tomorrow[\s\S]*Blue Jackets vs Oilers/i, empty: /No games for your teams in the next 7 days/, error: /No games for your teams in the next 7 days/ },
  countdown: { ready: /Blue Jackets vs Penguins[\s\S]*Live[\s\S]*1 – 2/i, empty: /No upcoming games for the Blue Jackets/, error: /No upcoming games for the Blue Jackets/ },
  rankings: { ready: /NCAAM[\s\S]*1\s*Duke[\s\S]*2\s*Houston/, empty: /No NCAAM rankings right now/, error: /Couldn't load this right now \(HTTP 503\)/ },
  leaders: { ready: /Goals[\s\S]*Sam Skater[\s\S]*31/, empty: /No NHL leaders right now/, error: /Couldn't load this right now \(HTTP 503\)/ },
  calendar: { ready: /January 2026[\s\S]*Blue Jackets vs Penguins/, empty: /January 2026[\s\S]*None of your teams play this day/ },
  tonight: { ready: /Live[\s\S]*Penguins at[\s\S]*Blue Jackets[\s\S]*Your main team/i, empty: /Games for your teams, ranked matchups and close finishes show up here/, error: /Couldn't load this right now \(HTTP 503\)/ },
  yesterday: { ready: /Blue Jackets at[\s\S]*Rangers[\s\S]*Win · Final[\s\S]*4 – 1/i, empty: /None of your teams played yesterday/, error: /Couldn't load this right now \(HTTP 503\)/ },
  weather: { ready: /35°[\s\S]*Columbus, Ohio, United States[\s\S]*Snow · Feels like 26°[\s\S]*Today[\s\S]*36°[\s\S]*Weather data by Open-Meteo\.com/, empty: /Type your city[\s\S]*Search[\s\S]*Open-Meteo/, error: /Couldn't load this right now \(HTTP 503\)/ },
  season: { ready: /2025-26[\s\S]*Regular season[\s\S]*% done[\s\S]*Playoffs[\s\S]*Starts in/, empty: /season dates aren't available/, error: /Couldn't load this right now \(HTTP 503\)/ },
  search: { ready: /Opens Google's results in this tab\. Nothing is sent until you search/ },
  golf: { ready: /Sony Open in Hawaii[\s\S]*Scottie Scheffler[\s\S]*Follow golfers/, empty: /No tournaments to show right now/, error: /Couldn't load this right now \(HTTP 503\)/ },
  tennis: { ready: /Taylor Fritz[\s\S]*Follow tennis players/, empty: /No tournaments on right now/, error: /Couldn't load this right now \(HTTP 503\)/ },
  ufc: { ready: /Alpha vs\. Bravo[\s\S]*Alpha Main[\s\S]*Follow fighters/, empty: /No events are listed yet/, error: /Couldn't load this right now \(HTTP 503\)/ },
  nascar: { ready: /Daytona 500[\s\S]*Kyle Larson[\s\S]*Follow drivers/, empty: /No race is on the calendar yet/, error: /Couldn't load this right now \(HTTP 503\)/ },
  links: { ready: /ESPN[\s\S]*NHL[\s\S]*Blue Jackets tickets[\s\S]*Standings/, empty: /Add the sites you visit most/ },
};

/** Widgets that show the error box when ESPN fails; the others carry on with their empty message. */
const SHOWS_ERROR_BOX = ['games', 'tonight', 'yesterday', 'schedule', 'standings', 'rankings', 'leaders', 'weather', 'season', 'golf', 'tennis', 'ufc', 'nascar'];

/** Widgets whose long-text state really shows the long text (team names come from the app's own team list, so the rest don't change). */
const LONG_SHOWS = ['news', 'leaders', 'rankings', 'standings', 'links', 'weather'];

/** The card's text as it reads on screen: a dropdown counts as its chosen option. (innerText alone differs between
    browsers: Chromium lists every option of a dropdown and WebKit none.) */
const shownText = (card) => card.evaluate((el) => {
  const undo = [...el.querySelectorAll('select')].map((select) => {
    const chosen = document.createElement('span');
    chosen.textContent = select.selectedOptions[0]?.text || '';
    select.before(chosen);
    select.style.display = 'none';
    return () => { chosen.remove(); select.style.display = ''; };
  });
  const text = el.innerText;
  undo.forEach((f) => f());
  return text;
});

for (const [id, { states }] of Object.entries(WIDGETS)) {
  test.describe(id, () => {
    for (const state of states) {
      for (const theme of Object.keys(THEMES)) {
        test(`${state} on ${theme}`, async ({ page }) => {
          const card = await mountWidget(page, id, { state, theme });
          await expect(card.locator('[data-body]')).not.toBeEmpty();
          if (state === 'loading') {
            // A placeholder that says what it is for screen readers, and nothing that looks like an answer.
            await expect(card.locator('.sk-wrap')).toBeVisible();
            await expect(card.locator('.sk-wrap .sr-only')).toHaveText('Loading');
            await expect(card.locator('.err, .empty')).toHaveCount(0);
            return;
          }
          await expect(card.locator('.sk-wrap')).toHaveCount(0);
          if (state === 'long') {
            await expect(card.locator('.err')).toHaveCount(0);
            if (LONG_SHOWS.includes(id)) await expect(card).toContainText('A very long name');
          } else {
            expect(await shownText(card)).toMatch(SAYS[id][state]);
            await expect(card.locator('.err')).toHaveCount(state === 'error' && SHOWS_ERROR_BOX.includes(id) ? 1 : 0);
          }
          await expect(page.locator('html')).toHaveAttribute('data-theme', THEMES[theme]);
        });
      }
    }

    // A long name, headline or link must wrap or be cut off inside its card, never push the page sideways.
    // 360 px is a small phone; 520 px is the width the pictures use.
    if (states.includes('long') || id === 'links') {
      for (const width of [360, 520]) {
        test(`long text stays inside the card at ${width}px`, async ({ page }) => {
          const card = await mountWidget(page, id, { state: 'long', width });
          const { page: pageOverflow, out } = await overflow(page, card);
          expect(out, 'parts that stick out of the card').toEqual([]);
          expect(pageOverflow, 'the page scrolls sideways by').toBeLessThanOrEqual(0);
        });
      }
    }

    // axe on this widget alone, so a problem names the widget, in a light and a dark theme.
    for (const theme of Object.keys(THEMES)) {
      test(`ready is accessible on ${theme}`, async ({ page }) => {
        await mountWidget(page, id, { state: 'ready', theme });
        await expectAccessible(page, `${id} on ${theme}`, `[data-w="${id}"]`);
      });
    }
  });
}

test.describe('states and behaviors that need more than one look', () => {
  test('an error says it will retry on its own', async ({ page }) => {
    const card = await mountWidget(page, 'games', { state: 'error' });
    await expect(card.locator('.err')).toContainText('It will retry automatically');
  });

  test('links: long names are cut off by the card, and the full name is still the link text', async ({ page }) => {
    const card = await mountWidget(page, 'links', { state: 'long' });
    const names = await card.locator('.ql-n').allTextContents();
    expect(names.some((n) => n.length >= 40)).toBe(true);
    await expect(card.locator('a.qlink')).toHaveCount(4);
  });

  test('news: a story whose link is unsafe is dropped, not shown as a dead card', async ({ page }) => {
    const card = await mountWidget(page, 'news', { state: 'ready' });
    await expect(card.locator('a.news')).toHaveCount(3);
    await expect(card).not.toContainText('Unsafe story');
  });

  test('standings: a long group name does not widen the card', async ({ page }) => {
    const card = await mountWidget(page, 'standings', { state: 'long', width: 360 });
    const box = await card.boundingBox();
    expect(box.width).toBeLessThanOrEqual(360);
  });

  test('greeting: with My teams on the page it says something about the main team, and a long name still fits', async ({ page }) => {
    const card = await mountWidget(page, 'greeting', { width: 360, settings: { userName: 'Alexandria-Bartholomew-Constan', layout: [{ cols: '1', items: [['greeting']] }, { cols: '1', items: [['myteams']] }] } });
    await expect(card).toContainText('Good evening, Alexandria-Bartholomew-Constan');
    await expect(card.locator('#greet-p')).toContainText(/Blue Jackets/);
    const { page: pageOverflow } = await overflow(page, card);
    expect(pageOverflow).toBeLessThanOrEqual(0);
  });

  test('clock: the 24 hour setting changes the face', async ({ page }) => {
    const card = await mountWidget(page, 'clock', { settings: { timeFormat: '24' } });
    await expect(card).toContainText('20:30');
  });

  for (const theme of Object.keys(THEMES)) {
    test(`clock: the flip style on ${theme} follows the time options, keeps contrast and fits a phone`, async ({ page }) => {
      const prefs = { 'clock.style': 'flip', 'clock.bg': 'card', 'clock.seconds': 'true', 'clock.hours': '24' };
      const card = await mountWidget(page, 'clock', { theme, width: 360, settings: { widgetPrefs: prefs } });
      await expect(card.locator('.bigclock')).toHaveAttribute('data-style', 'flip');
      await expect(card.locator('.bc-tile')).toHaveCount(3);
      await expect(card.locator('.bc-lit')).toHaveText(/^20:30:\d\d$/);
      await expect(card.locator('.bc-ampm')).toHaveCount(0);
      const { page: pageOverflow, out } = await overflow(page, card);
      expect(out, 'parts that stick out of the card').toEqual([]);
      expect(pageOverflow, 'the page scrolls sideways by').toBeLessThanOrEqual(0);
      await expectAccessible(page);
    });
  }

  test('clock: the flip style shows AM or PM in 12-hour time and takes a custom color', async ({ page }) => {
    const card = await mountWidget(page, 'clock', { settings: { widgetPrefs: { 'clock.style': 'flip', 'clock.color': 'custom', 'clock.colorHex': '#336699' } } });
    await expect(card.locator('.bc-lit')).toHaveText('8:30');
    await expect(card.locator('.bc-ampm')).toHaveText('PM');
    await expect(card.locator('.bc-tile').first()).toHaveCSS('color', 'rgb(51, 102, 153)');
  });

  // Every clock style the picker offers (read from the app, so a new style is covered the day it is added): it shows the time
  // and date, fits a phone, and has no accessibility problems on a light and a dark theme.
  test('clock: the test knows every style', () => {
    expect(CLOCK_STYLE_IDS.length).toBeGreaterThanOrEqual(16);
    expect(CLOCK_STYLE_IDS).toContain('analog');
  });
  for (const style of CLOCK_STYLE_IDS) {
    for (const theme of Object.keys(THEMES)) {
      test(`clock: the ${style} style on ${theme} shows the time, fits a phone and is accessible`, async ({ page }) => {
        const card = await mountWidget(page, 'clock', { theme, width: 360, settings: { widgetPrefs: { 'clock.style': style, 'clock.bg': 'card', 'clock.seconds': 'true' } } });
        await expect(card.locator('.bigclock')).toHaveAttribute('data-style', style);
        await expect(card.locator('.bc-date')).toHaveText('Thursday, January 15, 2026');
        if (style === 'analog') await expect(card.locator('svg.analog')).toHaveAttribute('aria-label', /8:30/);
        else await expect(card.locator('.bc-lit')).toHaveText(/^8:30:\d\d$/);
        const { page: pageOverflow, out } = await overflow(page, card);
        expect(out, 'parts that stick out of the card').toEqual([]);
        expect(pageOverflow, 'the page scrolls sideways by').toBeLessThanOrEqual(0);
        await expectAccessible(page);
      });
    }
  }

  test('clock: a style this version does not know (saved by another version) still shows the time', async ({ page }) => {
    const card = await mountWidget(page, 'clock', { settings: { widgetPrefs: { 'clock.style': 'hologram' } } });
    await expect(card.locator('.bc-lit')).toHaveText('8:30');
    await expect(card.locator('.bc-date')).toHaveText('Thursday, January 15, 2026');
    await expectAccessible(page);
  });

  test('players: a player with no feed still shows who they are', async ({ page }) => {
    const card = await mountWidget(page, 'players', { state: 'empty' });
    await expect(card.locator('.player .nm')).toHaveText('Sam Skater');
  });
});

test.describe('war', () => {
  // Kept outside WIDGETS so visual.spec.mjs does not expect CI-only baseline images yet.
  const SAYS_WAR = { ready: /Slugger One[\s\S]*wRC\+ 160[\s\S]*9\.8/, empty: /No WAR numbers yet this season/, error: /Couldn't load this right now \(HTTP 503\)/ };
  for (const state of ['ready', 'loading', 'empty', 'error', 'long']) {
    for (const theme of Object.keys(THEMES)) {
      test(`${state} on ${theme}`, async ({ page }) => {
        const card = await mountWidget(page, 'war', { state, theme });
        await expect(card.locator('[data-body]')).not.toBeEmpty();
        if (state === 'loading') {
          await expect(card.locator('.sk-wrap')).toBeVisible();
          await expect(card.locator('.sk-wrap .sr-only')).toHaveText('Loading');
          await expect(card.locator('.err, .empty')).toHaveCount(0);
          return;
        }
        await expect(card.locator('.sk-wrap')).toHaveCount(0);
        if (state === 'long') {
          await expect(card.locator('.err')).toHaveCount(0);
          await expect(card).toContainText('A very long name');
        } else {
          expect(await card.innerText()).toMatch(SAYS_WAR[state]);
          await expect(card.locator('.err')).toHaveCount(state === 'error' ? 1 : 0);
        }
      });
    }
  }
  for (const width of [360, 520]) {
    test(`long text stays inside the card at ${width}px`, async ({ page }) => {
      const card = await mountWidget(page, 'war', { state: 'long', width });
      const { page: pageOverflow, out } = await overflow(page, card);
      expect(out, 'parts that stick out of the card').toEqual([]);
      expect(pageOverflow, 'the page scrolls sideways by').toBeLessThanOrEqual(0);
    });
  }
  for (const theme of Object.keys(THEMES)) {
    test(`ready is accessible on ${theme}`, async ({ page }) => {
      await mountWidget(page, 'war', { state: 'ready', theme });
      await expectAccessible(page, `war on ${theme}`, '[data-w="war"]');
    });
  }
});

test.describe('align and vertical align', () => {
  const PREFS = { 'clock.style': 'scoreboard', 'clock.bg': 'auto' };
  for (const [id, { options, at }] of Object.entries(PLACEMENT)) {
    if (options.includes('align')) {
      for (const align of ['left', 'center', 'right']) {
        test(`${id}: align ${align} moves its text`, async ({ page }) => {
          const card = await mountWidget(page, id, { settings: { widgetPrefs: { ...PREFS, [`${id}.align`]: align } } });
          await expect(card).toHaveAttribute('data-align', align);
          await expect(card.locator(at).first()).toHaveCSS('text-align', align);
        });
      }
    }
    // Widgets always fill their column. Bottom sits at the bottom of the row; top (the default) stays at the top.
    for (const valign of ['top', 'bottom']) {
      test(`${id}: ${valign} aligned in a row beside a taller column`, async ({ page }) => {
        const card = await mountWidget(page, id, { width: 1000, settings: { layout: [{ cols: '1-1', items: [[id], ['news']] }], widgetPrefs: { ...PREFS, [`${id}.valign`]: valign } } });
        const [a, news, col] = [await card.boundingBox(), await page.locator('[data-w="news"]').boundingBox(), await page.locator('.col').first().boundingBox()];
        expect(a.width).toBeCloseTo(col.width, 0); // fills the column, never floated
        if (valign === 'bottom') expect(a.y + a.height).toBeCloseTo(Math.max(a.y + a.height, news.y + news.height), 0); // the bottom of the row
        else expect(a.y).toBeCloseTo(news.y, 0);
      });
    }
  }
});
