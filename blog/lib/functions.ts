import { compileMDX } from "next-mdx-remote/rsc";
import path from "path";
import fs from "fs";
import rehypeDocument from "rehype-document";
import rehypeFormat from "rehype-format";
import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { cache } from "react";
import { threads, type Thread } from "./taxonomy";

export async function markdownToHtml(markdown: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeDocument)
    .use(rehypeFormat)
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
}

type PostFrontmatter = {
  title: string;
  date: string;
  kind?: string;
  tags?: string[];
  blurb?: string;
  thread?: string;
  threadOrder?: number;
};

export const getAllPosts = cache(async function getAllPosts() {
  const postsDir = path.join(process.cwd(), "content");
  const filenames = fs
    .readdirSync(postsDir)
    .filter((name) => name.endsWith(".mdx"));

  const posts = await Promise.all(
    filenames.map(async (name) => {
      const slug = name.replace(/\.mdx$/, "");
      const filePath = path.join(postsDir, name);
      const fileContent = fs.readFileSync(filePath, "utf8");

      const frontmatterEnd = fileContent.indexOf("---", 3);
      const rawContent =
        frontmatterEnd !== -1
          ? fileContent.slice(frontmatterEnd + 3).trim()
          : fileContent;

      const { frontmatter, content } = await compileMDX<PostFrontmatter>({
        source: fileContent,
        options: { parseFrontmatter: true },
      });

      return {
        slug,
        rawContent,
        title: frontmatter?.title || slug.replace(/-/g, " "),
        date: frontmatter?.date ?? "",
        mdxContent: content,
        // ── categorization (see lib/taxonomy.ts) ──
        kind: frontmatter?.kind ?? "essay",
        tags: frontmatter?.tags ?? [],
        blurb: frontmatter?.blurb ?? "",
        thread: frontmatter?.thread,
        threadOrder: frontmatter?.threadOrder,
      };
    })
  );

  return posts
    .filter((post) => post !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
});

export type Post = Awaited<ReturnType<typeof getAllPosts>>[number];

/**
 * Threads, resolved against the archive: a chain of posts that build on one
 * another, ordered by the `threadOrder` each post declares. A thread whose
 * posts have all been deleted drops out rather than rendering an empty rail.
 */
export const getThreads = cache(async function getThreads() {
  const posts = await getAllPosts();

  return threads
    .map((thread: Thread) => ({
      ...thread,
      posts: posts
        .filter((p) => p.thread === thread.id)
        .sort((a, b) => (a.threadOrder ?? 0) - (b.threadOrder ?? 0))
        .map((p) => ({
          slug: p.slug,
          title: p.title,
          date: p.date,
          kind: p.kind,
          beat: thread.beats[p.slug] ?? p.blurb,
        })),
    }))
    .filter((t) => t.posts.length > 0);
});

/** Every tag in the archive with its frequency, most-used first. */
export const getTagCounts = cache(async function getTagCounts() {
  const posts = await getAllPosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
});
