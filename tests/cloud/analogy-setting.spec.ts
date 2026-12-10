import { test, expect, type Page, type Browser } from '@playwright/test';
import { chooseGrade, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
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

/** Opens the map's first topic and answers its first question wrong; the explanation is then on screen. */
async function wrongAnswerExplanation(kid: Page) {
  await kid.locator('.world-school').first().click();
  const skip = kid.getByRole('button', { name: 'דלג לתרגול →' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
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
  await wrongAnswerExplanation(kid);
  await expect(kid.locator('.explanation-analogy')).toHaveCount(0);

  const kid2 = await linkedKid(browser, 'כיתה ב׳');
  await wrongAnswerExplanation(kid2);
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
  await wrongAnswerExplanation(kid);
  await expect(kid.locator('.explanation-analogy')).toBeVisible();
});
