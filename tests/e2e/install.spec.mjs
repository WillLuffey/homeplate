/* The Home page & app help in Customize. */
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
  await sec.getByText('Show the steps').click();
  await expect(sec.locator('ol.steps li').first()).toBeVisible();
  await sec.getByText('Other browsers').click();
  for (const b of ['Firefox', 'Safari']) await expect(sec.locator('summary', { hasText: b }).first()).toBeVisible();
  await expect(sec).toContainText('Install as an app');
  await expectAccessible(page);
});

test('the browser\'s install offer shows no banner of our own', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(offer);
  await expect(page.locator('#install-bar')).toHaveCount(0);
  await expect(page.locator('.toast')).toHaveCount(0);
});
