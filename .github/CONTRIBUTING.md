# Contributing to HomePlate

Thanks for helping. HomePlate is a small static site with no build step for the app itself, so it is easy to run and change.

By contributing you agree that your work is released under the [MIT license](../LICENSE).

## Ground rules

- **Privacy is a feature.** No tracking, no cookies, no accounts, no analytics, no third-party scripts, fonts or embeds, and no mandatory browser permissions (optional browser notifications for game alerts are off by default and requested only when switched on). The page may only contact ESPN's data and image hosts, plus the documented opt-in sources (Open-Meteo for Weather and venue weather, CBS Sports for RSS headlines and lead pictures, and MLB's Stats API for WAR leaders and spray charts). Pull requests that add anything else will not be merged. Details are in [docs/privacy.md](../docs/privacy.md).
- **Everything stays in the browser.** Settings and favorites live in `localStorage`. There is no server code and no database.
- Be kind. Assume good intent, keep review comments about the code. Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).
- HomePlate is unaffiliated with ESPN or any league. Don't add team or league branding beyond what identifies a team, and read the [disclaimer](../docs/disclaimer.md).

## Set up

You need Node 22.22.2 or newer (or 24.15 or newer on Node 24). The test tools do not run on older versions.

```
git clone https://github.com/willluffey/homeplate.git
cd homeplate
npm ci
npx playwright install chromium    # once
npm run serve                      # http://localhost:4173
```

You can also just open `site/index.html` in a browser: it works from `file://`.

## Test

```
npm run lint           # ESLint
npm run test:unit      # fast: helpers, settings, leagues, SEO tags
npm run test:e2e       # real browser, fake ESPN feed, no network
npm run test:e2e:ui    # the same, in Playwright's step-through view
npm run test:site      # builds _site/ and tests what gets published
npm test               # unit + e2e
npm run test:espn      # today's real ESPN feeds (needs network)
npm run test:visual    # widget pictures vs. baselines made on CI (see docs/operations.md)
SMOKE_URL=https://homeplate.page npm run test:live   # quick check of a deployed copy
npm run screenshots    # retake the README pictures (needs `npm run serve` running, and the network for team logos)
npm run record:espn    # re-record the ESPN responses the contract tests replay
```

`test:unit` also runs the contract tests (recorded ESPN responses) and the settings migration tests. `test:e2e` also runs the component tests (each widget on its own) and the migration boot tests.

The end-to-end tests use a fake ESPN feed (`tests/fixtures/espn.mjs`) and fail if the page contacts any other host or throws an error. They also run accessibility checks (axe, WCAG 2.2 AA) on every key screen in every theme. If you add a screen or a theme, extend those checks.

A new widget needs an entry in `tests/component/harness.mjs` (and `SAYS` in `widgets.spec.mjs`) so it is tested in every state. A new setting needs a saved-settings case in `tests/migration/`. If ESPN changes a feed on purpose, run `npm run record:espn`, read the diff of `tests/contract/recorded/` and update `tests/contract/shapes.mjs`.

## Tests to add, and coverage

Before you open a pull request, go through each test category and decide whether your change needs a test added or updated: unit, end-to-end, component (and visual baselines), contract, migration, real ESPN feeds (`tests/espn/`), live smoke and the site build. Put them in the same pull request, and do the same for code you add to an open one.

CI also measures how much of `site/js` the unit and browser tests run, and fails below either number in [config/coverage.json](../config/coverage.json): one for all the app's code, one for the lines your pull request adds or edits. A line counts when all of its code ran. The run's summary page lists the changed lines no test ran. `npm run test:coverage` checks the same on your computer, comparing with `origin/main` (it runs the whole browser suite, so it takes several minutes). See [docs/operations.md](../docs/operations.md#test-coverage).

## Finding something to work on

- Issues labeled [good first issue](https://github.com/willluffey/homeplate/labels/good%20first%20issue) are small and self-contained; [help wanted](https://github.com/willluffey/homeplate/labels/help%20wanted) ones are bigger but welcome.
- The [roadmap](../docs/roadmap.md) lists directions and what is deliberately out of scope.
- For anything larger than a bug fix, open an issue first to agree on the approach before writing code.
- Comment on an issue to say you're taking it. If you stop, say so, so someone else can.

## Making a change

1. Branch from the latest `main` with a short descriptive name (`fix-standings-sort`).
2. Make one focused change (related changes belong together; don't stack a branch on another unmerged one), with tests. Bug fixes should include a test that fails without the fix.
3. Update the docs it affects: `docs/features.md` for features, `README.md` if a highlight changes, and anything else in `docs/`.
4. Run `npm run lint`, `npm run format:check`, `npm run test:unit`, `npm run test:site` and the browser tests for what you changed (`npx playwright test -c config/playwright.config.mjs tests/e2e/<name>.spec.mjs`; add `tests/component/widgets.spec.mjs` for a widget and `tests/migration/boot.spec.mjs` for a saved setting). You don't need the whole browser suite: CI runs it on your pull request.
5. Open a pull request using the template. Say what changed, why, and how you tested it. Add screenshots for visual changes, in at least one dark and one light theme. If a change alters how a widget looks, add the label `update-visual-baselines` so CI refreshes the baseline pictures (see [docs/operations.md](../docs/operations.md#visual-baselines)).

Pull requests are squash-merged by the maintainer, so the PR title becomes the commit message: a plain sentence, such as "Add a Countdown widget".

CI runs the tests on every pull request, and a smoke test against the Cloudflare preview of your branch. Both must pass.

## Code style

- Plain browser JavaScript, no framework, no bundler, no modules. Everything hangs off `window.HP`. See [docs/architecture.md](../docs/architecture.md).
- Escape feed and user text with `HP.esc`; run URLs through `HP.safeUrl` or `HP.linkUrl`.
- Treat `localStorage` and imported files as untrusted: validate in `HP.settings.sanitize()`.
- Prettier only checks config, workflows and JSON; the app, tests and tools keep their compact style, so don't reformat them.
- Don't hand-edit generated files: `site/js/data/teams.js` (`node tools/build-teams.mjs`) and `site/css/fonts/*.css` (`node tools/build-fonts.mjs`).
- Don't add dependencies without discussing it first. The page ships without any.

## Adding a league

HomePlate gets all leagues from ESPN's public feeds, using one adapter.

1. Find the league's ESPN path (for example `hockey/nhl` or `soccer/usa.1`) and check that its scoreboard, standings and teams endpoints respond.
2. Add it to `LEAGUES` in `tools/build-teams.mjs`, then run `node tools/build-teams.mjs` to regenerate `site/js/data/teams.js`. Needs the network.
3. Add a config to `LEAGUES` at the bottom of `site/js/leagues/espn.js`: `id`, `name`, `sport` (`hockey`, `football`, `basketball`, `baseball`, `soccer` or `lacrosse`), `path`, and `webPath`. Use `college: true`, `groups`, `liveTtl` or `overrides` the way the college leagues do. A new sport needs an entry in `SPORTS` with its period names and standings columns.
4. Add a TV listing link in `app.js` if the league has its own watch page.
5. Update the league lists in the tests and tools that enumerate them (`tests/unit/core.test.mjs`, `tests/unit/leagues.test.mjs`, `tests/espn/feeds.test.mjs`, `tools/record-espn.mjs`, `tests/contract/shapes.mjs` if needed, `tools/league-pages.mjs` if adding a dedicated search page), `README.md` and `docs/features.md`.
6. To exercise it end to end, add it to `WORLD` in `tests/fixtures/espn.mjs`. Leagues without fixture data return empty feeds, so existing tests keep working.
7. Run `npm run test:unit`, `npx playwright test -c config/playwright.config.mjs tests/e2e/leagues.spec.mjs` and `npm run test:espn`.

## Reporting bugs and ideas

Use the issue templates. For security problems, please don't open a public issue: see [SECURITY.md](SECURITY.md).
