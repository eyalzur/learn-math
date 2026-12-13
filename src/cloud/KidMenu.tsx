import { useEffect, useRef, useState, type ReactNode } from "react";
import { AvatarPicker } from "../components/AvatarPicker";
import { SettingsDialog } from "../components/SettingsDialog";
import type { SettingsValues } from "../lib/settingsVisibility";
import { AVATARS } from "../data/avatars";
import { GRADE_ART, SCHOOL_ART, themeOf } from "./worldArt";
import { CHANGELOG } from "../data/changelog";
import { BackButton, CloseButton } from "./NavButtons";
import { APP_VERSION } from "../data/version";

/**
 * The avatar in the map's top-right corner and everything behind it (docs/features/kids-profile-menu):
 * a menu — update profile, choose a grade, settings, what's new (docs/features/kids-version-menu) — each
 * opening its own dialog. One dialog at a time.
 * Closing or cancelling goes back one step (user, 2026-12-05, kept 2026-12-13): a dialog returns to the menu,
 * the menu to the map — with its button, a tap on the backdrop, or Escape. Picking a grade goes straight to
 * the map. The menu has ✕ at the top; a dialog behind it has "→ חזרה" (UI pass round 2). The grade list opened
 * from the map's sign was never in the menu: it has ✕, and everything there goes back to the map.
 */
export interface KidMenuProps {
  name: string;
  /** The chosen avatar id, if any; `avatarEmoji` is what to draw either way. */
  avatarId?: string;
  avatarEmoji: string;
  grades: { id: string; label: string; letter: string }[];
  gradeId: string;
  onGrade: (id: string) => void;
  /** Bumped by the map's grade sign: opens the grade list. */
  openGrade?: number;
  /** Saves name and avatar; rejects when it could not be saved. */
  onSaveProfile: (name: string, avatarId: string) => Promise<void>;
  /** The existing settings, or undefined when there is nothing to set (then no settings row). */
  settings?: SettingsValues;
}

type Open = "none" | "menu" | "profile" | "grade" | "settings" | "news";
/** How a panel arrives or leaves: out of / into the avatar, or sideways in reading direction. */
type Move = "open" | "close" | "forward" | "back";

const NAME_MAX = 20;
/** Longest panel animation (open), so a leaving panel is removed only once it has finished. */
const MOVE_MS = 320;

export function KidMenu(props: KidMenuProps) {
  const { name, avatarEmoji, gradeId, settings } = props;
  const [view, setView] = useState<Open>("none");
  const [move, setMove] = useState<Move>("open");
  /** The panel on its way out, kept on screen while it animates. */
  const [leaving, setLeaving] = useState<Open>("none");
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const go = (next: Open) => {
    if (next === view) return;
    const m: Move = view === "none" ? "open" : next === "none" ? "close" : next === "menu" ? "back" : "forward";
    setMove(m);
    setLeaving(view);
    setView(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLeaving("none"), MOVE_MS);
    if (next === "none") button.current?.focus();
  };
  const close = () => go("none");
  const back = () => go("menu");
  /** Where the grade list was opened from: the menu (back returns there) or the map's sign (back is the map). */
  const [gradeFrom, setGradeFrom] = useState<"menu" | "sign">("menu");
  const stepBack = (v: Open) => go(v === "menu" || (v === "grade" && gradeFrom === "sign") ? "none" : "menu");
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The grade sign on the map opens the grade list straight away (user, 2026-12-11: "כל כיתה גם תפתח").
  const gradeTick = props.openGrade ?? 0;
  useEffect(() => {
    if (gradeTick > 0) {
      setGradeFrom("sign");
      go("grade");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeTick]);

  // One Escape for every panel (the shared settings dialog has none of its own): back one step.
  useEffect(() => {
    if (view === "none") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") stepBack(view);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const accent = themeOf(gradeId).accent;

  const panel = (v: Open, active: boolean) => {
    const cls = `kid-layer ${active ? `in-${move}` : `out-${move}`}`;
    const common: LayerProps = { className: cls, inert: !active || undefined, "aria-hidden": !active || undefined };
    switch (v) {
      case "menu":
        return (
          <Shell key={v} {...common} title={`שלום, ${name}`} titleId="kid-menu-title" onClose={close} nav="close" head={<div className="kid-menu-avatar" aria-hidden="true">{avatarEmoji}</div>}>
            <div className="kid-menu-rows">
              <MenuRow icon="🙂" label="הפרופיל שלי" onClick={() => go("profile")} />
              <MenuRow icon="🏫" label="בחירת כיתה" detail={props.grades.find((g) => g.id === gradeId)?.label} onClick={() => {
                setGradeFrom("menu");
                go("grade");
              }} />
              {settings && <MenuRow icon="⚙️" label="הגדרות" onClick={() => go("settings")} />}
              <MenuRow icon="✨" label="מה חדש" onClick={() => go("news")} />
            </div>
          </Shell>
        );
      case "profile":
        return <ProfileDialog key={v} {...props} layer={common} onClose={back} />;
      case "grade":
        return (
          <Shell key={v} {...common} title="לאיזו כיתה הולכים?" titleId="kid-grade-title" onClose={() => stepBack("grade")} nav={gradeFrom === "sign" ? "close" : "back"} wide>
            <div className="kid-grade-grid">
              {props.grades.map((g) => {
                const theme = themeOf(g.id);
                const here = g.id === gradeId;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`kid-grade-card${here ? " here" : ""}`}
                    style={{ ["--card" as string]: theme.card, ["--grade-accent" as string]: theme.accent }}
                    aria-label={theme.name ? `${g.label} — ${theme.name}` : g.label}
                    aria-current={here ? "true" : undefined}
                    onClick={() => {
                      close();
                      if (!here) props.onGrade(g.id);
                    }}
                  >
                    {here && <span className="kid-grade-here" aria-hidden="true">כאן עכשיו</span>}
                    <img src={(GRADE_ART[g.id] ?? SCHOOL_ART)[2]} alt="" draggable={false} />
                    <span className="kid-grade-letter" aria-hidden="true">{g.letter}</span>
                    {theme.name && <span className="kid-grade-style" aria-hidden="true">{theme.name}</span>}
                  </button>
                );
              })}
            </div>
          </Shell>
        );
      case "news":
        return (
          <Shell key={v} {...common} title="מה חדש" titleId="kid-news-title" onClose={back} nav="back">
            <ul className="kid-news-list">
              {CHANGELOG.map((e) => (
                <li key={e.version} className={`kid-news-entry${e.version === APP_VERSION ? " now" : ""}`}>
                  <span className="kid-news-icon" aria-hidden="true">{e.icon}</span>
                  <div className="kid-news-text">
                    <p className="kid-news-head">
                      גרסה <bdi dir="ltr">{e.version}</bdi>
                      {e.version === APP_VERSION && <span className="kid-news-now">עכשיו</span>}
                    </p>
                    <p className="kid-news-desc">{e.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Shell>
        );
      case "settings":
        // The shared dialog brings its own (here transparent) backdrop and card; the layer moves both.
        return settings ? (
          <div key={v} className={`${cls} kid-layer-settings`} inert={!active || undefined} aria-hidden={!active || undefined}>
            <SettingsDialog open onClose={back} {...settings} />
          </div>
        ) : null;
      default:
        return null;
    }
  };

  const shown = view !== "none" || leaving !== "none";

  return (
    <>
      <button
        ref={button}
        type="button"
        className={`kid-avatar-button${view !== "none" ? " open" : ""}`}
        style={{ ["--grade-accent" as string]: accent }}
        aria-label="הפרופיל שלי"
        aria-haspopup="dialog"
        aria-expanded={view !== "none"}
        onClick={() => go("menu")}
      >
        <span aria-hidden="true">{avatarEmoji}</span>
      </button>

      {/* A tap on the dim (reachable while a panel is still growing) steps back like a tap outside. */}
      {shown && <div className={`kid-dim${view === "none" ? " out" : ""}`} aria-hidden="true" onClick={() => view !== "none" && stepBack(view)} />}
      {leaving !== "none" && leaving !== view && panel(leaving, false)}
      {view !== "none" && panel(view, true)}
    </>
  );
}

function MenuRow({ icon, label, detail, onClick }: { icon: string; label: string; detail?: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="kid-menu-row" onClick={onClick}>
      <span className="kid-menu-icon" aria-hidden="true">{icon}</span>
      <span className="kid-menu-label">{label}</span>
      {detail && <span className="kid-menu-detail">{detail}</span>}
      <span className="kid-menu-chevron" aria-hidden="true">←</span>
    </button>
  );
}

function ProfileDialog({ name, avatarId, onSaveProfile, onClose, layer }: KidMenuProps & { onClose: () => void; layer: LayerProps }) {
  const [draft, setDraft] = useState(name);
  const [avatar, setAvatar] = useState(avatarId ?? AVATARS[0].id);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const trimmed = draft.trim();
  const changed = trimmed !== name || avatar !== (avatarId ?? AVATARS[0].id);
  const canSave = trimmed.length > 0 && changed && state !== "saving";

  const save = async () => {
    if (!canSave) return;
    setState("saving");
    try {
      await onSaveProfile(trimmed.slice(0, NAME_MAX), avatar);
      onClose();
    } catch {
      setState("failed");
    }
  };

  return (
    <Shell {...layer} title="הפרופיל שלי" titleId="kid-profile-title" onClose={onClose} nav="back">
      <form
        className="kid-profile-form"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <label className="kid-profile-label" htmlFor="kid-profile-name">שם</label>
        <input id="kid-profile-name" className="kid-profile-name" value={draft} maxLength={NAME_MAX} autoComplete="off" onChange={(e) => setDraft(e.target.value)} />
        <AvatarPicker value={avatar} onChange={setAvatar} compact />
        <div className="kid-profile-actions">
          <button type="submit" className="kid-primary" disabled={!canSave}>{state === "saving" ? "שומר…" : "שמירה"}</button>
        </div>
        {state === "failed" && <p className="kid-profile-error" role="alert">לא נשמר, אין חיבור. מנסים שוב עם "שמירה".</p>}
      </form>
    </Shell>
  );
}

interface LayerProps {
  className: string;
  inert?: true;
  "aria-hidden"?: true;
}

/** One panel: a full-screen layer (a tap on it outside the card closes) holding the card. The layer is
 *  what animates; the dim backdrop under it stays put while panels change. */
function Shell({ title, titleId, onClose, children, head, wide, nav, className, inert, "aria-hidden": hidden }: LayerProps & { title: string; titleId: string; onClose: () => void; children: ReactNode; head?: ReactNode; wide?: boolean; nav: "close" | "back" }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!inert) card.current?.focus({ preventScroll: true });
  }, [inert]);
  return (
    <div className={className} inert={inert} aria-hidden={hidden} onClick={onClose}>
      <div ref={card} tabIndex={-1} className={`kid-dialog${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        {nav === "close" ? <CloseButton onClick={onClose} /> : <BackButton onClick={onClose} />}
        {head}
        <h2 className="kid-dialog-title" id={titleId}>{title}</h2>
        <div className="kid-dialog-body">{children}</div>
      </div>
    </div>
  );
}
