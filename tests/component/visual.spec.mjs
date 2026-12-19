/* Visual regression: a picture of each widget state on a light and a dark theme, compared with the
   baselines in tests/component/__screenshots__/. Run by `npm run test:visual` and the "Visual" workflow.

   Baselines are made on the CI runner (GitHub's ubuntu-latest), because text is drawn a little
   differently on every operating system: pictures made on a laptop would never match. To make or
   refresh them, see "Visual baselines" in docs/operations.md. */
import { test, expect, WIDGETS, THEMES, mountWidget } from './harness.mjs';

/** The widgets and states worth a picture. Loading and error look the same for every card (one shared
    placeholder and one shared message), so three cards stand for all; the rest get every state that differs. */
const SHARED_LOOKS = ['games', 'news', 'standings'];
const LONG = ['myteams', 'schedule', 'standings', 'players', 'news', 'rankings', 'leaders', 'links'];

test.describe.configure({ mode: 'parallel' });

for (const [id, { states }] of Object.entries(WIDGETS)) {
  for (const state of states) {
    if ((state === 'loading' || state === 'error') && !SHARED_LOOKS.includes(id)) continue;
    if (state === 'long' && !LONG.includes(id)) continue;
    for (const theme of Object.keys(THEMES)) {
      test(`${id} ${state} ${theme}`, async ({ page }) => {
        const card = await mountWidget(page, id, { state, theme, freeze: true });
        await expect(card).toHaveScreenshot(`${id}-${state}-${theme}.png`);
      });
    }
  }
}
