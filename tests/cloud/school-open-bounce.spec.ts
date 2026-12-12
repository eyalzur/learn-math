import { test, expect, type Browser } from '@playwright/test';
import { createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';

/** docs/features/school-open-bounce/ — written from product-spec.md and design.md. */

async function linkedKid(browser: Browser) {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', 'כיתה ב׳');
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return kid;
}

test('M1+M2: the school springs to the middle of the screen, passing it a little, then the sheet pops open with a bounce', async ({ browser }) => {
  const kid = await linkedKid(browser);
  // A school the page can bring all the way to the middle: neither at the top nor at the bottom of the map.
  const id = await kid.evaluate(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const ok = [...document.querySelectorAll<HTMLElement>('.world-school:not([disabled])')].find((s) => {
      const r = s.querySelector('.world-art')!.getBoundingClientRect();
      const want = scrollY + r.top + r.height / 2 - innerHeight / 2;
      return want > 40 && want < max - 40;
    });
    return ok?.dataset.topic ?? null;
  });
  expect(id, 'a school away from the map\'s edges').not.toBeNull();
  // Record, frame by frame, where the building is and how big the sheet is.
  await kid.evaluate((id) => {
    const w = window as unknown as { ys: number[]; scales: number[] };
    w.ys = []; w.scales = [];
    const t0 = performance.now();
    const f = () => {
      const r = document.querySelector(`.world-school[data-topic="${CSS.escape(id!)}"] .world-art`)!.getBoundingClientRect();
      w.ys.push(r.top + r.height / 2);
      const sheet = document.querySelector('.world-sheet');
      if (sheet) w.scales.push(new DOMMatrix(getComputedStyle(sheet).transform).a);
      if (performance.now() - t0 < 2600) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }, id);
  await kid.locator(`.world-school[data-topic="${id}"]`).click();
  await expect(kid.locator('.world-sheet-open')).toHaveCount(1, { timeout: 4000 });
  await kid.waitForTimeout(2700);
  const { ys, scales, mid, start } = await kid.evaluate(() => {
    const w = window as unknown as { ys: number[]; scales: number[] };
    return { ys: w.ys, scales: w.scales, mid: innerHeight / 2, start: w.ys[0] };
  });
  // It ends in the middle of the screen.
  expect(Math.abs(ys.at(-1)! - mid)).toBeLessThan(4);
  // On the way it passes the middle and comes back: a bounce, not a stop.
  const past = start < mid ? Math.max(...ys) - mid : mid - Math.min(...ys);
  expect(past).toBeGreaterThan(6);
  // The sheet grows past its full size and settles back to it.
  expect(Math.max(...scales)).toBeGreaterThan(1.005);
  expect(scales.at(-1)).toBeCloseTo(1, 3);
  await expect(kid.getByRole('dialog')).toBeVisible();
});

test('M3: a school at the edge of the map bounces too, and nothing is left moved once the sheet is open', async ({ browser }) => {
  const kid = await linkedKid(browser);
  // A school the page cannot scroll all the way to the middle (near the top or the bottom of the map):
  // there the map itself takes the bounce.
  const id = await kid.evaluate(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const edge = [...document.querySelectorAll<HTMLElement>('.world-school:not([disabled])')].find((s) => {
      const r = s.querySelector('.world-art')!.getBoundingClientRect();
      const want = scrollY + r.top + r.height / 2 - innerHeight / 2;
      return want < -40 || want > max + 40;
    });
    return edge?.dataset.topic ?? null;
  });
  expect(id, 'a school near the map\'s edge').not.toBeNull();
  const first = kid.locator(`.world-school[data-topic="${id}"]`);
  await kid.evaluate(() => {
    const w = window as unknown as { moved: boolean };
    w.moved = false;
    const t0 = performance.now();
    const f = () => {
      if ((document.querySelector('.world-map') as HTMLElement).style.translate) w.moved = true;
      if (performance.now() - t0 < 1500) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  await first.click();
  await expect(kid.locator('.world-sheet-open')).toHaveCount(1, { timeout: 4000 });
  expect(await kid.evaluate(() => (window as unknown as { moved: boolean }).moved)).toBe(true);
  expect(await kid.locator('.world-map').evaluate((m) => (m as HTMLElement).style.translate)).toBe('');
});
