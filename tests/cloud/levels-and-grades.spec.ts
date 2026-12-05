import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { answerQuestion } from '../e2e/helpers/answerQuestion';
import { gradeById } from '../../src/data/curriculum';

/**
 * docs/features/cloud-levels-and-grades/ — written from product-spec.md and design.md.
 * Lessons are mostly driven through the same calls the app makes (fast, exact control of
 * how many answers are right); the screens the spec describes are then checked in the app.
 */

const PLUS100 = gradeById('2').topicSets.find((t) => t.title === 'חיבור עד 100')!;

async function linkedKid(browser: Browser, grade = 'כיתה ב׳') {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', grade);
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return { parent, kid };
}

/** The app's own calls, with the child's token from the page. */
async function api(kid: Page) {
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (method: string, path: string, body?: unknown) =>
    fetch(API + path, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: body === undefined ? undefined : JSON.stringify(body) }).then(async (r) => ({ status: r.status, json: await r.json() }));
  return {
    start: async (topicId: string, level?: number, gradeId = '2') => (await call('POST', '/child/session', { gradeId, topicId, ...(level !== undefined ? { level } : {}) })),
    answer: (sid: string, correct: boolean) => call('POST', `/child/session/${encodeURIComponent(sid)}/answer`, { correct }),
    finish: (sid: string) => call('POST', `/child/session/${encodeURIComponent(sid)}/finish`),
    /** A whole lesson with `right` correct answers (the first ones). */
    play: async (topicId: string, right: number, level?: number) => {
      const s = (await call('POST', '/child/session', { gradeId: '2', topicId, ...(level !== undefined ? { level } : {}) })).json;
      for (let i = 0; i < s.questions.length; i++) await call('POST', `/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: i < right });
      return (await call('POST', `/child/session/${encodeURIComponent(s.sessionId)}/finish`)).json;
    },
  };
}

const card = (kid: Page, title: string) => kid.locator('.world-school', { hasText: title });

/** docs/features/school-world M3: a tap opens the school; the lesson starts from its button. */
async function enter(kid: Page, title: string) {
  await card(kid, title).click();
  await kid.getByRole('dialog').getByRole('button', { name: /^נכנסים לשיעור/ }).click();
}

/** Plays a lesson in the app up to its last question through the calls, then answers the
 *  last one on screen (right or wrong), so the end-of-lesson screen is the real one. */
async function finishOnScreen(kid: Page, right: number, level?: number) {
  const a = await api(kid);
  const s = (await a.start(PLUS100.id, level)).json;
  for (let i = 0; i < 9; i++) await a.answer(s.sessionId, i < right - 1);
  await kid.reload();
  await card(kid, PLUS100.title).click();
  await expect(kid.getByText('שאלה 10 מתוך 10')).toBeVisible();
  const last = s.questions[9];
  await answerQuestion(kid, right >= 1 ? last.answer : 999999);
  const next = kid.getByRole('button', { name: /הבא|לתוצאה|סיום/ });
  if (await next.isVisible().catch(() => false)) await next.click();
  await expect(kid.locator('.level-score')).toBeVisible();
}

test('M1: the home screen has a grade row; choosing another grade shows its topics, and reopening returns to it', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const row = kid.getByRole('group', { name: 'בחירת כיתה' });
  await expect(row.getByRole('button')).toHaveCount(8); // א׳–ח׳ (docs/features/all-grades-topics)
  await expect(row.getByRole('button', { name: 'כיתה ב׳' })).toHaveAttribute('aria-pressed', 'true');
  await expect(card(kid, 'חיבור עד 100')).toBeVisible();
  await row.getByRole('button', { name: 'כיתה ו׳' }).click();
  await expect(row.getByRole('button', { name: 'כיתה ו׳' })).toHaveAttribute('aria-pressed', 'true');
  await expect(card(kid, 'שברים פשוטים')).toBeVisible();
  await expect(card(kid, 'חיבור עד 100')).toHaveCount(0);
  // a lesson in the chosen grade
  await enter(kid, 'שברים פשוטים');
  await expect(kid.getByText('שאלה 1 מתוך 10')).toBeVisible();
  await kid.reload();
  await expect(kid.getByRole('group', { name: 'בחירת כיתה' }).getByRole('button', { name: 'כיתה ו׳' })).toHaveAttribute('aria-pressed', 'true');
});

test('M1: a child not linked yet can switch grade too; the topics stay locked', async ({ page }) => {
  await createKidProfile(page, 'לבד', 'כיתה א׳');
  await page.getByRole('group', { name: 'בחירת כיתה' }).getByRole('button', { name: 'כיתה ח׳' }).click();
  // Exact title: "משוואות" is also inside "מערכת של שתי משוואות" (docs/features/all-grades-topics).
  await expect(page.getByRole('button', { name: 'משוואות, נעול', exact: true })).toBeDisabled();
  await expect(page.getByText('הקלידו את הקוד של ההורים')).toBeVisible();
  await expect(page.getByText(/רמה (קלה|בינונית|קשה)/)).toHaveCount(0);
});

test('M1: level and score are kept per grade and topic — another grade is untouched', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await (await api(kid)).play(PLUS100.id, 9);
  await kid.reload();
  await expect(card(kid, PLUS100.title)).toContainText('רמה בינונית');
  await kid.getByRole('group', { name: 'בחירת כיתה' }).getByRole('button', { name: 'כיתה ו׳' }).click();
  for (const c of await kid.locator('.world-school:not([disabled])').all()) await expect(c).toContainText('עוד לא ביקרת');
});

test('M2: a topic never practised shows "רמה קלה" and "עוד לא ביקרת" (school-world wording), no stars and no 0', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const c = card(kid, PLUS100.title);
  await expect(c).toContainText('רמה קלה');
  await expect(c).toContainText('עוד לא ביקרת');
  await expect(c).not.toContainText('⭐');
  await expect(c).not.toContainText('ציון 0');
});

test('M2/M7: after lessons the card shows the level in words and the topic score out of 100', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const a = await api(kid);
  await a.play(PLUS100.id, 8); // 80 → בינונית
  await a.play(PLUS100.id, 6); // 60 → stays
  await kid.reload();
  const c = card(kid, PLUS100.title);
  await expect(c).toContainText('רמה בינונית');
  await expect(c).toContainText('ציון 70');
});

test('M3: a lesson is 10 questions, and the screen says which level it is', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await enter(kid, PLUS100.title);
  await expect(kid.getByText('שאלה 1 מתוך 10')).toBeVisible();
  await expect(kid.locator('.practice-title')).toContainText('רמה קלה');
});

test('M3: a lesson left half-way continues from the same question at the same level', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const a = await api(kid);
  await a.play(PLUS100.id, 10); // reach בינונית so the level is not the default
  const s = (await a.start(PLUS100.id)).json;
  for (let i = 0; i < 3; i++) await a.answer(s.sessionId, true);
  await kid.reload();
  await card(kid, PLUS100.title).click(); // no level dialog: it resumes
  await expect(kid.getByRole('dialog')).toHaveCount(0);
  await expect(kid.getByText('שאלה 4 מתוך 10')).toBeVisible();
  await expect(kid.locator('.practice-title')).toContainText('רמה בינונית');
});

test('M4: 8 or more right goes up, 5–7 stays, 4 or less goes down; ends are clamped', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const a = await api(kid);
  expect((await a.play(PLUS100.id, 3)).after).toBe(0); // easy, ≤4: stays easy
  expect((await a.play(PLUS100.id, 8)).after).toBe(1);
  expect((await a.play(PLUS100.id, 5)).after).toBe(1);
  expect((await a.play(PLUS100.id, 7)).after).toBe(1);
  expect((await a.play(PLUS100.id, 10)).after).toBe(2);
  expect((await a.play(PLUS100.id, 9)).after).toBe(2); // hard, 8+: stays hard
  expect((await a.play(PLUS100.id, 4)).after).toBe(1);
});

test('M4: a replay of a lower level never moves the recommended level', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const a = await api(kid);
  await a.play(PLUS100.id, 10);
  await a.play(PLUS100.id, 10); // now קשה
  const high = await a.play(PLUS100.id, 10, 0);
  expect([high.played, high.before, high.after]).toEqual([0, 2, 2]);
  const low = await a.play(PLUS100.id, 0, 0);
  expect(low.after).toBe(2);
});

test('M5: the end screen shows the score out of 100, the right count, what happened to the level, and the topic score', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await finishOnScreen(kid, 10);
  await expect(kid.locator('.level-score')).toHaveText('100');
  await expect(kid.getByText('10 מתוך 10 נכונות')).toBeVisible();
  await expect(kid.getByText('עלית לרמה בינונית!')).toBeVisible();
  await expect(kid.getByText('ציון בנושא: 100')).toBeVisible();
  await expect(kid.locator('.result-star')).toHaveCount(0);
  await kid.getByRole('button', { name: 'לשיעור הבא · רמה בינונית' }).click();
  await expect(kid.getByText('שאלה 1 מתוך 10')).toBeVisible();
  await expect(kid.locator('.practice-title')).toContainText('רמה בינונית');
});

test('M5: staying and going down are worded gently, and "חזרה לנושאים" returns home with the card updated', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await (await api(kid)).play(PLUS100.id, 10); // בינונית
  await finishOnScreen(kid, 6);
  await expect(kid.locator('.level-score')).toHaveText('60');
  await expect(kid.getByText('נשארת ברמה בינונית. 8 נכונות בשיעור הבא — ועולים!')).toBeVisible();
  await kid.getByRole('button', { name: 'חזרה לנושאים' }).click();
  await expect(card(kid, PLUS100.title)).toContainText('ציון 80');
  await finishOnScreen(kid, 3);
  await expect(kid.getByText('חוזרים לרמה קלה כדי לחזק את הבסיס.')).toBeVisible();
});

test('M6 (school-world M3): inside a school — recommended level chosen, lower ones open, higher ones locked', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await (await api(kid)).play(PLUS100.id, 9); // בינונית reached
  await kid.reload();
  await card(kid, PLUS100.title).click();
  const dialog = kid.getByRole('dialog');
  await expect(dialog.getByRole('radio', { name: 'רמה בינונית' })).toBeChecked();
  await expect(dialog.getByText('הרמה שלך').first()).toBeVisible();
  await expect(dialog.getByRole('radio', { name: 'רמה קלה' })).toBeEnabled();
  await expect(dialog.getByRole('radio', { name: /רמה קשה, נעולה/ })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'נכנסים לשיעור · רמה בינונית' })).toBeVisible();
  await dialog.getByText('קלה', { exact: true }).click();
  await dialog.getByRole('button', { name: 'נכנסים לשיעור · רמה קלה' }).click();
  await expect(kid.locator('.practice-title')).toContainText('רמה קלה');
});

test('M6 (school-world M3): ✕ and Esc close the school', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  await card(kid, PLUS100.title).click();
  await kid.getByRole('dialog').getByRole('button', { name: 'סגירה' }).click();
  await expect(kid.getByRole('dialog')).toHaveCount(0);
  await card(kid, PLUS100.title).click();
  await kid.keyboard.press('Escape');
  await expect(kid.getByRole('dialog')).toHaveCount(0);
});

test('M6: a level not reached is refused by the server too', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const r = await (await api(kid)).start(PLUS100.id, 2);
  expect(r.status).toBe(400);
});

test('M8: the kids app has no pace setting', async ({ browser }) => {
  const { kid } = await linkedKid(browser);
  const settings = kid.getByRole('button', { name: 'הגדרות' });
  if (await settings.count()) {
    await settings.click();
    await expect(kid.getByText(/קצב/)).toHaveCount(0);
    await expect(kid.getByText(/אטי|מהיר/)).toHaveCount(0);
  }
});

test('S1: the parent sees each topic\'s level and score, and the latest lessons by score and level', async ({ browser }) => {
  const { parent, kid } = await linkedKid(browser);
  const a = await api(kid);
  await a.play(PLUS100.id, 8);
  await a.play(PLUS100.id, 6);
  await parent.goto('/learn-math/parents/');
  await parent.getByRole('button', { name: /נועם/ }).click();
  const byTopic = parent.getByRole('list', { name: 'התקדמות לפי נושא' });
  await expect(byTopic).toContainText(PLUS100.title);
  await expect(byTopic).toContainText('רמה בינונית · ציון 70 · 2 תרגולים');
  const recent = parent.getByRole('list', { name: 'תרגולים אחרונים' });
  await expect(recent).toContainText('ציון 60 · רמה בינונית');
  await expect(recent).toContainText('ציון 80 · רמה קלה');
  await expect(parent.getByText(/\d+\/\d+/)).toHaveCount(0);
});
