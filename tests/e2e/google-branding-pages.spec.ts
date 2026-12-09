import { test, expect } from '@playwright/test';

// docs/features/google-branding-pages — the public pages Google's branding check reads.

test('the home page describes the app and links to both apps and the privacy policy', async ({ page }) => {
  await page.goto('/learn-math/about.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('חשבונדו');
  await expect(page.getByRole('link', { name: 'לאפליקציית הילדים' })).toHaveAttribute('href', 'next/');
  await expect(page.getByRole('link', { name: 'להורים' })).toHaveAttribute('href', 'next/parents/');
  await page.getByRole('link', { name: 'מדיניות הפרטיות' }).click();
  await expect(page).toHaveURL(/\/learn-math\/privacy\.html$/);
});

test('the privacy policy has every section, in Hebrew and English, and the contact address', async ({ page }) => {
  await page.goto('/learn-math/privacy.html');
  for (const h of ['מה נשמר', 'למה', 'מה לא עושים', 'איפה המידע נשמר', 'מחיקה', 'יצירת קשר', 'Privacy policy (English)']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('a[href="mailto:math.doctoric@gmail.com"]')).toHaveCount(2);
  await expect(page.locator('body')).not.toContainText('__CONTACT__');
});
