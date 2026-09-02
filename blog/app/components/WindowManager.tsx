"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";

/**
 * The window chrome on every panel used to be decoration. This makes it real.
 *
 *   _  collapse  — every screen. hides the body, keeps the titlebar.
 *   □  maximize  — desktop only (the button isn't rendered under 768px, and a
 *                  maximized window un-maximizes if the viewport shrinks).
 *   ×  close     — every screen. the window unmounts its body but stays
 *                  registered, so the manager knows it is still owed.
 *
 * Close every window on a page and you get the hellmouth. That is the point.
 */

export type WinState = "open" | "collapsed" | "maximized" | "closed";

type Ctx = {
  stateOf: (id: string) => WinState;
  register: (id: string) => void;
  unregister: (id: string) => void;
  setWin: (id: string, next: WinState) => void;
  restoreAll: () => void;
  closedCount: number;
  total: number;
  isDesktop: boolean;
};

const WindowCtx = createContext<Ctx | null>(null);

export function useWindows() {
  const ctx = useContext(WindowCtx);
  if (!ctx) throw new Error("useWindows must be used inside <WindowProvider>");
  return ctx;
}

/** Maximize is a desktop affordance; below this the button is not rendered. */
const DESKTOP = "(min-width: 768px)";

function useIsDesktop() {
  // starts false so SSR and the first client render agree; the button fades in
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

export function WindowProvider({ children }: { children: React.ReactNode }) {
  const [wins, setWins] = useState<Record<string, WinState>>({});
  const isDesktop = useIsDesktop();

  const register = useCallback((id: string) => {
    setWins((w) => (id in w ? w : { ...w, [id]: "open" }));
  }, []);

  const unregister = useCallback((id: string) => {
    setWins((w) => {
      if (!(id in w)) return w;
      const next = { ...w };
      delete next[id];
      return next;
    });
  }, []);

  const setWin = useCallback((id: string, next: WinState) => {
    setWins((w) => (w[id] === next ? w : { ...w, [id]: next }));
  }, []);

  const restoreAll = useCallback(() => {
    setWins((w) =>
      Object.fromEntries(Object.keys(w).map((k) => [k, "open" as WinState]))
    );
  }, []);

  const ids = Object.keys(wins);
  const total = ids.length;
  const closedCount = ids.filter((id) => wins[id] === "closed").length;
  const allClosed = total > 0 && closedCount === total;

  // a maximized window on a narrow viewport has nowhere to go — drop it back
  useEffect(() => {
    if (isDesktop) return;
    setWins((w) => {
      const stuck = Object.keys(w).filter((k) => w[k] === "maximized");
      if (!stuck.length) return w;
      const next = { ...w };
      for (const k of stuck) next[k] = "open";
      return next;
    });
  }, [isDesktop]);

  const anyMaximized = ids.some((id) => wins[id] === "maximized");

  // lock the page behind a maximized window or the hellmouth
  useEffect(() => {
    const lock = anyMaximized || allClosed;
    document.body.classList.toggle("win-locked", lock);
    return () => document.body.classList.remove("win-locked");
  }, [anyMaximized, allClosed]);

  const stateOf = useCallback(
    (id: string) => wins[id] ?? "open",
    [wins]
  );

  const value = useMemo<Ctx>(
    () => ({
      stateOf,
      register,
      unregister,
      setWin,
      restoreAll,
      closedCount,
      total,
      isDesktop,
    }),
    [stateOf, register, unregister, setWin, restoreAll, closedCount, total, isDesktop]
  );

  return (
    <WindowCtx.Provider value={value}>
      {children}
      {!allClosed && closedCount > 0 && (
        <button
          type="button"
          className="win-restore"
          onClick={restoreAll}
          /* the closer you get to nothing, the more the chip frets */
          data-fret={closedCount / total > 0.6 ? "yes" : undefined}
        >
          <span aria-hidden>▣</span>
          {closedCount} of {total} closed — put them back?
        </button>
      )}
      {allClosed && <Hellmouth onRestore={restoreAll} count={total} />}
    </WindowCtx.Provider>
  );
}

/* ─────────────────────────────────────────────────────────────────────
   THE HELLMOUTH
   You closed all of it. Nesting rings, each one rotated a little further
   than the last, so the whole thing reads as a throat going down forever.
   ───────────────────────────────────────────────────────────────────── */

const PLEAS = [
  "you closed every window.",
  "why do you hate my cute blog",
  "i put the hibiscus there for you",
  "the marquee took me four hours",
  "was it the blinkies. it was the blinkies wasn't it",
  "there is nothing left down here",
];

/** Nested rings — the recursion is the whole effect, so it renders as one. */
function Maw({ depth }: { depth: number }) {
  if (depth <= 0) return <span className="maw-eye" aria-hidden />;
  return (
    <div className="maw-ring" style={{ ["--d" as string]: depth }}>
      <Maw depth={depth - 1} />
    </div>
  );
}

function Hellmouth({
  onRestore,
  count,
}: {
  onRestore: () => void;
  count: number;
}) {
  const restoreRef = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(1);

  useEffect(() => {
    restoreRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onRestore();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onRestore]);

  // the pleas arrive one at a time; reduced-motion gets them all at once
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(PLEAS.length);
      return;
    }
    const t = setInterval(
      () => setShown((n) => (n >= PLEAS.length ? n : n + 1)),
      1400
    );
    return () => clearInterval(t);
  }, []);

  return (
    <div className="hellmouth" role="dialog" aria-modal="true" aria-label="every window is closed">
      {/* two throats turning against each other — the interference is what
          makes it read as depth instead of a target */}
      <div className="maw" aria-hidden>
        <Maw depth={18} />
      </div>
      <div className="maw maw-under" aria-hidden>
        <Maw depth={18} />
      </div>

      <div className="hell-copy">
        <p className="hell-count" aria-hidden>
          {count}/{count} closed
        </p>
        <ul className="hell-pleas" aria-live="polite">
          {PLEAS.slice(0, shown).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <button
          type="button"
          ref={restoreRef}
          className="hell-restore"
          onClick={onRestore}
        >
          put it all back ♡
        </button>

        <p className="hell-foot">
          or sit here a while. i did write{" "}
          <Link href="/posts/What_Shines" onClick={onRestore}>
            a whole essay
          </Link>{" "}
          asking whether an act of destruction can be virtuous.
          <span className="hell-esc"> (esc also works)</span>
        </p>
      </div>
    </div>
  );
}
