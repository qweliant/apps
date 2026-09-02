import type { CSSProperties } from "react";
import { kindOf } from "@/lib/taxonomy";

/**
 * Kind chip — essay / rant / review / build / notes.
 * Reads lib/taxonomy so the home page and the archive can never drift apart on
 * what a kind is called or what colour it is.
 */
export default function KindChip({ kind }: { kind: string }) {
  const k = kindOf(kind);
  return (
    <span className="kind-chip" style={{ "--accent": k.accent } as CSSProperties}>
      <i aria-hidden>{k.emblem}</i>
      {k.label}
    </span>
  );
}
