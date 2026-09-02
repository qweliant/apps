"use client";

import { useEffect, useId, type ReactNode } from "react";
import { useWindows } from "./WindowManager";

/**
 * Windowed panel — a fake OS window with a titlebar whose _ □ × actually work.
 * See WindowManager for the state machine and what happens when you close
 * every last one of them.
 *
 * Maximizing only toggles a class on this same element rather than reparenting
 * it into an overlay, so the panel keeps its DOM identity — a <details> the
 * reader opened stays open through maximize and back.
 */
export default function Win({
  title,
  children,
  maxChildren,
  className = "",
  bodyClassName = "win-body",
  id,
}: {
  title: ReactNode;
  children: ReactNode;
  /**
   * What this panel shows when it is maximized. Maximizing should buy the
   * reader something — the full text, a wider layout, detail the compact
   * panel had to drop — not just the same content at a larger size. Panels
   * that genuinely have nothing more to give omit it and simply get the room.
   */
  maxChildren?: ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  const uid = useId();
  const key = id ?? uid;
  const { stateOf, register, unregister, setWin, isDesktop } = useWindows();

  useEffect(() => {
    register(key);
    return () => unregister(key);
  }, [key, register, unregister]);

  const state = stateOf(key);
  const maximized = state === "maximized";

  useEffect(() => {
    if (!maximized) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWin(key, "open");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [maximized, key, setWin]);

  // a closed window keeps its registration (the manager still counts it) but
  // renders nothing — that is what makes "close them all" reachable.
  if (state === "closed") return null;

  const collapsed = state === "collapsed";

  return (
    <>
      {maximized && (
        <div className="win-backdrop" onClick={() => setWin(key, "open")} />
      )}
      <section
        id={id}
        className={`win ${maximized ? "win-max" : ""} ${className}`}
        data-state={state}
      >
        <div className="win-bar">
          <span className="win-title">{title}</span>
          <span className="win-btns">
            <button
              type="button"
              onClick={() => setWin(key, collapsed ? "open" : "collapsed")}
              aria-expanded={!collapsed}
              title={collapsed ? "expand" : "collapse"}
            >
              <span aria-hidden>{collapsed ? "▫" : "_"}</span>
              <span className="sr-only">
                {collapsed ? "expand this panel" : "collapse this panel"}
              </span>
            </button>

            {/* maximize is a desktop affordance — no button under 768px */}
            {isDesktop && (
              <button
                type="button"
                onClick={() => setWin(key, maximized ? "open" : "maximized")}
                title={maximized ? "restore" : "maximize"}
              >
                <span aria-hidden>{maximized ? "❐" : "□"}</span>
                <span className="sr-only">
                  {maximized ? "restore this panel" : "maximize this panel"}
                </span>
              </button>
            )}

            <button
              type="button"
              className="win-x"
              onClick={() => setWin(key, "closed")}
              title="close"
            >
              <span aria-hidden>×</span>
              <span className="sr-only">close this panel</span>
            </button>
          </span>
        </div>
        <div
          className={`${bodyClassName}${maximized ? " win-body-max" : ""}`}
          hidden={collapsed}
        >
          {maximized && maxChildren ? maxChildren : children}
        </div>
      </section>
    </>
  );
}
