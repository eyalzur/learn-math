import { test } from "node:test";
import assert from "node:assert/strict";
import { MemoryStore } from "../../src/cloud/server/store.ts";
import * as svc from "../../src/cloud/server/service.ts";
import { ApiError } from "../../src/cloud/server/types.ts";
import { pricing } from "../../src/data/pricing.ts";

function setup() {
  let t = Date.parse("2026-12-01T10:00:00Z");
  let n = 0;
  const d: svc.Deps = {
    store: new MemoryStore(),
    now: () => t,
    rng: Math.random,
    newId: () => `id${++n}`,
    issueChildToken: (p) => JSON.stringify(p),
    paywall: true, // the subscription rules are what most of these tests are about
  };
  const mom = { uid: "mom", email: "mom@example.com" };
  return { d, mom, advanceDays: (x: number) => (t += x * 86_400_000) };
}
/** A child who made their own profile and typed the parent's code. */
async function kid(d: svc.Deps, mom: svc.ParentIdentity, name = "רותם", grade = "6") {
  const { token: _t, who } = await svc.childRegister(d, { name, gradeId: grade });
  const { code: c } = await svc.parentChildCode(d, mom);
  await svc.childLink(d, who, c);
  return who;
}
const code = async (e: Promise<unknown>) => {
  try { await e; } catch (x) { return (x as ApiError).code; }
  return "no error";
};

test("first sign-in creates a household with a free week; second sign-in returns the same one", async () => {
  const { d, mom } = setup();
  const a = await svc.parentHousehold(d, mom);
  const b = await svc.parentHousehold(d, mom);
  assert.equal(a.id, b.id);
  assert.equal(a.subscription.status, "trial");
  assert.equal(a.subscription.daysLeft, pricing.trialDays);
  assert.equal(a.subscription.nextPriceNis, pricing.firstMonthNis);
});

test("a child makes their own profile first; it has no household and cannot practise", async () => {
  const { d } = setup();
  const { who } = await svc.childRegister(d, { name: "מיקה", gradeId: "1" });
  const me = await svc.childMe(d, who);
  assert.equal(me.child.name, "מיקה");
  assert.equal(me.linked, false);
  assert.equal(me.subscription.active, false);
  const { gradeById } = await import("../../src/data/curriculum.ts");
  assert.equal(await code(svc.childStartSession(d, who, { gradeId: "1", topicId: gradeById("1").topicSets[0].id })), "subscription_inactive");
  assert.equal(await code(svc.childRegister(d, { name: " ", gradeId: "1" })), "bad_name");
  assert.equal(await code(svc.childRegister(d, { name: "x", gradeId: "99" })), "bad_grade");
});

test("the parent's code links the profile to the household; then the household's subscription decides", async () => {
  const { d, mom } = setup();
  await svc.parentHousehold(d, mom);
  const { who } = await svc.childRegister(d, { name: "רותם", gradeId: "6" });
  assert.equal(await code(svc.childLink(d, who, "0000")), "bad_code");
  const { code: c } = await svc.parentChildCode(d, mom);
  assert.match(c, /^\d{4}$/);
  const me = await svc.childLink(d, who, c);
  assert.equal(me.linked, true);
  assert.equal(me.subscription.status, "trial");
  assert.equal(me.subscription.active, true);
  assert.equal((await svc.parentHousehold(d, mom)).children[0].name, "רותם");
  assert.equal(await code(svc.childLink(d, who, c)), "already_linked");
});

test("one code serves several children within its ten minutes, up to three; a fourth is refused", async () => {
  const { d, mom, advanceDays } = setup();
  await svc.parentHousehold(d, mom);
  const { code: c } = await svc.parentChildCode(d, mom);
  for (const name of ["א", "ב", "ג"]) {
    const { who } = await svc.childRegister(d, { name, gradeId: "1" });
    await svc.childLink(d, who, c);
  }
  assert.equal(await code(svc.parentChildCode(d, mom)), "children_full");
  const { who: fourth } = await svc.childRegister(d, { name: "ד", gradeId: "1" });
  assert.equal(await code(svc.childLink(d, fourth, c)), "children_full");
  advanceDays(1);
  const s2 = setup();
  await svc.parentHousehold(s2.d, s2.mom);
  const { code: old } = await svc.parentChildCode(s2.d, s2.mom);
  s2.advanceDays(1);
  const { who: late } = await svc.childRegister(s2.d, { name: "ה", gradeId: "1" });
  assert.equal(await code(svc.childLink(s2.d, late, old)), "bad_code");
});

test("disconnecting devices revokes the child's token", async () => {
  const { d, mom } = setup();
  await svc.parentHousehold(d, mom);
  const who = await kid(d, mom);
  const h = await svc.parentHousehold(d, mom);
  await svc.parentDisconnectDevices(d, mom, h.children[0].id);
  assert.equal(await code(svc.childMe(d, who)), "device_revoked");
});

async function connected(grade = "6") {
  const s = setup();
  await svc.parentHousehold(s.d, s.mom);
  const who = await kid(s.d, s.mom, "רותם", grade);
  const cid = who.cid;
  return { ...s, cid, who };
}

test("practice needs an active subscription: trial ok, expired refused, paid ok again", async () => {
  const { d, mom, who, advanceDays } = await connected();
  const topic = (await import("../../src/data/curriculum.ts")).gradeById("6").topicSets[0].id;
  await svc.childStartSession(d, who, { gradeId: "6", topicId: topic });
  advanceDays(pricing.trialDays + 1);
  assert.equal((await svc.childMe(d, who)).subscription.active, false);
  assert.equal(await code(svc.childStartSession(d, who, { gradeId: "6", topicId: topic })), "subscription_inactive");
  await svc.parentPay(d, mom);
  await svc.childStartSession(d, who, { gradeId: "6", topicId: topic });
});

test("prices: first paid month 10, then 30; cancel ends access at once", async () => {
  const { d, mom } = setup();
  await svc.parentHousehold(d, mom);
  const a = await svc.parentPay(d, mom);
  assert.equal(a.subscription.nextPriceNis, pricing.laterMonthNis);
  assert.equal(a.subscription.status, "active"); // paying during the free week: access continues, the paid month starts after it
  const b = await svc.parentCancel(d, mom);
  assert.equal(b.subscription.status, "expired");
  assert.equal(b.subscription.active, false);
});

test("a lesson at a level: 10 questions, no mid-lesson change, resume restores position, finish writes history and moves the level", async () => {
  const { d, mom, who, cid } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((t) => t.adaptive)!;
  const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
  assert.equal(s.questions.length, 10);
  assert.equal(s.level, 0);
  assert.equal(s.resume, null);
  const r1 = await svc.childAnswer(d, who, s.sessionId, true);
  assert.equal(r1.index, 1);
  assert.equal(r1.nextQuestion, null); // the lesson stays at its level: nothing is redrawn
  const again = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id, level: 0 });
  assert.deepEqual(again.resume, { index: 1, correctCount: 1 });
  assert.deepEqual(again.questions, s.questions);
  for (let i = 1; i < s.questions.length; i++) await svc.childAnswer(d, who, s.sessionId, true);
  const f = await svc.childFinish(d, who, s.sessionId);
  assert.deepEqual(f, { score: 100, correct: 10, total: 10, played: 0, before: 0, after: 1, topicScore: 100 });
  const hist = await svc.parentHistory(d, mom, cid);
  assert.equal(hist.length, 1);
  assert.equal(hist[0].correct, 10);
  assert.equal(hist[0].level, 0);
  assert.equal((await svc.parentHousehold(d, mom)).children[0].practicesThisWeek, 1);
  // the next lesson starts at the level reached
  const next = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
  assert.equal(next.level, 1);
});

/** Plays one whole lesson with `right` correct answers. */
async function play(d: svc.Deps, who: svc.ChildIdentity, gradeId: string, topicId: string, right: number, level?: 0 | 1 | 2) {
  const s = await svc.childStartSession(d, who, { gradeId, topicId, ...(level !== undefined ? { level } : {}) });
  for (let i = 0; i < s.questions.length; i++) await svc.childAnswer(d, who, s.sessionId, i < right);
  return (await svc.childFinish(d, who, s.sessionId))!;
}

test("the level rule: 8+ up, 4 or less down, 5-7 stay, clamped; a replay below never moves it; locked levels refused", async () => {
  const { d, who, advanceDays } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const t = gradeById("6").topicSets.find((x) => x.adaptive)!.id;
  const playLater = async (...a: Parameters<typeof play>) => { advanceDays(0.001); return play(...a); };
  assert.equal((await playLater(d, who, "6", t, 4)).after, 0); // easy, ≤40: stays easy
  assert.equal(await code(svc.childStartSession(d, who, { gradeId: "6", topicId: t, level: 1 })), "bad_level");
  assert.equal((await playLater(d, who, "6", t, 8)).after, 1);
  assert.equal((await playLater(d, who, "6", t, 7)).after, 1);
  assert.equal((await playLater(d, who, "6", t, 9)).after, 2);
  assert.equal((await playLater(d, who, "6", t, 10)).after, 2); // hard, 80+: stays hard
  const replay = await playLater(d, who, "6", t, 10, 0);
  assert.deepEqual([replay.played, replay.before, replay.after], [0, 2, 2]);
  assert.equal((await playLater(d, who, "6", t, 4)).after, 1); // down from hard
  const topics = await svc.childTopics(d, who);
  const row = topics.find((x) => x.topicId === t)!;
  assert.deepEqual([row.level, row.reached, row.inProgress], [1, 2, false]);
  // newest 5 lessons: 40, 100, 100, 90, 70 → 80
  assert.equal(row.score, 80);
  // reached stays: hard can still be replayed after going down
  const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: t, level: 2 });
  assert.equal(s.level, 2);
});

test("a fixed-levels topic uses its written level of 10", async () => {
  const { d, who } = await connected("1");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("1").topicSets.find((x) => !x.adaptive)!;
  await play(d, who, "1", topic.id, 10);
  const s = await svc.childStartSession(d, who, { gradeId: "1", topicId: topic.id });
  assert.equal(s.level, 1);
  assert.deepEqual(s.questions, topic.levels[1].questions);
});

test("old progress: a saved adaptive difficulty maps to a level, and an old 20-question lesson finishes as it was", async () => {
  const { d, who, cid } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((x) => x.adaptive && x.adaptive.maxDifficulty === 5)!;
  const hid = (await d.store.get<{ hid: string }>(`childIndex/${cid}`))!.hid;
  const base = `households/${hid}/children/${cid}`;
  const key = encodeURIComponent(`6__${topic.id}`);
  await d.store.set(`${base}/adaptive/${key}`, { difficulty: 4 });
  const row = (await svc.childTopics(d, who)).find((x) => x.topicId === topic.id)!;
  assert.deepEqual([row.level, row.reached, row.score], [2, 2, null]);
  // a lesson left half-way before the update
  const legacy = { gradeId: "6", topicId: topic.id, title: topic.title, adaptive: true, difficulty: 3, streak: 0, answeredCount: 0, correctCount: 0, questions: Array.from({ length: 20 }, () => topic.adaptive!.generate(3)) };
  await d.store.set(`${base}/sessions/${key}`, legacy);
  const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id, level: 0 });
  assert.equal(s.level, null);
  assert.equal(s.questions.length, 20);
  for (let i = 0; i < 20; i++) await svc.childAnswer(d, who, s.sessionId, true);
  const f = (await svc.childFinish(d, who, s.sessionId))!;
  assert.equal(f.played, null);
  assert.equal(f.score, 100);
  const next = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
  assert.equal(next.questions.length, 10);
});

test("the analogies choice is kept in the settings; absent until chosen, a non-boolean is ignored", async () => {
  const { d, who } = await connected("6");
  assert.equal((await svc.childMe(d, who)).settings.analogies, undefined);
  assert.equal((await svc.childSetSettings(d, who, { analogies: true })).analogies, true);
  assert.equal((await svc.childSetSettings(d, who, { analogies: "no" as unknown as boolean })).analogies, true);
  assert.equal((await svc.childSetSettings(d, who, { analogies: false })).analogies, false);
  assert.equal((await svc.childMe(d, who)).settings.analogies, false);
  const { analogiesOnByDefault } = await import("../../src/data/analogyDefault.ts");
  assert.deepEqual(["1", "2", "3", "4", "5", "6", "7", "8"].map(analogiesOnByDefault), [true, true, true, true, true, false, false, false]);
});

test("the last chosen grade is kept in the settings; an unknown grade is ignored", async () => {
  const { d, who } = await connected("6");
  assert.equal((await svc.childSetSettings(d, who, { lastGradeId: "2" })).lastGradeId, "2");
  assert.equal((await svc.childSetSettings(d, who, { lastGradeId: "99" })).lastGradeId, "2");
  assert.equal((await svc.childMe(d, who)).settings.lastGradeId, "2");
  // a session in another grade than the registered one
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const s = await svc.childStartSession(d, who, { gradeId: "2", topicId: gradeById("2").topicSets[0].id });
  assert.equal(s.gradeId, "2");
});

test("subscription ending mid-run: the answer is saved, no next question", async () => {
  const { d, who, advanceDays } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((t) => t.adaptive)!;
  const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
  advanceDays(pricing.trialDays + 1);
  const r = await svc.childAnswer(d, who, s.sessionId, true);
  assert.equal(r.stopped, true);
  assert.equal(r.nextQuestion, null);
});

test("deleting a child removes every trace; another household cannot touch it", async () => {
  const { d, mom, who, cid } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((t) => t.adaptive)!;
  const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
  await svc.childAnswer(d, who, s.sessionId, true);
  await svc.childFinish(d, who, s.sessionId);
  const dad = { uid: "stranger", email: "x@example.com" };
  await svc.parentHousehold(d, dad);
  assert.equal(await code(svc.parentHistory(d, dad, cid)), "no_child");
  await svc.parentDeleteChild(d, mom, cid);
  const store = d.store as MemoryStore;
  assert.equal(Object.keys(store.snapshot()).filter((k) => k.includes(cid)).length, 0);
  assert.equal(await code(svc.childMe(d, who)), "device_revoked");
});

test("second parent joins by code; third is refused", async () => {
  const { d, mom } = setup();
  await svc.parentHousehold(d, mom);
  const dad = { uid: "dad", email: "dad@example.com" };
  const { code: c } = await svc.parentInvite(d, mom);
  const h = await svc.parentJoin(d, dad, c);
  assert.equal(h.parents.length, 2);
  assert.equal(await code(svc.parentInvite(d, mom)), "parents_full");
});

test("with the paywall off (the default) a linked child can always practise, and no subscription is needed", async () => {
  const { d, mom, advanceDays } = setup();
  d.paywall = false;
  await svc.parentHousehold(d, mom);
  const who = await kid(d, mom);
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((t) => t.adaptive)!.id;
  advanceDays(60); // long after the free week
  assert.equal((await svc.childMe(d, who)).subscription.active, true);
  await svc.childStartSession(d, who, { gradeId: "6", topicId: topic });
  assert.equal((await svc.parentHousehold(d, mom)).paywall, false);
  // ...but a profile no parent has linked still cannot
  const { who: lone } = await svc.childRegister(d, { name: "לבד", gradeId: "6" });
  assert.equal(await code(svc.childStartSession(d, lone, { gradeId: "6", topicId: topic })), "subscription_inactive");
});

test("a parent sees progress per topic: practices, accuracy, level, and the latest sessions", async () => {
  const { d, mom, who, cid } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((t) => t.adaptive)!;
  for (let run = 0; run < 2; run++) {
    const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
    for (let i = 0; i < s.questions.length; i++) await svc.childAnswer(d, who, s.sessionId, i % 2 === 0);
    await svc.childFinish(d, who, s.sessionId);
  }
  const p = await svc.parentProgress(d, mom, cid);
  assert.equal(p.practicesThisWeek, 2);
  assert.equal(p.topics.length, 1);
  const t = p.topics[0];
  assert.equal(t.topicId, topic.id);
  assert.equal(t.practices, 2);
  assert.equal(t.total, 2 * 10);
  assert.equal(t.percent, Math.round((100 * t.correct) / t.total));
  assert.equal(t.tier, 0); // 5 of 10 twice: stays at קלה
  assert.equal(t.score, 50);
  assert.equal(p.recent.length, 2);
  const stranger = { uid: "x", email: "x@example.com" };
  await svc.parentHousehold(d, stranger);
  assert.equal(await code(svc.parentProgress(d, stranger, cid)), "no_child");
});

test("a new phone: the parent's one-time code moves the child's profile, with its progress, to the new device and detaches the old", async () => {
  const { d, mom, who, cid } = await connected("6");
  const { gradeById } = await import("../../src/data/curriculum.ts");
  const topic = gradeById("6").topicSets.find((t) => t.adaptive)!;
  const s = await svc.childStartSession(d, who, { gradeId: "6", topicId: topic.id });
  for (let i = 0; i < s.questions.length; i++) await svc.childAnswer(d, who, s.sessionId, true);
  await svc.childFinish(d, who, s.sessionId);

  const { code: c } = await svc.parentDeviceCode(d, mom, cid);
  assert.match(c, /^\d{4}$/);
  const { who: fresh } = await svc.childReconnect(d, c);
  assert.equal(fresh.cid, cid);
  const me = await svc.childMe(d, fresh);
  assert.equal(me.child.name, "רותם");
  assert.equal(me.linked, true);
  assert.equal((await svc.parentProgress(d, mom, cid)).topics.length, 1); // the progress is still there
  assert.equal(await code(svc.childMe(d, who)), "device_revoked"); // the old phone is detached
  assert.equal(await code(svc.childReconnect(d, c)), "bad_code"); // one time only
});

test("device codes, link codes and invitations are not interchangeable; strangers cannot make one", async () => {
  const { d, mom, cid } = await connected("6");
  const { code: deviceCode } = await svc.parentDeviceCode(d, mom, cid);
  const { code: linkCode } = await svc.parentChildCode(d, mom);
  const { code: inviteCode } = await svc.parentInvite(d, mom);
  const { who: lone } = await svc.childRegister(d, { name: "לבד", gradeId: "1" });
  assert.equal(await code(svc.childLink(d, lone, deviceCode)), "bad_code");
  assert.equal(await code(svc.childReconnect(d, linkCode)), "bad_code");
  assert.equal(await code(svc.childReconnect(d, inviteCode)), "bad_code");
  assert.equal(await code(svc.parentJoin(d, { uid: "dad", email: "d@example.com" }, deviceCode)), "bad_code");
  const stranger = { uid: "x", email: "x@example.com" };
  await svc.parentHousehold(d, stranger);
  assert.equal(await code(svc.parentDeviceCode(d, stranger, cid)), "no_child");
});

test("a device code expires after ten minutes", async () => {
  const { d, mom, cid, advanceDays } = await connected("6");
  const { code: c } = await svc.parentDeviceCode(d, mom, cid);
  advanceDays(1);
  assert.equal(await code(svc.childReconnect(d, c)), "bad_code");
});

test("the child updates their name and avatar, before and after a parent links them", async () => {
  const { d, mom } = setup();
  const { who } = await svc.childRegister(d, { name: "מיקה", gradeId: "1", avatar: "fox" });
  let me = await svc.childUpdateProfile(d, who, { name: "  מיקי ", avatar: "panda" });
  assert.equal(me.child.name, "מיקי");
  assert.equal(me.child.avatar, "panda");
  assert.equal(await code(svc.childUpdateProfile(d, who, { name: " ", avatar: "fox" })), "bad_name");
  assert.equal(await code(svc.childUpdateProfile(d, who, { name: "x".repeat(21) })), "bad_name");
  await svc.parentHousehold(d, mom);
  const { code: c } = await svc.parentChildCode(d, mom);
  await svc.childLink(d, who, c);
  me = await svc.childUpdateProfile(d, who, { name: "מיקה" });
  assert.equal(me.child.name, "מיקה");
  assert.equal(me.child.avatar, "panda", "no avatar sent: the old one stays");
  assert.equal((await svc.childMe(d, who)).child.name, "מיקה");
});

// ── docs/features/family-account-delete
test("deleting the family removes everything of it and nothing of another family", async () => {
  const { d, mom } = setup();
  await svc.parentHousehold(d, mom);
  const dad = { uid: "dad", email: "dad@example.com" };
  await svc.parentJoin(d, dad, (await svc.parentInvite(d, mom)).code);
  const a = await kid(d, mom, "רותם");
  const b = await kid(d, mom, "עומר", "8");
  await svc.parentChildCode(d, mom); // an open code of this family
  const other = { uid: "other", email: "other@example.com" };
  await svc.parentHousehold(d, other);
  const c = await kid(d, other, "מיקה", "1");
  const store = d.store as MemoryStore;
  const otherKeys = Object.keys(store.snapshot()).filter((k) => k.includes("other") || k.includes(c.cid));

  const hid = (await svc.parentHousehold(d, mom)).id;
  const { parentUids } = await svc.parentDeleteHousehold(d, dad);
  assert.deepEqual(parentUids.sort(), ["dad", "mom"]);
  const left = Object.keys(store.snapshot());
  for (const id of ["mom", "dad", a.cid, b.cid]) assert.equal(left.filter((k) => k.includes(id)).length, 0, id);
  const codesLeft = left.filter((k) => k.startsWith("connectCodes/")).map((k) => (store.snapshot()[k] as { hid: string }).hid);
  assert.ok(!codesLeft.includes(hid));
  assert.ok(!left.some((k) => k.includes(hid)));
  for (const k of otherKeys) assert.ok(left.includes(k), k);
  assert.equal(await code(svc.childMe(d, a)), "device_revoked");
  assert.equal((await svc.childMe(d, c)).linked, true);
  // Signing in again starts a new, empty family.
  const fresh = await svc.parentHousehold(d, mom);
  assert.equal(fresh.children.length, 0);
});

test("the admin tool finds a family by parent email and deletes it the same way", async () => {
  const { d, mom } = setup();
  await svc.parentHousehold(d, mom);
  await kid(d, mom, "רותם");
  assert.equal(await svc.familyByEmail(d.store, "nobody@example.com"), undefined);
  const f = await svc.familyByEmail(d.store, "MOM@example.com ");
  assert.ok(f);
  assert.deepEqual(f.children, ["רותם"]);
  assert.deepEqual(f.parents, [{ uid: "mom", email: "mom@example.com" }]);
  assert.deepEqual(await svc.adminDeleteHousehold(d.store, f.hid), { parentUids: ["mom"] });
  assert.equal(await svc.familyByEmail(d.store, "mom@example.com"), undefined);
  assert.equal(Object.keys((d.store as MemoryStore).snapshot()).length, 0);
});
