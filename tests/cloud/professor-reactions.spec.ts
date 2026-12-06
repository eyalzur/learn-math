import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { answerQuestion } from '../e2e/helpers/answerQuestion';
import { gradeById } from '../../src/data/curriculum';

// docs/features/professor-reactions/product-spec.md — the professor reacts to every answer in practice.
const PLUS100 = gradeById('2').topicSets.find((t) => t.title === 'חיבור עד 100')!;
const CHEER = ['יופי!', 'כל הכבוד!', 'מעולה!', 'בדיוק!', 'איזה יופי!'];
const COMFORT = ['אופס, קורה', 'לא נורא, נמשיך', 'אוי, כמעט!', 'נלמד מזה'];

type Q = { answer: number | string };

/** A linked kid in a "חיבור עד 100" lesson, plus the lesson's questions as the server holds them —
 *  kept current from each answer's response (the server may swap the next question). */
async function inLesson(browser: Browser): Promise<{ kid: Page; questions: Q[]; index: () => number }> {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', 'כיתה ב׳');
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (path: string, body: unknown) =>
    fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) }).then((r) => r.json());
  const s = await call('/child/session', { gradeId: '2', topicId: PLUS100.id });
  const questions: Q[] = [...s.questions];
  const first = await call(`/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: true });
  if (first.nextQuestion) questions[first.index] = first.nextQuestion;
  let at = 1;
  kid.on('response', async (r) => {
    if (!r.url().includes('/answer') || r.request().method() !== 'POST') return;
    const body = await r.json().catch(() => null);
    if (body?.nextQuestion) questions[body.index] = body.nextQuestion;
  });
  await kid.reload();
  await expect(kid.getByRole('status', { name: 'חשבונדו' })).toHaveCount(0);
  await kid.locator('.world-school', { hasText: PLUS100.title }).click(); // resumes at question 2
  await expect(kid.locator('.answer-input')).toBeEnabled();
  return { kid, questions, index: () => at++ };
}

const reaction = (kid: Page) => kid.locator('.prof-reaction');

test('AC1+3: a right answer — the professor cheers beside "נכון מאוד!", in different poses and lines', async ({ browser }) => {
  const { kid, questions, index } = await inLesson(browser);
  const lines = new Set<string>();
  const poses = new Set<string>();
  for (let n = 0; n < 3; n++) {
    await answerQuestion(kid, questions[index()].answer);
    await expect(kid.locator('.feedback.correct')).toBeVisible();
    await expect(reaction(kid)).toBeVisible();
    lines.add((await reaction(kid).locator('.prof-reaction-bubble').innerText()).trim());
    poses.add((await reaction(kid).locator('.prof').getAttribute('class')) ?? '');
    await expect(kid.locator('.answer-input')).toBeEnabled({ timeout: 5000 }); // moved on by itself, no tap
    await expect(reaction(kid)).toHaveCount(0);
  }
  expect(lines.size).toBe(3);
  expect(poses.size).toBe(3);
  for (const l of lines) {
    expect(CHEER).toContain(l);
    expect(l.split(/\s+/).length).toBeLessThanOrEqual(3);
  }
});

test('AC2+3+4: a wrong answer — a kind reaction, different each time, and the lesson goes on with "הבא"', async ({ browser }) => {
  const { kid, index } = await inLesson(browser);
  const lines = new Set<string>();
  const poses = new Set<string>();
  for (let n = 0; n < 3; n++) {
    index();
    await answerQuestion(kid, 999999);
    await expect(reaction(kid)).toBeVisible();
    lines.add((await reaction(kid).locator('.prof-reaction-bubble').innerText()).trim());
    poses.add((await reaction(kid).locator('.prof').getAttribute('class')) ?? '');
    // Nothing on the screen is covered: the "הבא" button is still the one that gets the tap.
    await kid.getByRole('button', { name: /^(הבא|סיום)$/ }).click();
    await expect(reaction(kid)).toHaveCount(0);
  }
  expect(lines.size).toBe(3);
  expect(poses.size).toBe(3);
  for (const l of lines) {
    expect(COMFORT).toContain(l);
    expect(l.split(/\s+/).length).toBeLessThanOrEqual(3);
  }
});

test('AC6: reduced motion — the reaction shows a still pose', async ({ browser }) => {
  const { kid, questions, index } = await inLesson(browser);
  await kid.emulateMedia({ reducedMotion: 'reduce' });
  await answerQuestion(kid, questions[index()].answer);
  await expect(reaction(kid)).toBeVisible();
  const anim = await reaction(kid).locator('.prof').evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe('none');
});
