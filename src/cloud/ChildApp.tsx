import { useCallback, useEffect, useRef, useState } from "react";
import { analogiesOnByDefault } from "../data/analogyDefault";
import { gradeById, grades, type Question, type Topic } from "../data/curriculum";
import { LEVEL_NAMES, LEVEL_TONES, lessonScore, type LevelIndex } from "../data/levels";
import type { Lesson } from "../data/style";
import { avatarFor } from "../data/avatars";
import { speak, speechSupported } from "../data/speech";
import { showError } from "./errors";
import { feedback } from "./feedback";
import { Practice } from "../components/Practice";
import { SchoolWorld, type WorldTopic } from "./SchoolWorld";
import { hasAnySettings } from "../lib/settingsVisibility";
import { LevelResult } from "./LevelResult";
import { artOf } from "./worldArt";
import { KidMenu } from "./KidMenu";
import { ProfessorReaction } from "./ProfessorReaction";
import { ApiError, type ChildMe, type CloudApi, type FinishResult, type SessionView, type TopicLevelView } from "./server/types";

type Screen =
  | { name: "home" }
  | { name: "practice"; session: SessionView; questions: Question[] }
  | { name: "result"; result: FinishResult; topic: Topic; gradeId: string };

const CODE_TEXT = "מקלידים את הקוד של ההורים";
const STOP_TEXT = "בקשו מההורים להמשיך";

const gradeOrNull = (id: string | undefined) => {
  if (!id) return null;
  try {
    return gradeById(id);
  } catch {
    return null;
  }
};

/**
 * The child's side in cloud mode. Everything about the child — who they are, whether they may
 * practise, which questions they get — comes from the server. The practice screen itself is the
 * same `Practice` component as before.
 */
export function ChildApp({ api, initialCode, onLeave }: { api: CloudApi; initialCode: string; onLeave: () => void }) {
  const [me, setMe] = useState<ChildMe | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [stopped, setStopped] = useState(false);
  const [offline, setOffline] = useState(false);
  const [topics, setTopics] = useState<TopicLevelView[]>([]);
  const [chosenGradeId, setChosenGradeId] = useState<string | null>(null);
  /** A school that just went up a level: the map plays the upgrade when the child gets back to it. */
  /** Bumped when the map's grade sign is tapped: the menu opens on the grade list. */
  const [gradeTick, setGradeTick] = useState(0);

  const [celebrate, setCelebrate] = useState<{ topicId: string; from: LevelIndex } | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await api.childMe();
      setMe(next);
      setOffline(false);
    } catch (e) {
      if (e instanceof ApiError && (e.code === "device_revoked" || e.code === "unauthorized")) onLeave();
      else setOffline(true);
    }
  }, [api, onLeave]);

  const loadTopics = useCallback(async () => {
    try {
      setTopics(await api.childTopics());
    } catch {
      /* The cards fall back to "רמה קלה" until the next load; childMe's poll reports offline. */
    }
  }, [api]);

  useEffect(() => {
    void loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 30_000);
    return () => window.clearInterval(t);
  }, [load]);

  if (!me) {
    return <div className="cloud"><div className="cloud-card"><h1>{offline ? "אין חיבור עכשיו" : "רגע…"}</h1>{offline && <button className="cloud-btn" onClick={() => void load()}>מנסים שוב</button>}</div></div>;
  }

  // The grade the child last chose (spec M1), else the one they registered with.
  const grade = gradeOrNull(chosenGradeId ?? undefined) ?? gradeOrNull(me.settings.lastGradeId) ?? gradeById(me.child.gradeId);
  const statusOf = (topicId: string) => topics.find((t) => t.gradeId === grade.id && t.topicId === topicId);
  const locked = stopped || !me.subscription.active;
  const readAloud = me.settings.readAloud;
  const setSettings = async (patch: Partial<ChildMe["settings"]>) => setMe({ ...me, settings: await api.childSetSettings(patch) });
  const analogies = me.settings.analogies ?? analogiesOnByDefault(grade.id);
  const settingsProps = {
    readAloud,
    onReadAloudChange: (v: boolean) => void setSettings({ readAloud: v }),
    analogies,
    onAnalogiesChange: (v: boolean) => void setSettings({ analogies: v }),
  };

  function chooseGrade(gradeId: string) {
    setChosenGradeId(gradeId);
    setCelebrate(null);
    api.childSetSettings({ lastGradeId: gradeId }).then(
      (settings) => setMe((m) => (m ? { ...m, settings } : m)),
      () => setOffline(true),
    );
  }

  async function start(topic: Topic, level?: LevelIndex) {
    setCelebrate(null);
    try {
      const session = await api.childStartSession({ gradeId: grade.id, topicId: topic.id, ...(level !== undefined ? { level } : {}) });
      setScreen({ name: "practice", session, questions: session.questions });
    } catch (e) {
      if (e instanceof ApiError && e.code === "subscription_inactive") {
        setStopped(true);
        void load();
      } else setOffline(true);
    }
  }

  const offlineBar = offline && <div className="cloud-banner stopped" role="alert" style={{ position: "fixed", bottom: 8, left: 8, right: 8, zIndex: 40 }}>אין חיבור עכשיו</div>;

  if (screen.name === "practice") {
    const { session, questions } = screen;
    const lesson: Lesson = { title: session.title, questions };
    return (
      <>
        <Practice
          lesson={lesson}
          readAloud={readAloud}
          showAnalogy={analogies}
          studentId={me.child.id}
          onDisableReadAloud={() => settingsProps.onReadAloudChange(false)}
          initialIndex={session.resume?.index}
          initialCorrectCount={session.resume?.correctCount}
          titleBadge={session.level !== null ? { text: `רמה ${LEVEL_NAMES[session.level]}`, tone: LEVEL_TONES[session.level] } : undefined}
          reaction={(correct, i) => <ProfessorReaction correct={correct} index={i} />}
          dock
          autoPlayExplanationMs={1000}
          onAnswered={(correct) => {
            api.childAnswer(session.sessionId, correct).then(
              (r) => {
                setOffline(false);
                if (r.stopped) {
                  setStopped(true);
                  void load();
                }
                // The next question is replaced with the one the server drew at the new
                // difficulty — it is shown after the feedback, so there is time for this to land.
                else if (r.nextQuestion) setScreen((s) => (s.name === "practice" ? { ...s, questions: s.questions.map((q, i) => (i === r.index ? r.nextQuestion! : q)) } : s));
              },
              () => setOffline(true),
            );
          }}
          onFinish={async (correctCount) => {
            const total = questions.length;
            const fromServer = await api.childFinish(session.sessionId).catch(() => {
              setOffline(true);
              return null;
            });
            // Offline: the score is known here; the level change is not, so it is not shown.
            const result: FinishResult = fromServer ?? { score: lessonScore(correctCount, total), correct: correctCount, total, played: null, before: null, after: null, topicScore: null };
            const topic = gradeById(session.gradeId).topicSets.find((t) => t.id === session.topicId)!;
            setScreen({ name: "result", result, topic, gradeId: session.gradeId });
            void loadTopics();
          }}
          onExit={() => setScreen({ name: "home" })}
        />
        {offlineBar}
      </>
    );
  }

  if (screen.name === "result") {
    return (
      <LevelResult
        result={screen.result}
        art={artOf(screen.gradeId)}
        nextLevel={screen.result.after}
        onNext={() => void start(screen.topic, screen.result.after ?? undefined)}
        onHome={() => {
          const r = screen.result;
          if (r.played !== null && r.before !== null && r.after !== null && r.played === r.before && r.after > r.before) {
            setCelebrate({ topicId: screen.topic.id, from: r.before });
          }
          setScreen({ name: "home" });
          void load();
          void loadTopics();
        }}
      />
    );
  }

  return (
    <div className="cloud-kids-scope">
      <SchoolWorld
        name={me.child.name}
        gradeId={grade.id}
        gradeLabel={grade.label}
        onGradeSign={() => setGradeTick((n) => n + 1)}
        corner={
          <KidMenu
            name={me.child.name}
            avatarId={me.child.avatar}
            avatarEmoji={avatarFor({ id: me.child.id, avatar: me.child.avatar }).emoji}
            grades={grades.map((g) => ({ id: g.id, label: g.label, letter: `${g.shortLabel}׳` }))}
            gradeId={grade.id}
            onGrade={chooseGrade}
            openGrade={gradeTick}
            onSaveProfile={async (name, avatar) => setMe(await api.childUpdateProfile({ name, avatar }))}
            settings={hasAnySettings(settingsProps) ? settingsProps : undefined}
          />
        }
        topics={grade.topicSets.map((t): WorldTopic => {
          const st = statusOf(t.id);
          return {
            id: t.id,
            title: t.title,
            state: !t.reviewed ? "soon" : locked ? "locked" : "open",
            level: st?.level ?? 0,
            reached: st?.reached ?? 0,
            score: st?.score ?? null,
            lessons: st?.recent ?? [],
            inProgress: st?.inProgress ?? false,
            progress: st?.progress,
          };
        })}
        onStart={(id, level) => {
          const topic = grade.topicSets.find((t) => t.id === id);
          if (topic) void start(topic, level ?? undefined);
        }}
        showProfessor={!locked}
        celebrate={celebrate}
      />
      {locked && <div aria-hidden="true" style={{ height: 220 }} />}
      {locked && (
        <LockPanel
          me={me}
          api={api}
          initialCode={initialCode}
          onLinked={(next) => {
            setMe(next);
            setStopped(false);
          }}
          onRefresh={() => {
            setStopped(false);
            void load();
          }}
        />
      )}
      {offlineBar}
    </div>
  );
}

/**
 * Why the topics are locked, and what to do about it. No profile link yet: type the parent's
 * code. Linked but the subscription ended: nothing to do here, a parent has to renew.
 */
function LockPanel({
  me,
  api,
  initialCode,
  onLinked,
  onRefresh,
}: {
  me: ChildMe;
  api: CloudApi;
  initialCode: string;
  onLinked: (me: ChildMe) => void;
  onRefresh: () => void;
}) {
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [linked, setLinked] = useState(false);
  const tried = useRef(false);

  async function link(value: string) {
    setBusy(true);
    setError("");
    try {
      const next = await api.childLink(value);
      feedback.success('small');
      // Visible success first (INTERACTIONS: 250ms), then the screen changes.
      setLinked(true);
      await new Promise((r) => setTimeout(r, 400));
      onLinked(next);
    } catch (e) {
      setError(showError(e));
    } finally {
      setBusy(false);
    }
  }

  // A code that arrived with the link (a scanned QR) is tried once, without a tap.
  useEffect(() => {
    if (me.linked || tried.current || initialCode.length !== 4) return;
    tried.current = true;
    void link(initialCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="cloud-lock-panel" role="region" aria-label="נעול">
      {me.linked ? (
        <>
          <strong>{STOP_TEXT}</strong>
          <div className="cloud-row">
            {speechSupported() && <button className="cloud-btn" onClick={() => speak([STOP_TEXT])} aria-label="הקראה">🔊</button>}
            <button className="cloud-btn" onClick={onRefresh}>↻ בודקים שוב</button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void link(code);
          }}
          style={{ display: "flex", flexDirection: "column", gap: 8 }}
        >
          {/* A child who can't read yet hears it (UX review 2026-12-11). */}
          <div className="cloud-row" style={{ justifyContent: "center", alignItems: "center", flexWrap: "nowrap" }}>
            <label htmlFor="parent-code" style={{ fontWeight: 600, textAlign: "center" }}>{CODE_TEXT}</label>
            {speechSupported() && <button type="button" className="cloud-btn" style={{ flex: "none", width: 48, padding: 0 }} onClick={() => speak([CODE_TEXT])} aria-label="הקראה">🔊</button>}
          </div>
          <input
            id="parent-code"
            className="cloud-input cloud-code-input"
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            placeholder="····"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <div className="cloud-error" role="alert">{error}</div>
          <button className={`cloud-btn primary${linked ? " success" : ""}`} type="submit" disabled={busy || linked || code.length !== 4}>{linked ? "✓ מחוברים!" : "חיבור"}</button>
        </form>
      )}
    </div>
  );
}
