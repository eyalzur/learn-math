import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { answerQuestion } from '../e2e/helpers/answerQuestion';
import { gradeById } from '../../src/data/curriculum';

/** docs/features/kids-ui-pass-2/ — written from product-spec.md and design.md. */

const PLUS100 = gradeById('2').topicSets.find((t) => t.title === 'חיבור עד 100')!;
const school = (kid: Page) => kid.locator('.world-school', { hasText: PLUS100.title });
const menu = (p: Page) => p.getByRole('dialog', { name: /^שלום, / });

async function linkedKid(browser: Browser) {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await createKidProfile(kid, 'נועם', 'כיתה ב׳');
  await linkKid(kid, code);
  await expect(kid.locator('.world-school').first()).toBeEnabled();
  return kid;
}

/** Plays 9 questions through the calls the app makes, then the last one on screen: the real end card. */
async function finishOnScreen(kid: Page) {
  const token = await kid.evaluate(() => localStorage.getItem('learn-math:cloud-child-token'));
  const call = (path: string, body: unknown) =>
    fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) }).then((r) => r.json());
  const s = await call('/child/session', { gradeId: '2', topicId: PLUS100.id });
  for (let i = 0; i < 9; i++) await call(`/child/session/${encodeURIComponent(s.sessionId)}/answer`, { correct: true });
  await kid.reload();
  await school(kid).click();
  await answerQuestion(kid, s.questions[9].answer);
  const next = kid.getByRole('button', { name: /הבא|לתוצאה|סיום/ });
  if (await next.isVisible().catch(() => false)) await next.click();
  await expect(kid.locator('.kr-score')).toBeVisible();
}

const font = (kid: Page, sel: string) => kid.locator(sel).first().evaluate((e) => getComputedStyle(e).fontFamily);

test('M1: the end card shows each level as its building; the current one says "הרמה שלך"; "חזרה למפה" is a full button', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await finishOnScreen(kid);
  const levels = kid.locator('.kr-level');
  await expect(levels).toHaveCount(3);
  await expect(levels.locator('img')).toHaveCount(3);
  await expect(kid.locator('.kr-level.now .kr-level-mark')).toHaveText('הרמה שלך');
  const home = kid.getByRole('button', { name: 'חזרה למפה' });
  await expect(home).not.toHaveClass(/link-button/);
  expect((await home.boundingBox())!.height).toBeGreaterThanOrEqual(48);
});

test('M2: words in Varela Round, numbers in Rubik', async ({ browser }) => {
  const kid = await linkedKid(browser);
  expect(await font(kid, '.world-plate-title')).toMatch(/^"?Varela Round/);
  await school(kid).click();
  await kid.getByRole('dialog').getByRole('button', { name: /^נכנסים לשיעור/ }).click();
  expect(await font(kid, '.feedback, .practice-title, .progress')).toMatch(/^"?Varela Round/);
  expect(await font(kid, '.prompt-ltr')).toMatch(/^"?Rubik/);
  expect(await font(kid, '.number-pad-button')).toMatch(/^"?Rubik/);
});

test('M3: the menu has ✕ at the top-left; a dialog inside it has "→ חזרה" at the top-right; no buttons at the bottom', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await kid.locator('.kid-avatar-button').click();
  const close = menu(kid).getByRole('button', { name: 'סגירה' });
  const card = (await menu(kid).boundingBox())!;
  const c = (await close.boundingBox())!;
  expect(c.x - card.x).toBeLessThan(card.width / 2); // the left half
  expect(c.y - card.y).toBeLessThan(30);
  await expect(kid.locator('.kid-dialog-actions')).toHaveCount(0);
  await menu(kid).locator('.kid-menu-row', { hasText: 'מה חדש' }).click();
  const news = kid.getByRole('dialog', { name: 'מה חדש' });
  const back = news.getByRole('button', { name: 'חזרה' });
  const n = (await news.boundingBox())!;
  const b = (await back.boundingBox())!;
  expect(b.x + b.width - n.x).toBeGreaterThan(n.width / 2); // the right half
  await expect(news.getByRole('button', { name: 'סגירה' })).toHaveCount(0);
  await back.click();
  await expect(menu(kid)).toBeVisible();
});

test('M4: the grade list opened from the map sign has ✕, and every way out goes back to the map', async ({ browser }) => {
  const kid = await linkedKid(browser);
  for (const leave of ['button', 'escape'] as const) {
    await kid.locator('.world-grade-sign').click();
    const grades = kid.getByRole('dialog', { name: 'לאיזו כיתה הולכים?' });
    await expect(grades).toBeVisible();
    await expect(grades.getByRole('button', { name: 'חזרה' })).toHaveCount(0);
    if (leave === 'button') await grades.getByRole('button', { name: 'סגירה' }).click();
    else await kid.keyboard.press('Escape');
    await expect(kid.getByRole('dialog')).toHaveCount(0);
  }
});

test('M3+M8: the lesson has ✕ to leave, and a bar with one segment per question', async ({ browser }) => {
  const kid = await linkedKid(browser);
  await school(kid).click();
  await kid.getByRole('dialog').getByRole('button', { name: /^נכנסים לשיעור/ }).click();
  await expect(kid.locator('.lesson-bar > span')).toHaveCount(10);
  await expect(kid.locator('.lesson-bar > span.now')).toHaveCount(1);
  await expect(kid.getByRole('button', { name: '← חזרה' })).toHaveCount(0);
  await kid.getByRole('button', { name: 'יציאה מהשיעור' }).click();
  await expect(kid.locator('.world')).toBeVisible();
});

test('M5+M7: "בדיקה" is white on the strong pink; the new-profile dialog speaks to the child and has ✕', async ({ page }) => {
  await page.goto('/learn-math/');
  await page.getByRole('button', { name: 'פרופיל חדש' }).click();
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByRole('heading')).toHaveText('פרופיל חדש');
  await expect(dlg.getByLabel('איך קוראים לך?', { exact: true })).toBeVisible();
  await expect(dlg.getByText('באיזו כיתה?')).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'ביטול' })).toHaveCount(0);
  await dlg.getByLabel('איך קוראים לך?', { exact: true }).fill('נועם');
  const create = dlg.getByRole('button', { name: 'יצירה' });
  expect(await create.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(196, 37, 122)');
  await dlg.getByRole('button', { name: 'סגירה' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
