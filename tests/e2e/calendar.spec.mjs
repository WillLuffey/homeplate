import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const withCalendar = (extra = {}) => ({ layout: [{ cols: '1-1', items: [['games'], ['calendar']] }], ...extra });

test.describe('calendar widget', () => {
  test.use({ savedSettings: withCalendar() });
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('shows the month, marks your game days and lists the picked day', async ({ page }) => {
    const c = ui(page).widget('calendar');
    await expect(c).toContainText('January 2026');
    await expect(c.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(c.locator('[data-v="20260115"]')).toHaveAttribute('aria-label', /Thursday, January 15, 2026, \d games? for your teams/);
    await expect(c.locator('[data-v="20260115"] .cal-dot')).toBeVisible();
    await expect(c).toContainText('Blue Jackets vs Penguins');
  });

  test('picking a day updates the Games widget, and months page forward and back', async ({ page }) => {
    const c = ui(page).widget('calendar');
    await c.locator('[data-v="20260116"]').click();
    await expect(ui(page).games).toContainText('Tomorrow');
    await expect(ui(page).games.locator('[data-v="20260116"]')).toHaveAttribute('aria-pressed', 'true');
    await c.getByRole('button', { name: 'Next month' }).click();
    await expect(c).toContainText('February 2026');
    await c.getByRole('button', { name: 'Previous month' }).click();
    await c.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(c.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(ui(page).games).toContainText('Today');
  });

  test('arrow keys move between days, across months, and keep focus', async ({ page }) => {
    const c = ui(page).widget('calendar');
    await c.locator('[data-v="20260115"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(c.locator('[data-v="20260116"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(c.locator('[data-v="20260123"]')).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowRight');
    await expect(c).toContainText('February 2026');
    await expect(c.locator('[data-v="20260201"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(c.locator('[data-v="20260201"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(c.locator('[data-v="20260201"]')).toBeFocused();
  });

  test('is accessible', async ({ page }) => {
    await expectAccessible(page, 'calendar', '[data-w="calendar"]');
  });
});

test.describe('games date picker', () => {
  test.use({ savedSettings: withCalendar() });
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('opens a calendar, picks a far-away day and closes', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Pick a date from a calendar' }).click();
    await expect(g.locator('.cal-pop')).toBeVisible();
    await g.getByRole('button', { name: 'Next month' }).click();
    await g.locator('.cal-pop [data-v="20260220"]').click();
    await expect(g.locator('.cal-pop')).toHaveCount(0);
    await expect(g.locator('.day[aria-pressed="true"]')).toHaveAttribute('data-v', '20260220');
    await expect(g).toContainText('Fri, Feb 20');
    await expect(g.getByRole('button', { name: 'Pick a date from a calendar' })).toBeFocused();
  });

  test('Escape closes it, and the picked day stays in view in the strip', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Pick a date from a calendar' }).click();
    await page.keyboard.press('Escape');
    await expect(g.locator('.cal-pop')).toHaveCount(0);
    await g.locator('[data-act="date-pick"][data-v="20260118"]').click();
    await expect(g.locator('.day[aria-pressed="true"]')).toBeInViewport();
  });

  test('stepping with the arrows keeps keyboard focus on the button', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Next week' }).focus();
    await page.keyboard.press('Enter');
    await expect(g.locator('.day[data-v="20260122"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(g.getByRole('button', { name: 'Next week' })).toBeFocused();
  });
});
