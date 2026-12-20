/* The Home page & app help in Customize, and the one-time install offer. */
import { test, expect, expectAccessible } from './fixtures.mjs';

const offer = () => {
  const ev = new Event('beforeinstallprompt', { cancelable: true });
  ev.prompt = () => { window.__prompted = (window.__prompted || 0) + 1; };
  ev.userChoice = Promise.resolve({ outcome: 'dismissed' });
  window.dispatchEvent(ev);
};

test('Customize explains how to make HomePlate the home page', async ({ page }) => {
  await page.goto('/');
  await page.locator('#open-settings').click();
  const sec = page.locator('#d-home');
  await expect(sec).toContainText('Make it your home page');
  await expect(sec.locator('ol.steps li').first()).toBeVisible();
  await sec.getByText('Other browsers').click();
  for (const b of ['Firefox', 'Safari']) await expect(sec.locator('summary', { hasText: b }).first()).toBeVisible();
  await expect(sec).toContainText('Install as an app');
  await expectAccessible(page);
});

test('the install offer appears once, can be dismissed and stays away', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#install-bar')).toHaveCount(0); // nothing until the browser makes the offer
  await page.evaluate(offer);
  const bar = page.locator('#install-bar');
  await expect(bar).toBeVisible();
  await expectAccessible(page);
  await bar.getByRole('button', { name: 'Not now' }).click();
  await expect(bar).toHaveCount(0);
  await page.reload();
  await page.evaluate(offer);
  await expect(page.locator('#install-bar')).toHaveCount(0);
});

test('Install opens the browser dialog', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(offer);
  await page.locator('#install-bar').getByRole('button', { name: 'Install' }).click();
  await expect.poll(() => page.evaluate(() => window.__prompted)).toBe(1);
  await expect(page.locator('#install-bar')).toHaveCount(0);
});
