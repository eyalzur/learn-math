import { test, expect } from '@playwright/test';

/** docs/features/app-name-splash/ — written from product-spec.md and design.md. */

test('1–2: opening the kids app shows the splash — the name and the professor — and it is gone after about 1.5s', async ({ page }) => {
  await page.goto('/learn-math/');
  const splash = page.getByRole('status', { name: 'חשבונדו' });
  await expect(splash).toBeVisible();
  await expect(splash.locator('.splash-name')).toHaveText('חשבונדו');
  await expect(splash.locator('.prof img.on')).toHaveCount(1); // the professor, one frame shown
  const t0 = Date.now();
  await expect(splash).toHaveCount(0, { timeout: 4000 });
  expect(Date.now() - t0).toBeLessThan(2500);
  // 6: the app is there, as before
  await expect(page.getByRole('button', { name: 'פרופיל חדש' })).toBeVisible();
  // once per opening: moving around does not bring it back
  await page.getByRole('button', { name: 'פרופיל חדש' }).click();
  await expect(page.getByRole('status', { name: 'חשבונדו' })).toHaveCount(0);
});

test('3: under reduced motion the splash shows the name without movement', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await page.goto('/learn-math/');
  const name = page.locator('.splash-name .splash-letter').first();
  await expect(name).toBeVisible();
  expect(await name.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('4–5: the shortcuts and titles are named חשבונדו (kids) and חשבונדו — הורים (parents)', async ({ page }) => {
  await page.goto('/learn-math/');
  await expect(page).toHaveTitle('חשבונדו');
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'חשבונדו');
  const kids = await (await page.request.get(new URL((await page.locator('link[rel=manifest]').getAttribute('href'))!, page.url()).toString())).json();
  expect([kids.name, kids.short_name]).toEqual(['חשבונדו', 'חשבונדו']);
  await page.goto('/learn-math/parents/');
  await expect(page).toHaveTitle('חשבונדו — הורים');
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'חשבונדו — הורים');
  const parents = await (await page.request.get(new URL((await page.locator('link[rel=manifest]').getAttribute('href'))!, page.url()).toString())).json();
  expect([parents.name, parents.short_name]).toEqual(['חשבונדו — הורים', 'חשבונדו — הורים']);
});

test('7: at 390×664 the splash fits — name and professor fully on screen', async ({ page }) => {
  await page.goto('/learn-math/');
  for (const sel of ['.splash-name', '.splash-hero']) {
    const b = (await page.locator(sel).boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(390);
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(664);
  }
});
