import { test, expect, type Page, type Browser } from '@playwright/test';
import { API, createKidProfile, linkKid, parentChildCode, signInAsParent, uniqueEmail } from './helpers';
import { answerQuestion } from '../e2e/helpers/answerQuestion';
import { gradeById } from '../../src/data/curriculum';

// docs/features/professor-corner/product-spec.md
const PLUS10 = gradeById('1').topicSets.find((t) => t.title === 'חיבור עד 10')!;

async function inLesson(browser: Browser): Promise<Page> {
  const parent = await (await browser.newContext()).newPage();
  await signInAsParent(parent, uniqueEmail());
  const code = await parentChildCode(parent);
  const kid = await (await browser.newContext()).newPage();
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

test('AC1+AC2: after a wrong answer the professor stands big in the bottom-right corner, and nothing ends up hidden under him', async ({ browser }) => {
  const kid = await inLesson(browser);
  await answerQuestion(kid, 999999);
  const strip = kid.locator('.prof-reaction');
  await expect(strip).toBeVisible();
  await kid.waitForTimeout(600); // after his 360ms pop-in
  const vp = kid.viewportSize()!;
  const fig = await strip.locator('.prof').boundingBox();
  expect(fig!.x + fig!.width).toBeGreaterThan(vp.width - 20); // at the right edge
  // Since docs/features/kids-practice-result-design he stands in the bottom dock (84px, beside "הבא").
  expect(fig!.y + fig!.height).toBeGreaterThan(vp.height - 30); // at the bottom
  expect(fig!.width).toBeGreaterThanOrEqual(80);
  // Scrolled to the end, the page's last content (the explanation) ends above the professor's strip.
  await kid.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const stripTop = (await kid.locator('.practice-dock').boundingBox())!.y; // the dock that holds him
  const lastBottom = await kid.evaluate(() => {
    const items = [...document.querySelectorAll('.practice > *')].filter((e) => !e.classList.contains('prof-reaction') && !e.classList.contains('practice-dock'));
    return Math.max(...items.map((e) => e.getBoundingClientRect().bottom));
  });
  expect(lastBottom).toBeLessThanOrEqual(stripTop + 1);
});

test('AC3: after a wrong answer the explanation animation starts by itself, about a second later', async ({ browser }) => {
  const kid = await inLesson(browser);
  await answerQuestion(kid, 999999);
  const play = kid.locator('.na-play');
  await expect(play).toBeVisible();
  await expect(play).toHaveText(/מההתחלה|שוב/, { timeout: 4000 }); // no tap on "מראים לי"
});
