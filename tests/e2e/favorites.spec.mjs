import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('a new fan', () => {
  test.use({ savedSettings: { favorites: { nhl: { teams: [], players: [] } } } });

  test('with no favorites is guided to pick teams', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.widget('myteams')).toContainText('Pick favorite teams to see their next game');
    await expect(u.widget('schedule')).toContainText('Choose a favorite team');
    await expect(page.locator('#greet-p')).toHaveText(/\S{3}/);
    await expect(page.locator('#greet-p')).not.toHaveText(/playing right now|\d+-[1-9]|\d:\d\d|\b(beat|fell to|lead|trail)\b/); // a general line, not about a game

    // With no favorites, My Sports shows games from the main pro leagues.
    await expect(u.games.locator('.lg-head')).toHaveText([/NBA/, /NHL/]); // only leagues with games that day
    await expect(u.gameRow('9101', 'nba')).toBeVisible();

    await u.widget('myteams').getByRole('button', { name: 'Choose teams' }).click();
    await expect(u.picker).toHaveClass(/\bon\b/);
    await expect(u.picker.locator('.team-opt')).toHaveCount(32);
    await expectAccessible(page, 'the team picker', '#picker');

    await page.locator('#picker-q').fill('rang');
    await expect(u.picker.locator('.team-opt')).toHaveCount(1);
    await expect(page.locator('#picker-q')).toBeFocused();
    const rangers = u.picker.locator('.team-opt[data-id="13"]');
    await rangers.click();
    await expect(rangers).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: 'Done' }).click();
    await expect(u.picker).not.toHaveClass(/\bon\b/);
    await expect(u.widget('myteams').locator('.hero')).toContainText('New York Rangers');
    await expect(page.locator('#greet-p')).toHaveText(/Rangers.*at Oilers.*9:00 PM/);
    await expect(u.gameRow('9007')).toHaveClass(/\bfav\b/);
    expect((await u.gameIds())[0]).toBe('9007');
    await expect(u.widget('standings').locator('tr.fav')).toContainText('NYR');

    // Favorites survive a reload.
    await page.reload();
    await expect(ui(page).widget('myteams').locator('.hero')).toContainText('New York Rangers');
  });
});

test.describe('favorite teams', () => {
  test('adding a second team adds a hero card and a schedule tab', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    await u.picker.locator('.team-opt[data-id="6"]').click();
    await page.keyboard.press('Escape');
    await expect(u.picker).not.toHaveClass(/\bon\b/);

    await expect(u.widget('myteams').locator('.hero')).toHaveCount(2);
    await expect(u.drawer.locator('.witem', { hasText: 'Edmonton Oilers' })).toBeVisible();
    await page.keyboard.press('Escape');

    const sched = u.widget('schedule');
    await sched.getByRole('button', { name: 'EDM', exact: true }).click();
    await expect(sched.getByRole('button', { name: 'EDM', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(sched).toContainText('@ Columbus Blue Jackets');
  });

  test.describe('with two teams', () => {
    test.use({ savedSettings: { favorites: { nhl: { teams: ['29', '6'], players: [] } } } });

    test('the main team can be changed, and teams removed, in settings', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await u.openSettings();
      const items = u.drawer.locator('#d-teams > .wlist .witem');
      await expect(items.first()).toContainText('Columbus Blue Jackets');
      await expect(items.first()).toContainText('Main');

      await u.drawer.getByRole('button', { name: 'Make Edmonton Oilers your main team' }).click();
      await expect(items.first()).toContainText('Edmonton Oilers');
      await expect(items.first()).toContainText('Main');
      // The greeting talks about the live game of the other team, which is sooner than the Oilers' game at 9:00 PM.
      await expect(page.locator('#greet-p')).toHaveText(/Blue Jackets/);
      await expect(page.locator('#greet-p')).not.toHaveText(/Oilers/);
      await expect(u.widget('standings').locator('#st-group')).toHaveValue('g:Metropolitan'); // still the first favorite's group in that league

      await u.drawer.getByRole('button', { name: 'Remove Edmonton Oilers' }).click();
      await expect(items).toHaveCount(1);
      await expect(items.first()).not.toContainText('Main'); // nothing to choose between
      await expect(u.widget('myteams').locator('.hero')).toHaveCount(1);
      await expect(u.widget('myteams').locator('.hero')).toContainText('Columbus Blue Jackets');
    });

    test('a card star switches the main team, and a message offers to change it', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      const hero = (name) => u.widget('myteams').locator('.hero', { hasText: name }).first();
      await expect(u.widget('myteams').locator('.hero .hero-star.main')).toHaveCount(1);
      await expect(page.locator('.main-toast')).toHaveCount(0); // nothing changed yet

      await u.widget('myteams').getByRole('button', { name: 'Make Edmonton Oilers your main team' }).click();
      await expect(hero('Edmonton Oilers').locator('.hero-star.main')).toBeVisible();
      await expect(u.widget('myteams').getByRole('button', { name: 'Make Columbus Blue Jackets your main team' })).toBeVisible();
      const toast = page.locator('.main-toast');
      await expect(toast).toContainText('Edmonton Oilers is now your main team');
      // The pressed star is gone, so the keyboard moves to something else on that team's card.
      await expect(hero('Edmonton Oilers').locator('.lbl').getByRole('button', { name: /team page/ })).toBeFocused();
      await expectAccessible(page, 'the main team message');

      await toast.getByRole('button', { name: 'Change' }).click();
      await expect(u.drawer).toHaveClass(/\bon\b/);
      await expect(toast).toHaveCount(0);
      await expect(u.drawer.locator('.witem', { hasText: 'Edmonton Oilers' }).locator('.star.main')).toBeVisible();
    });

    test('"Change" leaves the scoreboard, so Customize is not opened behind it', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await u.widget('myteams').getByRole('button', { name: 'Make Edmonton Oilers your main team' }).click();
      await page.locator('#full-screen').click();
      await page.locator('#open-board').click();
      await expect(page.locator('#board')).toBeVisible();
      await page.locator('.main-toast').getByRole('button', { name: 'Change' }).click();
      await expect(page.locator('#board')).toBeHidden();
      await expect(u.drawer).toHaveClass(/\bon\b/);
    });

    test('the Teams page and a team page show the main team and can change it', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await u.tab('Teams').click();
      const mine = page.locator('.browse-mine .find-item');
      await expect(mine.first()).toContainText('Main team');
      await expect(mine.first().locator('.find-star')).toHaveClass(/\bmain\b/);
      await mine.filter({ hasText: 'Edmonton Oilers' }).getByRole('button', { name: 'Make main team: Edmonton Oilers' }).click();
      await expect(mine.first()).toContainText('Edmonton Oilers');
      await expect(mine.first()).toContainText('Main team');
      await expect(mine.first().locator('.find-row')).toBeFocused(); // not a star, which would unfollow on the next press
      await expectAccessible(page, 'the Teams page with a main team');

      const other = mine.filter({ hasText: 'Columbus Blue Jackets' });
      await other.locator('.find-row').focus();
      await page.keyboard.press('ArrowRight');
      await expect(other.getByRole('button', { name: 'Make main team: Columbus Blue Jackets' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(other.locator('.find-row')).toBeFocused();

      await mine.filter({ hasText: 'Columbus Blue Jackets' }).locator('.find-row').click();
      const make = page.getByRole('button', { name: 'Make main team', exact: true });
      await make.click();
      await expect(page.locator('.dt-main')).toContainText('Main team');
      await expect(make).toHaveCount(0);
      await expect(page.locator('.main-toast')).toContainText('Columbus Blue Jackets');

      // Switching from Customize redraws the team page that is still open underneath.
      await u.openSettings();
      await u.drawer.getByRole('button', { name: 'Make Edmonton Oilers your main team' }).click();
      await expect(u.drawer.getByRole('button', { name: 'Hide scores for Edmonton Oilers' })).toBeFocused();
      await expect(page.locator('[data-dact="make-main"]')).toHaveCount(1);

      // "Change" with Customize already open keeps the keyboard in it. On a phone the open panel leaves no room for the button.
      const change = page.locator('.main-toast').getByRole('button', { name: 'Change' });
      if (page.viewportSize().width > 640) {
        await change.click();
        await expect(u.drawer.getByRole('button', { name: 'Make Columbus Blue Jackets your main team' })).toBeFocused();
      } else await expect(change).toBeHidden();

      // Dropping that team takes its "Make main team" button off the page underneath.
      await u.drawer.getByRole('button', { name: 'Remove Columbus Blue Jackets' }).click();
      await expect(page.locator('[data-dact="make-main"]')).toHaveCount(0);
      await expect(page.locator('[data-dact="follow-team"]')).toHaveAttribute('aria-pressed', 'false');
    });

    test('a redraw of the Teams page never moves the keyboard from "Make main" to a star', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, theme: 'system' })); });
      await page.goto('/');
      await ui(page).tab('Teams').click();
      const make = page.locator('.browse-mine').getByRole('button', { name: 'Make main team: Edmonton Oilers' });
      await make.focus();
      await make.evaluate((el) => { el.dataset.old = '1'; });
      await page.emulateMedia({ colorScheme: 'light' });
      await expect(make).not.toHaveAttribute('data-old'); // drawn again
      await expect(make).toBeFocused();
    });

    test.describe('on the Team Colors theme, in a compact list on a phone', () => {
      test.use({ viewport: { width: 375, height: 800 }, savedSettings: { theme: 'team', heroStyle: 'list', favorites: { nhl: { teams: ['29', '6'], players: [] } } } });

      test('the list marks the main team, and a team page recolors at once', async ({ page }) => {
        await page.goto('/');
        const u = ui(page);
        const rows = u.widget('myteams').locator('.hl-row');
        await expect(rows.filter({ has: page.locator('.star.main') })).toContainText('Blue Jackets');
        await expect(u.widget('myteams').locator('.star.main')).toHaveCount(1);

        await page.goto('/#/team/nhl/6');
        const accent = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent'));
        await expect(page.getByRole('button', { name: 'Make main team', exact: true })).toBeVisible();
        const before = await accent();
        await page.getByRole('button', { name: 'Make main team', exact: true }).click();
        await expect.poll(accent).not.toBe(before);
        const toast = await page.locator('.main-toast').boundingBox();
        expect(toast.x).toBeGreaterThanOrEqual(0);
        expect(toast.x + toast.width).toBeLessThanOrEqual(375);
      });
    });
  });

  test('the team picker moves the gold star when the main team is dropped', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    const jackets = u.picker.locator('.team-opt[data-id="29"]');
    const oilers = u.picker.locator('.team-opt[data-id="6"]');
    await expect(jackets).toHaveAttribute('data-main', '');
    await oilers.click();
    await expect(oilers).not.toHaveAttribute('data-main');
    await jackets.click();
    await expect(jackets).not.toHaveAttribute('data-main');
    await expect(oilers).toHaveAttribute('data-main', '');
    await expect(page.locator('.main-toast')).toContainText('Edmonton Oilers');
  });

});

test.describe('the first visit', () => {
  test.use({ savedSettings: false });

  test('gives the gold star to the first team picked, then says so', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const welcome = page.locator('#welcome');
    await welcome.getByRole('searchbox').fill('oilers');
    const oilers = welcome.locator('.team-opt[data-lg="nhl"][data-id="6"]');
    await oilers.click();
    await expect(oilers).toHaveAttribute('data-main', '');
    await welcome.getByRole('searchbox').fill('blue jackets');
    const jackets = welcome.locator('.team-opt[data-lg="nhl"][data-id="29"]');
    await jackets.click();
    await expect(jackets).not.toHaveAttribute('data-main');
    await welcome.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('.main-toast')).toContainText('Edmonton Oilers is now your main team');
    await expect(page.locator('.main-toast').getByRole('button', { name: 'Change' })).toBeVisible(); // two teams picked
  });

  test('keeps a team that another tab followed while it was being picked', async ({ page, context }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const welcome = page.locator('#welcome');
    await welcome.getByRole('searchbox').fill('oilers');
    await welcome.locator('.team-opt[data-lg="nhl"][data-id="6"]').click();
    const other = await context.newPage();
    await other.goto('/');
    await other.evaluate(() => window.HP.favs.toggleTeam('nhl', '6'));
    await expect.poll(() => page.evaluate(() => window.HP.favs.isTeam('nhl', '6'))).toBe(true);
    await welcome.getByRole('button', { name: 'Done' }).click();
    expect(await page.evaluate(() => window.HP.favs.isTeam('nhl', '6'))).toBe(true);
  });

  test('with one team picked, the message has nothing to change to', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const welcome = page.locator('#welcome');
    await welcome.getByRole('searchbox').fill('oilers');
    await welcome.locator('.team-opt[data-lg="nhl"][data-id="6"]').click();
    await welcome.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('.main-toast')).toContainText('Edmonton Oilers is now your main team');
    await expect(page.locator('.main-toast').getByRole('button', { name: 'Change' })).toBeHidden();
  });
});

test.describe('the greeting across sports', () => {
  // The main team is the Rangers (9:00 PM); Army plays at 8:00 PM in another sport.
  test.use({ savedSettings: { favorites: { nhl: { teams: ['13'], players: [] }, ncaam: { teams: ['349'], players: [] } } } });

  test('mentions the soonest game of any followed team, not only the main team', async ({ page }) => {
    await page.goto('/');
    const greet = page.locator('#greet-p');
    await expect(greet).toHaveText(/Army.*Navy.*8:00 PM|Navy.*Army.*8:00 PM/);
    await expect(greet).not.toHaveText(/Rangers/);
  });

  test('stays within the sport chosen with the chips', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(page.locator('#greet-p')).toHaveText(/Army/);
    await u.widget('myteams').getByRole('button', { name: 'NCAAM', exact: true }).click(); // turns college basketball off
    await expect(page.locator('#greet-p')).toHaveText(/Rangers.*Oilers.*9:00 PM/);
  });
});

test.describe('favorite players', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['myteams']] }, { cols: '2-1', items: [['games'], ['schedule', 'standings', 'players', 'news']] }] } }); // My players on the page
  test('follow a player from a roster and see their stats', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.widget('players').getByRole('button', { name: 'Choose players' }).click();
    await expect(u.picker.getByRole('button', { name: 'Players' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#picker-team')).toHaveValue('29');

    const sam = u.picker.locator('.pp[data-id="5001"]');
    await expect(sam).toContainText('Sam Skater');
    await expect(sam).toContainText('C · #11');
    await sam.click();
    await expect(sam).toHaveAttribute('aria-pressed', 'true');
    const gil = u.picker.locator('.pp[data-id="5004"]');
    await gil.click();
    await page.getByRole('button', { name: 'Done' }).click();

    const players = u.widget('players');
    await expect(players.locator('.player')).toHaveCount(2);
    const skater = players.locator('.player', { hasText: 'Sam Skater' });
    await expect(skater).toContainText('CBJ · C · #11 · This season');
    await expect(skater.locator('.stat')).toHaveText(['44GP', '18G', '22A', '40PTS', '+6+/-']);
    await expect(skater).toContainText('Last game: @ NYR · W 4-1 · G 1 · A 2 · S 4 · TOI 18:30');
    const goalie = players.locator('.player', { hasText: 'Gil Keeper' });
    await expect(goalie.locator('.stat')).toHaveText(['30GP', '18W', '9L', '2.61GAA', '.912SV%']);

    // Unfollow from the widget's Edit button.
    await players.getByRole('button', { name: 'Edit' }).click();
    await expect(u.picker).toContainText('Following: Sam Skater, Gil Keeper');
    await u.picker.locator('.pp[data-id="5001"]').click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(players.locator('.player')).toHaveCount(1);
  });

  test('browse another team roster', async ({ page }) => {
    // The fake player page puts every hockey player on Columbus; this one is on Edmonton's roster.
    await page.route(/\/athletes\/5002$/, (route) => route.fulfill({ status: 200, json: { athlete: { id: '5002', jersey: '19', team: { id: '6' } } }, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Players', exact: true }).click();
    await page.locator('#picker-team').selectOption('6');
    await u.picker.locator('.pp[data-id="5002"]').click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(u.widget('players')).toContainText('EDM · LW · #19');
  });
});

test('standings mark playoff spots with a dot and a line under the last one, and explain them', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  // The NHL has no ESPN note: the spots come from the seeds (top 8 in the conference or league). Metropolitan holds seeds 3 to 10, so six teams are inside.
  await expect(st.locator('table i.po')).toHaveCount(6);
  await expect(st.locator('table i.po').first()).toHaveAttribute('title', 'In a playoff spot (top 8 in the conference or league)');
  await expect(st.locator('tr.cut')).toHaveCount(1);
  await expect(st.locator('tr.cut')).toContainText('NYI'); // the first team below the 8th seed
  await expect(st.locator('.st-legend')).toHaveText('In a playoff spot (top 8 in the conference or league)');
  await st.locator('#st-group').selectOption('all'); // teams from every group are mixed by points, so there is no single line
  await expect(st.locator('table i.po')).toHaveCount(6); // ESPN's own notes: up to three teams in each division
  await expect(st.locator('tr.cut')).toHaveCount(0);
});

test('the standings widget on My Sports can switch to another league and remembers the choice', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  const pick = st.locator('select[data-wpref="standings.league"]');
  await expect(pick).toHaveValue('nhl'); // the main team's league leads
  await pick.selectOption('nba');
  await expect(st.locator('#st-group')).toHaveAttribute('data-lg', 'nba');
  await page.reload();
  await expect(st.locator('select[data-wpref="standings.league"]')).toHaveValue('nba');
});

test('standings can be sorted by a column, show points percentage, and reset to the default order', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  await expect(st.locator('thead th')).toContainText(['GP', 'W', 'L', 'OTL', 'PTS', 'P%', 'DIFF']);
  await expect(st.locator('tbody tr').first().locator('td').nth(6)).toHaveText(/^\.\d{3}$/); // points earned out of points available
  const order = () => st.locator('tbody tr .team button, tbody tr .team span[title]').allTextContents();
  await expect(st.getByRole('button', { name: 'Reset sorting to default' })).toHaveCount(0);
  await st.locator('#st-group').selectOption('all');
  const before = await order();
  const sort = st.locator('select[data-wpref="standings.sort:nhl"]');
  await sort.selectOption('L'); // fewest losses first
  await expect(st.getByRole('button', { name: 'Reset sorting to default' })).toBeVisible();
  await expect(sort).toBeFocused();
  const lossCol = (await st.locator('thead th').allTextContents()).indexOf('L');
  const losses = await st.locator('tbody tr').evaluateAll((trs, i) => trs.map((t) => +t.children[i].textContent), lossCol);
  expect(losses).toEqual([...losses].sort((a, b) => a - b));
  await page.reload();
  await expect(st.locator('select[data-wpref="standings.sort:nhl"]')).toHaveValue('L'); // kept on this device
  await st.getByRole('button', { name: 'Reset sorting to default' }).click();
  await expect(st.locator('select[data-wpref="standings.sort:nhl"]')).toHaveValue('');
  expect(await order()).toEqual(before);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('standings.sort'); // nothing left saved
});

test.describe('team form strip', () => {
  test('My Sports shows the last results as lettered pips', async ({ page }) => {
    await page.goto('/');
    const hero = ui(page).widget('myteams').locator('.hero').first();
    await expect(hero.locator('.form')).toHaveAttribute('aria-label', 'Last 3 games, oldest first: W W W');
    await expect(hero.locator('.form-pip')).toHaveText(['W', 'W', 'W']);
  });
});

test.describe('the team picker on a phone', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test('stays inside the screen when browser bars leave less room than vh counts', async ({ page }) => {
    await page.goto('/nfl');
    await page.getByRole('button', { name: 'Choose teams' }).first().click();
    const picker = ui(page).picker;
    await expect(picker).toHaveClass(/\bon\b/);
    await picker.evaluate((el) => (el.style.bottom = '150px')); // vh still measures the full 800px
    const room = await picker.boundingBox();
    const box = await picker.locator('.modal-box').boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(room.y);
    expect(box.y + box.height).toBeLessThanOrEqual(room.y + room.height);
  });
});

test.describe('Choose teams on a sport tab', () => {
  test.use({ savedSettings: { favorites: { nfl: { teams: ['4'], players: [] }, nhl: { teams: [], players: [] } } } });

  test('opens on that sport, whichever sport was looked at last', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    const choose = u.widget('myteams').getByRole('button', { name: 'Choose teams' });
    const picked = u.picker.locator('[data-act="picker-league"][aria-pressed="true"]');

    await u.tab('NBA').click();
    await choose.click();
    await expect(picked).toHaveText('NBA');
    await u.picker.getByRole('button', { name: 'Players', exact: true }).click();
    const roster = u.picker.locator('#picker-team');
    await roster.selectOption({ index: 3 });
    await page.locator('#picker-close').click();

    await u.tab('NHL').click();
    await choose.click();
    await expect(picked).toHaveText('NHL');
    await u.picker.getByRole('button', { name: 'Players', exact: true }).click();
    await expect(roster).toHaveValue(await roster.locator('option').first().getAttribute('value')); // team ids repeat across leagues: no carried-over pick
    await u.picker.getByRole('button', { name: 'Teams', exact: true }).click();
    await u.picker.locator('[data-act="picker-league"][data-v="mlb"]').click();
    await page.locator('#picker-close').click();

    await choose.click();
    await expect(picked).toHaveText('NHL');
    await page.locator('#picker-close').click();

    // My Sports has no sport of its own: it keeps the last one shown.
    await u.tab('My Sports').click();
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    await expect(picked).toHaveText('NHL');
  });
});

test.describe('Choose teams with nothing followed', () => {
  test.use({ savedSettings: { favorites: { nhl: { teams: [], players: [] } } } });

  test('on My Sports starts on the NHL', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.widget('myteams').getByRole('button', { name: 'Choose teams' }).click();
    await expect(u.picker.locator('[data-act="picker-league"][aria-pressed="true"]')).toHaveText('NHL');
  });
});
