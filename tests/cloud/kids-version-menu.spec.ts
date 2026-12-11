import { test, expect, type Page } from '@playwright/test';
import { createKidProfile } from './helpers';
import pkg from '../../package.json' with { type: 'json' };

/** docs/features/kids-version-menu/ — written from product-spec.md and design.md. */

const avatar = (p: Page) => p.getByRole('button', { name: 'הפרופיל שלי' });
const menu = (p: Page) => p.getByRole('dialog', { name: /^שלום, / });
const news = (p: Page) => p.getByRole('dialog', { name: 'מה חדש' });

async function openMenu(page: Page) {
  await createKidProfile(page, 'נועם', 'כיתה ב׳');
  await avatar(page).click();
  await expect(menu(page)).toBeVisible();
}

test('1: the menu shows "מה חדש" — without the version number (UX review 2026-12-11: that is for parents)', async ({ page }) => {
  await openMenu(page);
  const row = menu(page).getByRole('button', { name: /מה חדש/ });
  await expect(row).toBeVisible();
  await expect(row).not.toContainText('גרסה');
});

test('2: "מה חדש" lists the versions, newest first, the current one marked', async ({ page }) => {
  await openMenu(page);
  await menu(page).getByRole('button', { name: /מה חדש/ }).click();
  const entries = news(page).locator('li');
  expect(await entries.count()).toBeGreaterThan(10);
  await expect(entries.first()).toContainText(`גרסה ${pkg.version}`);
  await expect(entries.first()).toContainText('עכשיו');
  await expect(news(page).getByText('עכשיו', { exact: true })).toHaveCount(1);
});

test('3: "חזרה", Escape and an outside tap go back to the menu', async ({ page }) => {
  await openMenu(page);
  for (const leave of ['button', 'escape', 'outside'] as const) {
    await menu(page).getByRole('button', { name: /מה חדש/ }).click();
    await expect(news(page)).toBeVisible();
    await page.waitForTimeout(400); // let the panel finish sliding in
    if (leave === 'button') await news(page).getByRole('button', { name: 'חזרה' }).click();
    if (leave === 'escape') await page.keyboard.press('Escape');
    if (leave === 'outside') await page.mouse.click(195, 6); // the margin above the card
    await expect(news(page), leave).toHaveCount(0);
    await expect(menu(page)).toBeVisible();
  }
});

test('4: the long list scrolls inside the dialog and "חזרה" stays on screen', async ({ page }) => {
  await openMenu(page);
  await menu(page).getByRole('button', { name: /מה חדש/ }).click();
  const back = news(page).getByRole('button', { name: 'חזרה' });
  await expect(back).toBeInViewport({ ratio: 1 });
  const card = (await news(page).boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(15); // the card keeps its margin from the screen's edges
  expect(card.y + card.height).toBeLessThanOrEqual(664 - 15);
  const body = news(page).locator('.kid-dialog-body');
  expect(await body.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  await body.evaluate((e) => e.scrollTo(0, e.scrollHeight));
  await expect(back).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
