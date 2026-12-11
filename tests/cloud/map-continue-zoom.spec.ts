import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { gradeById } from '../../src/data/curriculum';

/** docs/features/map-continue-zoom/ — written from product-spec.md and design.md. */

const PLUS100 = gradeById('2').topicSets.find((t) => t.title === 'חיבור עד 100')!;
const school = (kid: Page, title: string) => kid.locator('.world-school', { hasText: title });

async function linkedKid(browser: Browser, reducedMotion: 'reduce' | 'no-preference' = 'no-preference') {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext({ reducedMotion })).newPage();
  await createKidProfile(kid, 'נועם', 'כיתה ב׳');
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return kid;
}

/** Starts a lesson in PLUS100 through the API and answers `n` questions, leaving it half-way. */
async function leaveHalfway(kid: Page, n: number) {
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (path: string, body?: unknown) =>
    fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body ?? {}) }).then((r) => r.json());
  const s = await call('/child/session', { gradeId: '2', topicId: PLUS100.id });
  for (let i = 0; i < n; i++) await call(`/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: true });
  await kid.reload();
}

test('M1: a school never opened says only "מחכה לך", and so does the professor', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await expect(school(kid, PLUS100.title).locator('.world-plate-sub')).toHaveText('מחכה לך');
  await expect(kid.locator('.world-bubble')).toHaveText(/^שלום נועם! ".+" מחכה לך\. נציץ פנימה\?$/);
  await expect(kid.getByText('עוד לא ביקרת')).toHaveCount(0);
});

test('M2: a lesson left half-way: its sign turns into "▶ ממשיכים משאלה 4" with a progress bar', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await leaveHalfway(kid, 3);
  const s = school(kid, PLUS100.title);
  await expect(s).toHaveClass(/world-school-halfway/);
  await expect(s.locator('.world-plate-resume')).toHaveText('▶ממשיכים משאלה 4');
  await expect(s.locator('.world-plate-bar > span')).toHaveAttribute('style', /width: 30%/);
  await expect(s).toHaveAttribute('aria-label', `${PLUS100.title}, ממשיכים משאלה 4 מתוך 10`);
  await expect(kid.locator('.world-school-halfway')).toHaveCount(1);
  await expect(kid.locator('.world-bubble')).toHaveText(`שלום נועם! עצרנו באמצע "${PLUS100.title}". ממשיכים?`);
});

test('M2: the half-way school goes straight back into the lesson, at that question', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await leaveHalfway(kid, 3);
  await school(kid, PLUS100.title).click();
  await expect(kid.locator('.world-map-zoom')).toHaveCount(1);
  await expect(kid.locator('.world')).toHaveCount(0);
  await expect(kid.locator('.world-sheet')).toHaveCount(0);
  await expect(kid.locator('.progress')).toHaveText('שאלה 4 מתוך 10');
});

test('M3 (school-open-motion): opening a school, the map scrolls to it and the sheet fades in; nothing flies; closing fades it out', async ({ browser }) => {
  const kid = await linkedKid(browser);
  // The fade lasts 400ms: record that it played rather than racing to see it.
  await kid.evaluate(() => {
    new MutationObserver(() => { if (document.querySelector('.world-sheet-in')) (window as unknown as { faded: boolean }).faded = true; })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  });
  await school(kid, PLUS100.title).click();
  await expect.poll(() => kid.evaluate(() => (window as unknown as { faded?: boolean }).faded === true)).toBe(true);
  await expect(kid.locator('.world-sheet-open')).toHaveCount(1);
  await expect(kid.getByRole('dialog')).toBeVisible();
  // The building stays where it is on the map; no copy of it moves anywhere.
  await expect(school(kid, PLUS100.title).locator('.world-art')).toBeVisible();
  await expect(kid.locator('.world-ghost')).toHaveCount(0);
  await kid.getByRole('button', { name: 'סגירה' }).click();
  await expect(kid.getByRole('dialog')).toHaveCount(0);
});

test('M3: with reduced motion nothing moves — the sheet opens and closes at once', async ({ browser }) => {
  const kid = await linkedKid(browser, 'reduce');
  await school(kid, PLUS100.title).click();
  await expect(kid.getByRole('dialog')).toBeVisible({ timeout: 300 });
  await expect(kid.locator('.world-ghost')).toHaveCount(0);
  await kid.keyboard.press('Escape');
  await expect(kid.getByRole('dialog')).toHaveCount(0, { timeout: 300 });
});

test('M3: a second tap while the sheet opens does nothing more', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await school(kid, PLUS100.title).click();
  await school(kid, PLUS100.title).dispatchEvent('click');
  await expect(kid.locator('.world-sheet-open')).toHaveCount(1);
  await expect(kid.locator('.world-ghost')).toHaveCount(0);
  await expect(kid.getByRole('dialog')).toHaveCount(1);
});
