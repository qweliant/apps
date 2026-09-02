"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import KindChip from "./KindChip";
import { familyOf, kindOrder, kinds, tagFamilies } from "@/lib/taxonomy";

export type ArchiveEntry = {
  slug: string;
  title: string;
  date: string;
  kind: string;
  tags: string[];
  blurb: string;
  threadName?: string;
  threadOrder?: number;
};

/**
 * The archive, browsable. Tags used to be a flat cloud of fifty dead strings;
 * now they are the filter, grouped by the family they belong to and combined
 * with AND so narrowing actually narrows. A tag that would empty the list is
 * shown disabled rather than hidden, so you can see what the archive does not
 * have.
 *
 * State lives here and is mirrored into the query string with replaceState, so
 * a filtered view is linkable without making the page dynamic.
 */
export default function ArchiveBrowser({ posts }: { posts: ArchiveEntry[] }) {
  const [active, setActive] = useState<string[]>([]);
  const [kind, setKind] = useState<string | null>(null);

  // pick up ?tag=&kind= on arrival (after mount, so the page stays static)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.getAll("tag").flatMap((v) => v.split(",")).filter(Boolean);
    if (t.length) setActive(t);
    const k = q.get("kind");
    if (k) setKind(k);
  }, []);

  useEffect(() => {
    const q = new URLSearchParams();
    if (active.length) q.set("tag", active.join(","));
    if (kind) q.set("kind", kind);
    const qs = q.toString();
    window.history.replaceState(
      null,
      "",
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    );
  }, [active, kind]);

  const matches = useCallback(
    (p: ArchiveEntry, tags: string[], k: string | null) =>
      (!k || p.kind === k) && tags.every((t) => p.tags.includes(t)),
    []
  );

  const shown = useMemo(
    () => posts.filter((p) => matches(p, active, kind)),
    [posts, active, kind, matches]
  );

  // how many posts each tag would leave if you added it to the current filter
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of tagFamilies) {
      for (const t of f.tags) {
        m.set(
          t,
          posts.filter((p) => matches(p, [...new Set([...active, t])], kind)).length
        );
      }
    }
    return m;
  }, [posts, active, kind, matches]);

  const kindCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const k of kindOrder) {
      m.set(k, posts.filter((p) => matches(p, active, k)).length);
    }
    return m;
  }, [posts, active, matches]);

  const toggleTag = (t: string) =>
    setActive((a) => (a.includes(t) ? a.filter((x) => x !== t) : [...a, t]));

  const filtered = active.length > 0 || kind !== null;

  return (
    <>
      <div className="arch-filter">
        <div className="arch-row">
          <span className="arch-fam" title="what kind of thing it is">
            the form
          </span>
          <div className="arch-chips">
            {kindOrder.map((k) => {
              const n = kindCounts.get(k) ?? 0;
              const on = kind === k;
              return (
                <button
                  key={k}
                  type="button"
                  className="tagchip kindchip-btn"
                  data-on={on || undefined}
                  disabled={!on && n === 0}
                  style={{ ["--accent" as string]: kinds[k].accent }}
                  onClick={() => setKind(on ? null : k)}
                >
                  <i aria-hidden>{kinds[k].emblem}</i>
                  {kinds[k].label}
                  <b>{n}</b>
                </button>
              );
            })}
          </div>
        </div>

        {tagFamilies.map((f) => (
          <div className="arch-row" key={f.id}>
            <span className="arch-fam" title={f.hint}>
              {f.label}
            </span>
            <div className="arch-chips">
              {f.tags.map((t) => {
                const n = counts.get(t) ?? 0;
                const on = active.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    className="tagchip"
                    data-on={on || undefined}
                    disabled={!on && n === 0}
                    style={{ ["--accent" as string]: f.accent }}
                    onClick={() => toggleTag(t)}
                  >
                    {t}
                    <b>{n}</b>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="arch-status">
          <span>
            showing <b>{shown.length}</b> of {posts.length}
            {filtered ? "" : " — pick anything above to narrow it down"}
          </span>
          {filtered && (
            <button type="button" className="arch-clear" onClick={() => { setActive([]); setKind(null); }}>
              clear ×
            </button>
          )}
        </div>
      </div>

      <ul className="arch-list">
        {shown.map((post) => (
          <li key={post.slug}>
            <Link href={`/posts/${post.slug}`} className="win-h text-base leading-snug">
              {post.title}
            </Link>
            {post.blurb && <p className="tx-blurb">{post.blurb}</p>}
            <div className="tx-meta">
              <KindChip kind={post.kind} />
              <span className="tx-date">
                {post.date
                  ? new Date(post.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "—"}
              </span>
            </div>
            <div className="arch-posttags">
              {post.tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  className="tagchip mini"
                  data-on={active.includes(t) || undefined}
                  style={{ ["--accent" as string]: familyOf(t).accent }}
                  onClick={() => toggleTag(t)}
                  title={`filter by ${t}`}
                >
                  {t}
                </button>
              ))}
            </div>
            {post.threadName && (
              <p className="arch-thread">
                <span aria-hidden>⛓</span> part {post.threadOrder} of{" "}
                <Link href="/#threads">{post.threadName}</Link>
              </p>
            )}
          </li>
        ))}
      </ul>

      {shown.length === 0 && (
        <p className="arch-empty">
          nothing in the archive matches all of that. loosen it up ♡
        </p>
      )}
    </>
  );
}
