# Operations

Notes for the maintainer on how HomePlate is deployed and watched. Nothing here is needed to run or contribute to the app.

## Hosting

[homeplate.page](https://homeplate.page) is a Cloudflare Workers project named `homeplate` that serves static files only (`wrangler.jsonc`: assets from `./_site`, no Worker code). It is connected to this GitHub repository.

- **Production deploy:** every push (squash merge) to `main` makes Cloudflare run `npm run build:site` and then `npx wrangler deploy`. The build copies only the files listed in `SITE_FILES` in `tools/build-site.mjs` (the page, `_headers`, `LICENSE`, and the `css`, `js`, `img`, `vendor` and `licenses` folders plus a few root files). Tests, tools and the extension `manifest.json` are never published. If a new file is needed by the page, add it to that list.
- **Tab addresses:** `wrangler.jsonc` sets `not_found_handling` to `single-page-application`, so `/nhl`, `/nba` and the other league addresses (any league id in `js/leagues/espn.js`) answer with `index.html`, and `app.js` opens the tab the path names. Real files are still served as they are. `_redirects` sends `/nhl/` to `/nhl`, because the page loads its files by relative path. `sw.js` serves any single-word path from the cached page. Check a deep link on the preview URL after changing any of these.
- **Previews:** every pull request gets a Cloudflare preview URL, posted as a comment by the Cloudflare bot (`previews` in `wrangler.jsonc`). Preview URLs end in `-homeplate.contact-homeplate.workers.dev`.
- **Response headers** come from `_headers`: frame-ancestors none, nosniff, no-referrer, HSTS, and a Permissions-Policy that disables camera, microphone and geolocation.

## Cloudflare settings that must stay as they are

- **Web Analytics must stay disabled** for homeplate.page. When it is on, Cloudflare can inject a script and send a beacon to its own servers, which breaks the "no tracking, no third-party requests" promise in [privacy.md](privacy.md) (and would be blocked by the page's CSP, producing console errors). If it ever gets switched on, turn it off again in the Cloudflare dashboard (Web Analytics for this site or Worker), and check the live smoke test passes.
- Don't turn on Cloudflare features that rewrite pages or inject scripts, for the same reason. The live smoke test fails if the deployed page loads anything unexpected.

## Continuous checks

| Workflow                          | When                                                                                                                    | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `test.yml` Tests                  | every pull request and push to `main`                                                                                   | `checks` (ESLint, Prettier check, unit tests, published-site build test) always runs; `e2e` runs the Chromium end-to-end tests as four parallel shards unless the pull request only changes documentation or templates; `test` reports the overall result and is the one check to require                                                                                                                                                                                                                                                                                                                                |
| `live-smoke.yml` Live smoke test  | when a Cloudflare build check finishes, and by hand                                                                     | loads the deployed site: every file, security headers, rendering, no errors. For pull requests it finds the preview URL in the Cloudflare comment and tests that; for `main` it tests homeplate.page. Reports a "Live smoke test" status on the commit. When it fails on homeplate.page after a deploy, it opens (or comments on) an issue labelled `live-site-down`, which emails the owner, with the rollback steps below. It runs from `main`'s copy of the workflow so a pull request cannot change what runs with its permissions, and refuses any host that is not homeplate.page or this project's preview domain |
| `cross-browser.yml` Cross-browser | every pull request and push to `main`, and by hand                                                                      | runs the core journeys (smoke, games, settings, favorites) as four parallel jobs: Firefox, WebKit, an iPhone 14 and a Pixel 7. The Tests workflow stays Chromium-only. Projects are turned on by `CROSS_BROWSER=1` in `config/playwright.config.mjs`                                                                                                                                                                                                                                                                                                                                                                     |
| `lighthouse.yml` Lighthouse       | every pull request and push to `main`, and by hand                                                                      | builds the site and runs Lighthouse CI three times with ESPN requests blocked. Fails below 95 accessibility, 90 best practices or SEO, or over 3.5 s first paint, 4 s largest paint, 400 ms blocking time or 1.5 MB page weight. Performance score and layout shift only warn. Budgets live in `config/lighthouserc.json`                                                                                                                                                                                                                                                                                                |
| `audit.yml` Dependency audit      | Mondays, and when package files change                                                                                  | `npm audit --audit-level=high`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `secret-scan.yml` Secret scan     | pull requests and pushes to `main`                                                                                      | gitleaks over the full history                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `codeql.yml` CodeQL               | by hand only for now                                                                                                    | static analysis; its trigger can move to pushes and pull requests once the repository is public (results on a private repository need GitHub Code Security)                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `visual.yml` Visual               | pull requests that can change how the page looks, and by hand                                                           | compares widget pictures with the baselines; with the label `update-visual-baselines` it makes new baselines and commits them to the branch (see below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `espn-feeds.yml` ESPN feeds       | daily at 15:17 UTC (10:17 AM Eastern in winter, 11:17 AM in summer), by hand, and on pull requests touching league code | runs `npm run test:espn` against ESPN's real feeds: games, standings columns, news, schedules, rosters, rankings, and that our team lists match ESPN's                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

Dependabot (`.github/dependabot.yml`) opens weekly update pull requests for npm and GitHub Actions.

### Visual baselines

`tests/component/__screenshots__/` holds one picture per widget state and theme. They are made on GitHub's runner because text renders differently on every computer. To make or refresh them: add the label `update-visual-baselines` to the pull request (or run the Visual workflow by hand on the branch). The job rewrites only the pictures that differ from the committed ones (and adds new ones), so the commit holds just what the change affected; a picture for a state that was removed has to be deleted by hand. It commits them to the branch as "Update visual baselines", removes the label and starts the Tests workflow on the new commit. Look at the pictures in "Files changed" before merging: they are the new look. Until the folder exists the check passes with a notice. The update job only runs for branches of this repository, never for `main`. A run on another computer (`npm run test:visual`) will report differences that are not real.

### The daily ESPN check

ESPN's feeds are unofficial. When a run fails, GitHub emails the repository owner. If the feed test itself failed on `main` (scheduled or by hand), a separate job also opens one issue labelled `espn-feed` listing the failing checks (later failures comment on it instead). Only the next passing scheduled run closes it; failures in setup steps such as `npm ci` open no issue. To follow up:

1. Open the failed run in the Actions tab and read which league and which assertion failed.
2. If a team was added, moved or renamed: run `node tools/build-teams.mjs`, review the diff in `js/data/teams.js`, and open a pull request.
3. If ESPN changed a field's shape: the failure names the field (the list is `tests/contract/shapes.mjs`, also checked offline against recordings). Fix the adapter in `js/leagues/espn.js`, run `npm run record:espn` and review the diff in `tests/contract/recorded/`, update `shapes.mjs` and `tests/fixtures/espn.mjs` to match, and add a unit test with the new shape.
4. If ESPN is only down or rate-limiting, re-run the workflow later. The app falls back to saved data when feeds fail.

### Running the live smoke test by hand

Actions tab, Live smoke test, Run workflow (default URL is homeplate.page), or locally:

```
SMOKE_URL=https://homeplate.page npm run test:live
```

ESPN's API refuses headless browsers, so this test serves a fake ESPN feed. It checks our files and headers, not ESPN.

### Where to find test reports

Every run of every test workflow leaves a readable report, pass or fail. Private repositories on the free plan cannot host GitHub Pages, so the reports live on the run itself and are kept for 14 days.

1. Open the repository's **Actions** tab and click a run (for example "Tests" on your pull request; on a pull request, the **Checks** tab or a check's **Details** link goes to the same place).
2. The page that opens is the **run summary**. Scroll down below the job graph: the **Summary** shows, for each job, the pass/fail counts, any flaky tests, and the slowest tests. Lighthouse shows its scores and timings against the limits, and the unit tests show their own report.
3. Further down that same page, **Artifacts** lists the files to download: `playwright-report-shard-N` (the browser tests), `playwright-report-<browser>` (Cross-browser), `visual-report`, `playwright-report-live`, and `lighthouse-reports`. Unzip one and open `index.html` (Lighthouse: the `.html` files) in a browser. Playwright's report has every test, and screenshots, traces and error details for the ones that failed; open a trace with the "Traces" link or at <https://trace.playwright.dev> (drop the file in; it is read in your browser and not uploaded).

The job summary is also on each job's own page (click a job on the left, then **Summary** at the top of the run).

### Speed, skipped jobs and flaky tests

- **Documentation-only pull requests** (Markdown files, `docs/`, issue and pull request templates, `LICENSE`, `FUNDING.yml`) skip the browser tests, the Cross-browser, Lighthouse and Visual workflows, and the live smoke test (it reports success with "Documentation only"). Linting, the format check, unit tests and the secret scan still run. The `test` job always reports, so it can be a required check without blocking those pull requests. Cross-browser and Lighthouse are skipped with `paths-ignore`, so do not make those two required checks.
- **Shards:** the end-to-end tests run in four parallel jobs (`npx playwright test -c config/playwright.config.mjs --shard=N/4`). Browsers are cached by lockfile hash, and installing them (apt and downloads) is retried up to three times. Tests themselves are never retried by the workflow.
- **Flaky tests:** Playwright retries a failed test once in CI and records a trace on that retry. A test that fails then passes is listed in the job summary (and as a warning annotation) as flaky, so a retry never hides a problem. A test that fails twice is a real failure. Fix flaky tests rather than raising retries; the traces are in the `playwright-report-shard-N` artifacts (see above).
- The suite has no fixed sleeps, and the ESPN fixture freezes the clock, so there is nothing further to speed up there.

## Rolling back

Preferred: fix forward with a pull request that reverts the bad commit (`git revert <sha>` on a branch), which keeps history and goes through checks.

If the live site is broken right now: Cloudflare dashboard, Workers & Pages, `homeplate`, Deployments, pick the last good deployment, Rollback. A rollback does not change the repository, so also revert the bad commit on `main`, or the next deploy will bring it back.

After either, run the live smoke test against homeplate.page.

## GitHub settings worth keeping on

Recommended: squash merging only, branch protection requiring the Tests check and the Live smoke test on `main`, and private vulnerability reporting (needed for [SECURITY.md](../.github/SECURITY.md)).

Note on the service worker (merged): a deploy that changes a published file creates a new cache version automatically, and a rollback restores the older set on the next load. `sw.js` is served with `Cache-Control: no-cache` so browsers check for a new worker every time.
