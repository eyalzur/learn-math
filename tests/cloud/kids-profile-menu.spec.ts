import { test, expect, type Page, type Browser } from '@playwright/test';
import { chooseGrade, createKidProfile, expectKidName, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';

/** docs/features/kids-profile-menu/ — written from product-spec.md and design.md. */

const avatar = (p: Page) => p.locator('.kid-avatar-button'); // its name, "הפרופיל שלי", is also the menu row's since the UX pass
const menu = (p: Page) => p.getByRole('dialog', { name: /^שלום, / });

async function linkedKid(browser: Browser, grade = 'כיתה ב׳') {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', grade);
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return { parent, kid };
}

test('1: home shows the map, the avatar and the grade sign — no greeting line, grade row or gear', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await expect(avatar(kid)).toBeVisible();
  await expect(kid.getByRole('group', { name: 'בחירת כיתה' })).toHaveCount(0);
  await expect(kid.getByRole('button', { name: 'הגדרות' })).toHaveCount(0);
  await expect(kid.locator('.world-hello, .world-top')).toHaveCount(0); // no greeting line or header
  const sign = kid.locator('.world-grade-sign');
  await expect(sign).toContainText('כיתה ב׳');
  await expect(sign).not.toContainText('אקדמיה יוונית'); // UX review 2026-12-11: only the grade
  await expect(sign).toHaveRole('button'); // user, 2026-12-11: the sign opens the grade list
  const a = (await avatar(kid).boundingBox())!;
  const s = (await sign.boundingBox())!;
  expect(a.x).toBeGreaterThan(s.x); // RTL: the avatar is on the right, the sign opposite
});

test('3: the avatar stays top-right while scrolling and is at least 44px', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  for (const y of [0, 100000]) {
    await kid.evaluate((v) => window.scrollTo(0, v), y);
    const b = (await avatar(kid).boundingBox())!;
    expect(Math.round(b.y)).toBe(10);
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(b.x + b.width).toBeGreaterThan(390 - 30);
  }
});

test('4: the menu has three options in order and closes with its button, outside tap and Escape', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await avatar(kid).click();
  await expect(menu(kid)).toHaveAccessibleName('שלום, נועם');
  const rows = menu(kid).locator('.kid-menu-row');
  const all = await rows.locator('.kid-menu-label').allInnerTexts();
  expect(all.at(-1)).toBe('מה חדש'); // added last by kids-version-menu
  const labels = all.slice(0, -1);
  expect(labels.slice(0, 2)).toEqual(['הפרופיל שלי', 'בחירת כיתה']);
  if (labels.length === 3) expect(labels[2]).toBe('הגדרות'); // settings only when there is something to set
  await menu(kid).getByRole('button', { name: 'סגירה' }).click();
  await expect(kid.getByRole('dialog')).toHaveCount(0);
  await avatar(kid).click();
  await kid.mouse.click(195, 640);
  await expect(kid.getByRole('dialog')).toHaveCount(0);
  await avatar(kid).click();
  await kid.keyboard.press('Escape');
  await expect(kid.getByRole('dialog')).toHaveCount(0);
});

test('5: closing or cancelling a dialog goes back to the menu; the menu goes back to the map', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await avatar(kid).click();
  await menu(kid).locator('.kid-menu-row', { hasText: 'הפרופיל שלי' }).click();
  await kid.getByRole('button', { name: 'ביטול' }).click();
  await expect(menu(kid)).toBeVisible();
  await kid.getByRole('button', { name: /בחירת כיתה/ }).click();
  await kid.getByRole('button', { name: 'חזרה' }).click();
  await expect(menu(kid)).toBeVisible();
  await kid.getByRole('button', { name: /בחירת כיתה/ }).click();
  await kid.keyboard.press('Escape');
  await expect(menu(kid)).toBeVisible();
  await kid.keyboard.press('Escape');
  await expect(kid.getByRole('dialog')).toHaveCount(0);
});

test('6–8: the child changes name and avatar; it stays after reload and on the parents\' app; an empty name cannot be saved', async ({ browser }) => {
  const { parent, kid } = await linkedKid(browser);
  await avatar(kid).click();
  await menu(kid).locator('.kid-menu-row', { hasText: 'הפרופיל שלי' }).click();
  const dlg = kid.getByRole('dialog', { name: 'הפרופיל שלי' });
  const field = dlg.getByLabel('שם', { exact: true });
  await expect(field).toHaveValue('נועם');
  await field.fill('   ');
  await expect(dlg.getByRole('button', { name: 'שמירה' })).toBeDisabled();
  await expect(field).toHaveAttribute('maxlength', '20');
  await field.fill('נועמי');
  await dlg.getByRole('button', { name: 'פנדה' }).click();
  await dlg.getByRole('button', { name: 'שמירה' }).click();
  await expect(menu(kid)).toHaveAccessibleName('שלום, נועמי');
  await expect(avatar(kid)).toContainText('🐼');
  await kid.keyboard.press('Escape');
  await kid.reload();
  await expect(avatar(kid)).toContainText('🐼');
  await expectKidName(kid, 'נועמי');
  await parent.goto('/learn-math/parents/');
  await expect(parent.getByRole('button', { name: /נועמי/ })).toBeVisible();
});

test('9–11: the grade dialog shows eight grades in their styles, marks the current one, and picking one changes the map', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await avatar(kid).click();
  await kid.getByRole('button', { name: /בחירת כיתה/ }).click();
  const dlg = kid.getByRole('dialog', { name: 'לאיזו כיתה הולכים?' });
  const cards = dlg.locator('.kid-grade-card');
  await expect(cards).toHaveCount(8);
  await expect(dlg.locator('[aria-current="true"]')).toHaveAccessibleName(/^כיתה ב׳/);
  for (const [label, style] of [['כיתה ג׳', 'treehouse'], ['כיתה ד׳', 'wooden'], ['כיתה ה׳', 'library'], ['כיתה ז׳', 'observatory']]) {
    await expect(dlg.getByRole('button', { name: new RegExp(`^${label}`) }).locator('img')).toHaveAttribute('src', new RegExp(`${style}-l3`));
  }
  await dlg.getByRole('button', { name: /^כיתה ז׳/ }).click();
  await expect(kid.getByRole('dialog')).toHaveCount(0);
  await expect(kid.locator('.world-grade-sign')).toHaveText('כיתה ז׳'); // only the grade since the UX pass
  await expect(kid.locator('.world-school-open .world-art').first()).toHaveAttribute('src', /observatory-l1/);
  await kid.reload();
  await expect(kid.locator('.world-grade-sign')).toContainText('כיתה ז׳');
});

test('13: a child not linked yet can open the menu, rename and switch grade; topics stay locked', async ({ page }) => {
  await createKidProfile(page, 'לבד', 'כיתה א׳');
  await expect(page.getByText('מקלידים את הקוד של ההורים')).toBeVisible();
  await avatar(page).click();
  await menu(page).locator('.kid-menu-row', { hasText: 'הפרופיל שלי' }).click();
  await page.getByRole('dialog', { name: 'הפרופיל שלי' }).getByLabel('שם', { exact: true }).fill('ביחד');
  await page.getByRole('button', { name: 'שמירה' }).click();
  await expect(menu(page)).toHaveAccessibleName('שלום, ביחד');
  // Close every layer (the profile dialog, then the menu) before the next tap — with the 💡 setting the
  // menu now also has "הגדרות", and a tap while its layer is still closing lands on it.
  await expect(async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('.kid-layer')).toHaveCount(0, { timeout: 500 });
  }).toPass();
  await chooseGrade(page, 'כיתה ג׳');
  await expect(page.locator('.world-school').first()).toBeDisabled();
});

test('14: at 390×664 the corner pieces do not overlap and every dialog fits the screen', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const a = (await avatar(kid).boundingBox())!;
  const s = (await kid.locator('.world-grade-sign').boundingBox())!;
  expect(s.x + s.width).toBeLessThan(a.x);
  expect(s.x).toBeGreaterThanOrEqual(0);
  await avatar(kid).click();
  for (const open of ['הפרופיל שלי', 'בחירת כיתה']) {
    await menu(kid).locator('.kid-menu-row', { hasText: open }).click();
    const d = (await kid.locator('.kid-layer:not([inert]) .kid-dialog').boundingBox())!;
    expect(d.y).toBeGreaterThanOrEqual(0);
    expect(d.y + d.height).toBeLessThanOrEqual(664);
    await kid.keyboard.press('Escape');
    await expect(menu(kid)).toBeVisible();
  }
});

test('UX pass: tapping the grade sign opens the grade list', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await kid.locator('.world-grade-sign').click();
  await expect(kid.getByRole('dialog', { name: 'לאיזו כיתה הולכים?' })).toBeVisible();
});
