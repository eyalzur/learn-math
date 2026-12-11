import { test, expect, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { gradeById } from '../../src/data/curriculum';

const PLUS10 = gradeById('1').topicSets.find((t) => t.title === 'חיבור עד 10')!;
import { answerQuestion } from '../e2e/helpers/answerQuestion';

// docs/features/kids-practice-result-design — written from product-spec.md and design.md.

/** A linked grade-1 kid inside a "חיבור עד 10" lesson on a short phone, at question 2. */
async function kidInLesson(browser: Browser) {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext({ viewport: { width: 390, height: 664 } })).newPage();
  await createKidProfile(kid, 'נועם', 'כיתה א׳');
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (path: string, body: unknown) =>
    fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) }).then((r) => r.json());
  const s = await call('/child/session', { gradeId: '1', topicId: PLUS10.id });
  await call(`/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: true });
  await kid.reload();
  await expect(kid.getByRole('status', { name: 'חשבונדו' })).toHaveCount(0);
  await kid.locator('.world-school', { hasText: PLUS10.title }).click();
  await expect(kid.locator('.answer-input')).toBeEnabled();
  return kid;
}

test('AC1+2: after a wrong answer "הבא" sits in a dock stuck to the bottom, and the explanation scrolls clear of it', async ({ browser }) => {
  const kid = await kidInLesson(browser);
  await answerQuestion(kid, 999999);
  const dock = kid.locator('.practice-dock');
  await expect(dock).toBeVisible();
  await expect(dock.getByRole('button', { name: /^(הבא|סיום)$/ })).toBeVisible();
  await expect(kid.getByRole('button', { name: /^(הבא|סיום)$/ })).toHaveCount(1); // not also beside the answer
  const vh = kid.viewportSize()!.height;
  const box = async () => (await dock.boundingBox())!;
  expect(Math.round((await box()).y + (await box()).height)).toBe(vh);
  await kid.mouse.wheel(0, 5000);
  await kid.waitForTimeout(300);
  expect(Math.round((await box()).y + (await box()).height)).toBe(vh); // still there after scrolling
  const lastStep = kid.locator('.explanation-step').last();
  const stepBox = (await lastStep.boundingBox())!;
  expect(stepBox.y + stepBox.height).toBeLessThanOrEqual((await box()).y + 1);
  await dock.getByRole('button', { name: /^(הבא|סיום)$/ }).click();
  await expect(dock).toHaveCount(0);
});

test('AC3: after a right answer the dock shows the professor and no button', async ({ browser }) => {
  const kid = await kidInLesson(browser);
  const prompt = (await kid.locator('.problem-text').innerText()).replace(/\s/g, '');
  const m = prompt.match(/^(\d+)\+(\d+)=?$/);
  test.skip(!m, `not a plain sum: ${prompt}`);
  await answerQuestion(kid, Number(m![1]) + Number(m![2]));
  await expect(kid.locator('.practice-dock .prof-reaction')).toBeVisible();
  await expect(kid.locator('.practice-dock button')).toHaveCount(0);
});
