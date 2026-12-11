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

test('M1: a school never opened says "מחכה לך", and so does the professor', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await expect(school(kid, PLUS100.title)).toContainText('רמה קלה · מחכה לך');
  await expect(kid.locator('.world-bubble')).toHaveText(/^שלום נועם! ".+" מחכה לך\. נציץ פנימה\?$/);
  await expect(kid.getByText('עוד לא ביקרת')).toHaveCount(0);
});

test('M2: a lesson left half-way: a "ממשיכים" flag on its school and the question it goes back to', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await leaveHalfway(kid, 3);
  const s = school(kid, PLUS100.title);
  await expect(s.locator('.world-resume-flag')).toHaveText('▶ממשיכים');
  await expect(s).toContainText('שאלה 4 מתוך 10');
  await expect(s).toHaveAttribute('aria-label', `${PLUS100.title}, ממשיכים משאלה 4 מתוך 10`);
  await expect(kid.locator('.world-resume-flag')).toHaveCount(1);
  await expect(kid.locator('.world-bubble')).toHaveText(`שלום נועם! עצרנו באמצע "${PLUS100.title}" — ממשיכים משאלה 4 מתוך 10?`);
});

test('M2: the half-way school goes straight back into the lesson, at that question', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await leaveHalfway(kid, 3);
  await school(kid, PLUS100.title).click();
  await expect(kid.locator('.world')).toHaveCount(0);
  await expect(kid.locator('.world-sheet')).toHaveCount(0);
  await expect(kid.locator('.progress')).toHaveText('שאלה 4 מתוך 10');
});

test('M3: tapping a school zooms the map into it before its sheet opens; closing zooms back out', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await school(kid, PLUS100.title).click();
  await expect(kid.locator('.world-map-zoom')).toHaveCount(1);
  await expect(school(kid, PLUS100.title)).toHaveClass(/world-school-zoom/);
  await expect(kid.getByRole('dialog')).toBeVisible();
  await kid.getByRole('button', { name: 'סגירה' }).click();
  await expect(kid.getByRole('dialog')).toHaveCount(0);
  await expect(kid.locator('.world-map-zoom')).toHaveCount(0);
});

test('M3: with reduced motion there is no zoom — the sheet opens at once', async ({ browser }) => {
  const kid = await linkedKid(browser, 'reduce');
  await school(kid, PLUS100.title).click();
  await expect(kid.getByRole('dialog')).toBeVisible({ timeout: 300 });
  await expect(kid.locator('.world-map-zoom')).toHaveCount(0);
});

test('M3: a second tap during the zoom does nothing more', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await school(kid, PLUS100.title).click();
  await school(kid, PLUS100.title).click({ force: true });
  await expect(kid.getByRole('dialog')).toHaveCount(1);
});

