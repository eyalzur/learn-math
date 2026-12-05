import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { answerQuestion } from '../e2e/helpers/answerQuestion';
import { gradeById } from '../../src/data/curriculum';

/** docs/features/school-world/ — written from product-spec.md and design.md. */

const PLUS100 = gradeById('2').topicSets.find((t) => t.title === 'חיבור עד 100')!;
const school = (kid: Page, title: string) => kid.locator('.world-school', { hasText: title });

async function linkedKid(browser: Browser, grade = 'כיתה ב׳') {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
  await createKidProfile(kid, 'נועם', grade);
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return kid;
}

async function calls(kid: Page) {
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (path: string, body?: unknown) =>
    fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body ?? {}) }).then((r) => r.json());
  return {
    start: (topicId: string) => call('/child/session', { gradeId: '2', topicId }),
    answer: (sid: string, correct: boolean) => call(`/child/session/${encodeURIComponent(sid)}/answer`, { correct }),
    play: async (topicId: string, right: number) => {
      const s = await call('/child/session', { gradeId: '2', topicId });
      for (let i = 0; i < s.questions.length; i++) await call(`/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: i < right });
      return call(`/child/session/${encodeURIComponent(s.sessionId)}/finish`);
    },
  };
}

test('M1: every topic of the grade is a school on the path, with a sign: name and "רמה קלה · עוד לא ביקרת"', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const titles = gradeById('2').topicSets.map((t) => t.title);
  await expect(kid.locator('.world-school')).toHaveCount(titles.length);
  for (const t of gradeById('2').topicSets.filter((x) => x.reviewed)) {
    await expect(school(kid, t.title)).toContainText('רמה קלה · עוד לא ביקרת');
  }
  await expect(kid.locator('.world-path')).toBeVisible();
  await expect(kid.getByText('מה נתרגל היום?')).toHaveCount(0);
});

test('M1/M2: the building follows the grade\'s style and the level; the sign shows level and score', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await (await calls(kid)).play(PLUS100.id, 9); // → בינונית, score 90
  await kid.reload();
  const s = school(kid, PLUS100.title);
  await expect(s).toContainText('רמה בינונית · ציון 90');
  await expect(s).toHaveAttribute('aria-label', `${PLUS100.title}, רמה בינונית · ציון 90`);
  await expect(s.locator('.world-art')).toHaveAttribute('src', /greek-l2/);
  await expect(school(kid, 'חיסור עד 100').locator('.world-art')).toHaveAttribute('src', /greek-l1/);
  const tabs = kid.getByRole('group', { name: 'בחירת כיתה' });
  for (const [label, style] of [['כיתה א׳', 'israeli'], ['כיתה ו׳', 'bauhaus'], ['כיתה ח׳', 'classic']]) {
    await tabs.getByRole('button', { name: label }).click();
    await expect(kid.locator('.world-school-open .world-art').first()).toHaveAttribute('src', new RegExp(`${style}-l1`));
  }
});

test('M2: the header greets the child and has the eight grades and ⚙️', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await expect(kid.getByText('שלום נועם!').first()).toBeVisible();
  await expect(kid.getByRole('group', { name: 'בחירת כיתה' }).getByRole('button')).toHaveCount(8); // א׳–ח׳ (docs/features/all-grades-topics)
  // ⚙️ shows only when there is something to set (read-aloud needs speech support in the browser).
  const gear = kid.getByRole('button', { name: 'הגדרות' });
  if (await gear.count()) {
    await gear.click();
    await expect(kid.getByRole('dialog')).toBeVisible();
  }
});

test('M3: inside a school — level, topic score, the three buildings, the latest lessons, and the start button', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const c = await calls(kid);
  await c.play(PLUS100.id, 6);
  await c.play(PLUS100.id, 8);
  await kid.reload();
  await school(kid, PLUS100.title).click();
  const sheet = kid.getByRole('dialog', { name: PLUS100.title });
  await expect(sheet.getByText('הרמה שלך').first()).toBeVisible();
  await expect(sheet.getByText('ציון בנושא')).toBeVisible();
  await expect(sheet.locator('.world-stat-big').nth(1)).toHaveText('70');
  await expect(sheet.getByText('הבניינים של השיעור')).toBeVisible();
  await expect(sheet.getByRole('radio')).toHaveCount(3);
  await expect(sheet.locator('.world-history li')).toHaveCount(2);
  await expect(sheet.locator('.world-history li').first()).toContainText('80');
  await expect(sheet.locator('.world-history li').first()).toContainText('רמה קלה');
  await sheet.getByRole('button', { name: 'נכנסים לשיעור · רמה בינונית' }).click();
  await expect(kid.getByText('שאלה 1 מתוך 10')).toBeVisible();
});

test('M3: a school never visited says so inside', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await school(kid, PLUS100.title).click();
  await expect(kid.getByText('עוד לא היו שיעורים כאן. השיעור הראשון מחכה!')).toBeVisible();
});

test('M3: a lesson left half-way resumes straight from the school, without opening it', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const c = await calls(kid);
  const s = await c.start(PLUS100.id);
  await c.answer(s.sessionId, true);
  await kid.reload();
  await school(kid, PLUS100.title).click();
  await expect(kid.getByText('שאלה 2 מתוך 10')).toBeVisible();
});

test('M4: the professor points at the school closest to growing; a tap hides and shows the bubble', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await (await calls(kid)).play(PLUS100.id, 6);
  await kid.reload();
  const bubble = kid.locator('.world-bubble');
  await expect(bubble).toHaveText(`שלום נועם! השיעור ${PLUS100.title} כמעט גדל. עוד שיעור טוב אחד — ונבנה קומה!`);
  await kid.getByRole('button', { name: 'הפרופסור' }).click();
  await expect(bubble).toHaveCount(0);
  await kid.getByRole('button', { name: 'הפרופסור' }).click();
  await expect(bubble).toBeVisible();
});

test('M4: with nothing practised the professor suggests a school not visited yet', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await expect(kid.locator('.world-bubble')).toHaveText(/^שלום נועם! יש שיעור שעוד לא ביקרת בו: .+\. נציץ פנימה\?$/);
});

test('M5: after a lesson that raised the level, back on the map the school upgrades and the professor cheers', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const c = await calls(kid);
  const s = await c.start(PLUS100.id);
  for (let i = 0; i < 9; i++) await c.answer(s.sessionId, true);
  await kid.reload();
  await school(kid, PLUS100.title).click(); // resumes at question 10
  await answerQuestion(kid, s.questions[9].answer);
  await kid.getByRole('button', { name: 'חזרה לנושאים' }).click();
  const up = school(kid, PLUS100.title);
  await expect(up).toHaveClass(/world-upgrading/);
  await expect(up.locator('.world-art')).toHaveAttribute('src', /greek-l2/);
  await expect(kid.locator('.world-bubble')).toHaveText(`וואו, נועם! השיעור ${PLUS100.title} גדל — עלית לרמה בינונית!`);
});

test('M6: a child not linked yet sees locked construction sites, the code panel, and no professor', async ({ page }) => {
  await createKidProfile(page, 'לבד', 'כיתה ב׳');
  const s = school(page, PLUS100.title);
  await expect(s).toBeDisabled();
  await expect(s).toContainText('נעול');
  await expect(s.locator('.world-art')).toHaveAttribute('src', /school-locked/);
  await expect(page.getByText('הקלידו את הקוד של ההורים')).toBeVisible();
  await expect(page.getByRole('button', { name: 'הפרופסור' })).toHaveCount(0);
});

test('M8: every school is at least 44px to tap', async ({ browser }) => {
  const kid = await linkedKid(browser);
  for (const b of await kid.locator('.world-school').all()) {
    const box = await b.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

// Revision 2 (product-spec.md "Revision 2 — 2026-11-29").

test('R1: touching a building does not move it sideways (only the press dip)', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const s = school(kid, PLUS100.title);
  const before = (await s.boundingBox())!;
  await s.hover();
  await kid.mouse.down();
  const pressed = (await s.boundingBox())!;
  expect(Math.abs(pressed.x - before.x)).toBeLessThan(1);
  expect(Math.abs(pressed.y - before.y)).toBeLessThanOrEqual(6);
  await kid.mouse.move(0, 0);
  await kid.mouse.up();
});

test('R2/R5: the first topic is the bottom building, the last is on top, and the path ends at both', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const titles = gradeById('2').topicSets.map((t) => t.title);
  const tops: number[] = [];
  for (const t of titles) tops.push((await school(kid, t).boundingBox())!.y);
  for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeLessThan(tops[i - 1]);
  const path = (await kid.locator('.world-path-fill').boundingBox())!;
  const first = (await school(kid, titles[0]).boundingBox())!;
  const last = (await school(kid, titles[titles.length - 1]).boundingBox())!;
  expect(path.y).toBeGreaterThanOrEqual(last.y);
  expect(path.y + path.height).toBeLessThanOrEqual(first.y + first.height);
});

test('R3: the map opens at the bottom, also after switching grade', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const atBottom = () => kid.evaluate(() => Math.abs(window.scrollY + window.innerHeight - document.documentElement.scrollHeight) < 4);
  await expect.poll(atBottom).toBe(true);
  await kid.evaluate(() => window.scrollTo(0, 0));
  await kid.getByRole('group', { name: 'בחירת כיתה' }).getByRole('button', { name: 'כיתה ו׳' }).click();
  await expect.poll(atBottom).toBe(true);
});

test('R6: the header stays at the top while scrolling, in one compact row', async ({ browser }) => {
  const kid = await linkedKid(browser);
  const top = kid.locator('.world-top');
  for (const y of [0, 100000]) {
    await kid.evaluate((v) => window.scrollTo(0, v), y);
    await expect.poll(async () => Math.round((await top.boundingBox())!.y)).toBe(0);
  }
  expect((await top.boundingBox())!.height).toBeLessThanOrEqual(60);
});

test('R4: nothing on the map or inside a topic says "בית ספר"', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await expect(kid.locator('.world')).not.toContainText(/בית ה?ספר|בתי ה?ספר/);
  await school(kid, PLUS100.title).click();
  await expect(kid.getByRole('dialog', { name: PLUS100.title })).not.toContainText(/בית ה?ספר|בתי ה?ספר/);
});

test('eight grades: the greeting stays, the grade row scrolls sideways, and the chosen grade is in view', async ({ browser }) => {
  // docs/features/all-grades-topics — א׳–ח׳ no longer fit one phone row beside the greeting;
  // the user's decision (2026-12-05) is a row that scrolls sideways, still one row.
  const kid = await linkedKid(browser, 'כיתה ח׳');
  await expect(kid.getByText('שלום נועם!').first()).toBeVisible();
  const row = kid.getByRole('group', { name: 'בחירת כיתה' });
  await expect(row.getByRole('button')).toHaveCount(8);
  await expect(row.getByRole('button', { name: 'כיתה ח׳' })).toBeInViewport({ ratio: 1 });
  const hello = (await kid.locator('.world-hello').boundingBox())!;
  const grades = (await row.boundingBox())!;
  expect(hello.width).toBeGreaterThan(80);
  expect(Math.abs(hello.y - grades.y)).toBeLessThan(20); // same row
  await row.getByRole('button', { name: 'כיתה א׳' }).click();
  await expect(row.getByRole('button', { name: 'כיתה א׳' })).toHaveAttribute('aria-pressed', 'true');
  await expect(row.getByRole('button', { name: 'כיתה א׳' })).toBeInViewport({ ratio: 1 });
});
