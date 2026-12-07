import { test, expect } from '@playwright/test';
import { createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';

/** docs/features/family-account-delete/ — written from product-spec.md and design.md. */

test('1: the privacy screen says what is kept and links to the full policy', async ({ page }) => {
  await signInAsParent(page, uniqueEmail());
  await page.getByRole('button', { name: 'פרטיות' }).click();
  await expect(page.getByRole('heading', { name: 'פרטיות', exact: true })).toBeVisible();
  await expect(page.getByText('אין פרסומות, אין כלי מעקב')).toBeVisible();
  await expect(page.getByRole('link', { name: 'מדיניות הפרטיות המלאה' })).toHaveAttribute('href', /privacy\.html$/);
  await expect(page.getByRole('heading', { name: 'מחיקת החשבון' })).toBeVisible();
});

test('2: deleting needs a second step where the parent types "מחק"; cancel keeps everything', async ({ page }) => {
  await signInAsParent(page, uniqueEmail());
  await page.getByRole('button', { name: 'פרטיות' }).click();
  await page.getByRole('button', { name: 'מחיקת החשבון' }).click();
  const dlg = page.getByRole('dialog', { name: 'מחיקת החשבון' });
  const go = dlg.getByRole('button', { name: 'מחקו את החשבון' });
  await expect(go).toBeDisabled();
  await dlg.getByLabel('כדי לאשר, כתבו: מחק').fill('מח');
  await expect(go).toBeDisabled();
  await dlg.getByLabel('כדי לאשר, כתבו: מחק').fill('מחק');
  await expect(go).toBeEnabled();
  await dlg.getByRole('button', { name: 'ביטול' }).click();
  await expect(dlg).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'פרטיות', exact: true })).toBeVisible();
});

test('3: deleting removes the family: the parent is signed out, the child is disconnected, a new sign-in starts empty', async ({ browser }) => {
  const email = uniqueEmail();
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, email);
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', 'כיתה ב׳');
  await linkKid(kid, code);
  await parent.goto('/learn-math/parents/');
  await expect(parent.getByText('נועם')).toBeVisible();

  await parent.getByRole('button', { name: 'פרטיות' }).click();
  await parent.getByRole('button', { name: 'מחיקת החשבון' }).click();
  const dlg = parent.getByRole('dialog', { name: 'מחיקת החשבון' });
  await dlg.getByLabel('כדי לאשר, כתבו: מחק').fill('מחק');
  await dlg.getByRole('button', { name: 'מחקו את החשבון' }).click();
  await expect(parent.getByRole('button', { name: 'כניסה' })).toBeVisible(); // back at the sign-in screen

  await kid.reload();
  await expect(kid.getByRole('button', { name: 'פרופיל חדש' })).toBeVisible(); // the device is back at the start

  await signInAsParent(parent, email);
  await expect(parent.getByText('עוד לא חיברתם ילדים')).toBeVisible();
});
