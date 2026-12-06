import { test, expect } from '@playwright/test';
import { createKidProfile } from './helpers';

// docs/features/kids-no-bounce — the kids' app does not bounce past its edges like a web page.
test('AC1: the kids\' app turns off overscroll on the page root', async ({ page }) => {
  await createKidProfile(page, 'נועם', 'כיתה ב׳');
  const o = await page.evaluate(() => [getComputedStyle(document.documentElement).overscrollBehaviorY, getComputedStyle(document.body).overscrollBehaviorY]);
  expect(o).toEqual(['none', 'none']);
});

test('AC3: the parents\' app is unchanged', async ({ page }) => {
  await page.goto('/learn-math/parents/');
  const o = await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY);
  expect(o).toBe('auto');
});
