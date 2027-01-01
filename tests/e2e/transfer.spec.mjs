/* Move to another device: the link and QR code, and what happens where the link is opened. */
/* global HP */
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures.mjs';

const dialog = (page) => page.locator('#move');
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));

async function openData(page) {
  await page.getByRole('button', { name: 'Customize HomePlate' }).click();
  await page.locator('#d-data').scrollIntoViewIfNeeded();
}
async function getLink(page) {
  await openData(page);
  await page.getByRole('button', { name: 'Get a link and QR code' }).click();
  await expect(dialog(page).getByRole('img', { name: 'QR code with your setup link' })).toBeVisible();
  return page.getByRole('textbox', { name: 'Your setup link' }).inputValue();
}
/** A link made by someone who follows the Bruins instead. */
async function otherLink(page) {
  return page.evaluate(async () => {
    const mine = HP.settings.export();
    HP.settings.import(JSON.stringify({ ...JSON.parse(mine), userName: 'Sam', mainTeam: 'nhl:1', favorites: { nhl: { teams: ['1'], players: [] } }, links: [{ name: 'A', url: 'https://example.com/' }] }));
    const url = HP.transfer.link(await HP.transfer.code());
    HP.settings.import(mine);
    return url;
  });
}

test('gives a link and a QR code for this setup', async ({ page }) => {
  await page.goto('/');
  const url = await getLink(page);
  expect(url).toMatch(/^http:\/\/localhost:\d+\/#setup=HPS1\./);
  const axe = await new AxeBuilder({ page }).include('#move').analyze();
  expect(axe.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(page.locator('#drawer')).toHaveClass(/\bon\b/); // Esc closed only the dialog
  await expect(page.getByRole('button', { name: 'Get a link and QR code' })).toBeFocused();
});

test('copies the link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const url = await getLink(page);
  await dialog(page).getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
});

test.describe('on a device that has never opened HomePlate', () => {
  test.use({ savedSettings: false });

  test('asks first, then brings the setup over', async ({ page }) => {
    await page.goto('/');
    const url = await page.evaluate(async () => {
      HP.favs.toggleTeam('nhl', '1');
      HP.settings.set({ userName: 'Sam' });
      const link = HP.transfer.link(await HP.transfer.code());
      localStorage.clear();
      return link;
    });
    await page.goto('about:blank');
    await page.goto(url);
    await expect(dialog(page)).toContainText('1 team: Boston Bruins');
    expect(page.url()).not.toContain('setup=');
    await dialog(page).getByRole('button', { name: 'Use this setup' }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(page.locator('#onboard')).toBeHidden();
    expect(await stored(page)).toMatchObject({ userName: 'Sam', favorites: { nhl: { teams: ['1'] } } });
    await page.reload();
    await expect(dialog(page)).toBeHidden(); // the link is gone from the address
  });
});

test('Cancel changes nothing', async ({ page }) => {
  await page.goto('/');
  const url = await otherLink(page);
  const before = await stored(page);
  await page.evaluate((u) => { location.hash = new URL(u).hash; }, url); // pasted into the open tab
  await expect(dialog(page)).toContainText('Boston Bruins');
  await expect(dialog(page)).toContainText('quick links: A (goes to example.com)');
  await dialog(page).getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog(page)).toBeHidden();
  expect(await stored(page)).toEqual(before);
});

test('a pasted link can be used and then undone', async ({ page }) => {
  await page.goto('/');
  const url = await otherLink(page);
  await openData(page);
  await page.getByRole('textbox', { name: 'Paste a setup link' }).fill(url);
  await page.keyboard.press('Enter');
  await dialog(page).getByRole('button', { name: 'Use this setup' }).click();
  await expect.poll(async () => (await stored(page)).mainTeam).toBe('nhl:1');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(async () => (await stored(page)).mainTeam).toBe('nhl:29');
});

test('turns on alerts that came with the setup, and says what else it turns on', async ({ page }) => {
  await page.goto('/');
  const url = await page.evaluate(async () => {
    const mine = HP.settings.export();
    HP.settings.import(JSON.stringify({ ...JSON.parse(mine), alertStart: true, newsCbs: true }));
    const link = HP.transfer.link(await HP.transfer.code());
    HP.settings.import(mine);
    return link;
  });
  await page.evaluate((u) => { location.hash = new URL(u).hash; }, url);
  await expect(dialog(page)).toContainText('Turns on CBS Sports news');
  const tab = await page.locator('#tabs [aria-current]').textContent();
  await page.keyboard.press(']'); // the page behind stays where it is
  await page.keyboard.press('Control+k');
  await expect(page.locator('#gsearch[open]')).toHaveCount(0);
  await expect(page.locator('#tabs [aria-current]')).toHaveText(tab);
  await dialog(page).getByRole('button', { name: 'Use this setup' }).click();
  await expect.poll(() => page.evaluate(() => !!HP.alerts)).toBe(true);
});

test('puts the old setup back when the new one cannot be drawn', async ({ page }) => {
  await page.goto('/');
  const url = await otherLink(page);
  await page.evaluate((u) => { location.hash = new URL(u).hash; }, url);
  await expect(dialog(page)).toContainText('Boston Bruins');
  await page.evaluate(() => { const draw = HP.applyTheme; HP.applyTheme = () => { HP.applyTheme = draw; throw new Error('no'); }; });
  await dialog(page).getByRole('button', { name: 'Use this setup' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'nothing changed' })).toBeVisible();
  expect((await stored(page)).mainTeam).toBe('nhl:29');
});

test('says so when the link is cut short', async ({ page }) => {
  await page.goto('/#setup=HPS1.abc');
  await expect(page.getByRole('status').filter({ hasText: "isn't a HomePlate setup link" })).toBeVisible();
  await expect(dialog(page)).toBeHidden();
});
