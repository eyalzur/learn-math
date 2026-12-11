import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, chooseGrade, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { gradeById } from '../../src/data/curriculum';
import { answerQuestion } from '../e2e/helpers/answerQuestion';

/** docs/features/analogy-setting/ — written from product-spec.md and design.md. */

const avatar = (p: Page) => p.getByRole('button', { name: 'הפרופיל שלי' });
const toggle = (p: Page) => p.getByRole('switch', { name: 'דוגמאות בהסבר' });

async function linkedKid(browser: Browser, grade: string) {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', grade);
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return kid;
}

async function openSettings(kid: Page) {
  await avatar(kid).click();
  await kid.getByRole('button', { name: /הגדרות/ }).click();
  await expect(toggle(kid)).toBeVisible();
}

async function closeSettings(kid: Page) {
  await kid.keyboard.press('Escape');
  await kid.keyboard.press('Escape');
  await expect(kid.getByRole('dialog')).toHaveCount(0);
}

/** Starts a lesson in the grade's first topic (through the app's own API, so the map resumes straight into
 *  practice), answers its question wrong, and leaves the explanation on screen. */
async function wrongAnswerExplanation(kid: Page, gradeId: string) {
  const topic = gradeById(gradeId).topicSets[0];
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (path: string, body: unknown) =>
    fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) }).then((r) => r.json());
  const s = await call('/child/session', { gradeId, topicId: topic.id });
  await call(`/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: true });
  await kid.reload();
  await expect(kid.getByRole('status', { name: 'חשבונדו' })).toHaveCount(0);
  await kid.locator('.world-school', { hasText: topic.title }).click();
  await expect(kid.locator('.answer-input')).toBeEnabled();
  await answerQuestion(kid, 999999);
  await expect(kid.locator('.explanation-step').first()).toBeVisible();
}

test('1+3: the settings have "דוגמאות בהסבר" — off for grade ו׳, on for grade ב׳', async ({ browser }) => {
  const kid = await linkedKid(browser, 'כיתה ו׳');
  await openSettings(kid);
  await expect(toggle(kid)).toHaveAttribute('aria-checked', 'false');
  await closeSettings(kid);
  await chooseGrade(kid, 'כיתה ב׳');
  await openSettings(kid);
  await expect(toggle(kid)).toHaveAttribute('aria-checked', 'true');
});

test('2+5: untouched, a grade-ו׳ explanation has steps and no 💡; a grade-ב׳ one has the 💡', async ({ browser }) => {
  const kid = await linkedKid(browser, 'כיתה ו׳');
  await wrongAnswerExplanation(kid, '6');
  await expect(kid.locator('.explanation-analogy')).toHaveCount(0);

  const kid2 = await linkedKid(browser, 'כיתה ב׳');
  await wrongAnswerExplanation(kid2, '2');
  await expect(kid2.locator('.explanation-analogy')).toBeVisible();
});

test('4: switched on, it applies in grade ו׳ too, and survives a reload', async ({ browser }) => {
  const kid = await linkedKid(browser, 'כיתה ו׳');
  await openSettings(kid);
  await toggle(kid).click();
  await expect(toggle(kid)).toHaveAttribute('aria-checked', 'true');
  await closeSettings(kid);
  await kid.reload();
  await openSettings(kid);
  await expect(toggle(kid)).toHaveAttribute('aria-checked', 'true');
  await closeSettings(kid);
  await wrongAnswerExplanation(kid, '6');
  await expect(kid.locator('.explanation-analogy')).toBeVisible();
});
