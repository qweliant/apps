import Link from "next/link";
import { getAllPosts, getTagCounts, getThreads } from "@/lib/functions";
import { kindOrder } from "@/lib/taxonomy";
import Win from "../components/Win";
import KindChip from "../components/KindChip";

export const metadata = {
  title: "Archive — Optimal Frequencies",
  description: "every transmission, newest first.",
};

export default async function PostsPage() {
  const posts = await getAllPosts();
  const tags = await getTagCounts();
  const threads = await getThreads();

  const byKind = kindOrder
    .map((kind) => ({ kind, count: posts.filter((p) => p.kind === kind).length }))
    .filter((k) => k.count > 0);

  // slug -> the thread it belongs to, so a post can say what chain it's part of
  const threadOf = new Map(
    threads.flatMap((t) => t.posts.map((p) => [p.slug, t] as const))
  );

  return (
    <div className="max-w-2xl mx-auto px-3.5 py-10">
      <div className="text-center pb-4">
        <p className="lb-lab tracking-[0.34em]">░░░ the archive ░░░</p>
        <h1 className="font-fredoka font-bold text-[clamp(2rem,5vw,3rem)] leading-none my-1 text-[var(--deep-pink)]">
          every transmission
        </h1>
        <p className="italic text-[var(--muted-text)] m-0">
          {posts.length} of them, newest first. ⋆｡°✩
        </p>
      </div>

      <Win title={<>◈ the shelf</>}>
        <p className="win-note">
          what kind of thing each one is. a rant is not a worse essay, it is a
          different promise.
        </p>
        <div className="arch-kinds">
          {byKind.map(({ kind, count }) => (
            <span key={kind} className="arch-kind">
              <KindChip kind={kind} />
              <b>{count}</b>
            </span>
          ))}
        </div>
        <p className="win-note mt-3 mb-1.5">
          and what they keep being about — {tags.length} tags across the archive:
        </p>
        <div className="lb-cliques">
          {tags.map(({ tag, count }) => (
            <span key={tag} className="clq">
              {tag} <b className="opacity-50">{count}</b>
            </span>
          ))}
        </div>
      </Win>

      <Win title={<>✉ transmissions.log</>}>
        <ul className="arch-list">
          {posts.map((post, i) => {
            const thread = threadOf.get(post.slug);
            return (
              <li key={post.slug}>
                <Link
                  href={`/posts/${post.slug}`}
                  className="win-h text-base leading-snug"
                >
                  {i === 0 && (
                    <span className="home-blink text-[var(--deep-pink)] mr-2 text-xs align-middle font-mono">
                      ★NEW
                    </span>
                  )}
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
                  {post.tags.map((tag) => (
                    <span key={tag} className="tx-tag">
                      #{tag}
                    </span>
                  ))}
                </div>
                {thread && (
                  <p className="arch-thread">
                    <span aria-hidden>⛓</span> part {post.threadOrder} of{" "}
                    <Link href="/#threads">{thread.name}</Link>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Win>

      <p className="text-center mt-6 font-mono text-xs text-[var(--muted-text)] tracking-widest">
        <Link href="/">← back to the broadcast</Link>
      </p>
    </div>
  );
}
