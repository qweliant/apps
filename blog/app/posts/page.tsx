import Link from "next/link";
import { getAllPosts, getThreads } from "@/lib/functions";
import Win from "../components/Win";
import ArchiveBrowser, { type ArchiveEntry } from "../components/ArchiveBrowser";

export const metadata = {
  title: "Archive — Optimal Frequencies",
  description: "every transmission, newest first.",
};

export default async function PostsPage() {
  const posts = await getAllPosts();
  const threads = await getThreads();

  // slug -> the chain it belongs to
  const threadOf = new Map(
    threads.flatMap((t) => t.posts.map((p) => [p.slug, t] as const))
  );

  // hand the client only what it renders — mdxContent and rawContent stay here
  const entries: ArchiveEntry[] = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    kind: p.kind,
    tags: p.tags,
    blurb: p.blurb,
    threadName: threadOf.get(p.slug)?.name,
    threadOrder: p.threadOrder,
  }));

  return (
    <div className="max-w-3xl mx-auto px-3.5 py-10">
      <div className="text-center pb-4">
        <p className="lb-lab tracking-[0.34em]">░░░ the archive ░░░</p>
        <h1 className="font-fredoka font-bold text-[clamp(2rem,5vw,3rem)] leading-none my-1 text-[var(--deep-pink)]">
          every transmission
        </h1>
        <p className="italic text-[var(--muted-text)] m-0">
          {posts.length} of them, newest first. ⋆｡°✩
        </p>
      </div>

      <Win title={<>✉ transmissions.log</>}>
        <p className="win-note">
          tags are the filter — stack them and it narrows. greyed out means the
          archive does not have that combination.
        </p>
        <ArchiveBrowser posts={entries} />
      </Win>

      <p className="text-center mt-6 font-mono text-xs text-[var(--muted-text)] tracking-widest">
        <Link href="/">← back to the broadcast</Link>
      </p>
    </div>
  );
}
