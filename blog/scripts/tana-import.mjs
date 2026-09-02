#!/usr/bin/env node
/**
 * Tana `#content outline` → blog MDX transformer.
 *
 * Usage:
 *   pnpm blog:import <path-to-tana-markdown-dump> [--no-footnotes] [--refresh-meta]
 *
 * The caller produces the dump via MCP:
 *   mcp__tana-local__read_node(nodeId, maxDepth=10) → scripts/.tana-cache/<id>.md
 *
 * Optional sidecar: if `<dump>.refs.json` exists, inline `[text](tana:nodeId)`
 * references are rewritten to `[text](https://...)` before parsing, using the
 * sidecar's `{ nodeId: url }` map. Unresolved refs are stripped to plain text
 * (existing behavior) and reported at the end so they can be filled in later.
 *
 * Prose source: direct non-field children of the outline node.
 * Frontmatter matches the legacy 2b schema already used by content/*.mdx.
 */
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fetchMeta } from "./lib/url-meta.mjs";
import { rehostImages } from "./lib/rehost-images.mjs";

const POST_TYPE_ID = "5c421d8f-fbf0-44a3-9a05-dfe9eb164c76";
const PROP_ID_A = "63535e81-2300-473f-bc15-f55b50eb7e60";
const PROP_ID_B = "8649a72f-a448-44f5-bc9e-395ac8057364";

const TANA_REF_RE = /\[([^\]]+?)\]\(tana:([^)]+)\)/g;

const loadSidecar = (inputPath) => {
  const sidecarPath = inputPath.replace(/\.md$/, "") + ".refs.json";
  if (!fs.existsSync(sidecarPath)) return { map: {}, path: sidecarPath, exists: false };
  try {
    return { map: JSON.parse(fs.readFileSync(sidecarPath, "utf8")), path: sidecarPath, exists: true };
  } catch (err) {
    console.warn(`Failed to parse sidecar ${sidecarPath}: ${err.message}`);
    return { map: {}, path: sidecarPath, exists: false };
  }
};

const resolveTanaRefs = (md, sidecar) => {
  const unresolved = new Set();
  const out = md.replace(TANA_REF_RE, (match, text, nodeId) => {
    const id = nodeId.trim();
    const url = sidecar.map[id];
    if (url) return `[${text.replace(/\s*#\S+\s*$/, "")}](${url})`;
    unresolved.add(id);
    return match;
  });
  return { md: out, unresolved: [...unresolved] };
};

const makeFootnotes = (refreshMeta = false) => {
  const byUrl = new Map();
  const order = [];
  return {
    // Assign the footnote number synchronously, in document order, so
    // concurrent metadata fetches can't race on order.length.
    register(url) {
      if (byUrl.has(url)) return byUrl.get(url);
      const entry = { n: order.length + 1, url, meta: null };
      byUrl.set(url, entry);
      order.push(url);
      return entry;
    },
    async fetchAll() {
      await Promise.all(
        order.map(async (url) => {
          byUrl.get(url).meta = await fetchMeta(url, refreshMeta);
        })
      );
    },
    peek(url) {
      return byUrl.get(url);
    },
    entries: () => order.map((u) => byUrl.get(u)),
  };
};

const escapeMdx = (t) => t.replace(/([{}])/g, "\\$1");

const applyFootnotes = async (body, footnotes) => {
  // (?<!!) so `![alt](url)` is treated as an image, not a citation — otherwise
  // any alt-texted image picks up a footnote superscript and lands in Notes.
  const mdLinkRe = /(?<!!)\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  for (const m of body.matchAll(mdLinkRe)) footnotes.register(m[2]);

  await footnotes.fetchAll();

  return body.replace(mdLinkRe, (match, text, url) => {
    const entry = footnotes.peek(url);
    if (!entry) return match;
    return `[${text}](${url})<sup><a href="#fn-${entry.n}">${entry.n}</a></sup>`;
  });
};

const renderNotes = (footnotes) => {
  const items = footnotes.entries();
  if (!items.length) return "";
  const lis = items
    .map(({ n, url, meta }) => {
      const label = meta?.title
        ? `${meta.title}${meta.siteName ? ` — ${meta.siteName}` : ""}`
        : url;
      return `  <li id="fn-${n}">${escapeMdx(label)}. <a href="${url}">${url}</a></li>`;
    })
    .join("\n");
  return `## Notes\n\n<ol>\n${lis}\n</ol>`;
};

const parseLines = (md) => {
  const lines = md.split("\n");
  const entries = [];
  let i = 0;
  while (i < lines.length) {
    const fence = lines[i].match(/^\s*```(\S*)\s*$/);
    if (fence && entries.length) {
      const lang = fence[1] || "";
      const body = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        body.push(lines[i]);
        i++;
      }
      i++;
      const last = entries[entries.length - 1];
      (last.codeBlocks ||= []).push({ lang, content: body.join("\n") });
      continue;
    }
    const m = lines[i].match(/^(\s*)-\s(.*)$/);
    if (m) entries.push({ depth: m[1].length / 2, text: m[2], codeBlocks: [] });
    i++;
  }
  return entries;
};

const stripNodeId = (t) => t.replace(/\s*<!--\s*node-id:[^>]*-->\s*$/, "").trim();
const stripTodo = (t) => t.replace(/^\[[ xX]\]\s+/, "");
const stripTags = (t) => t.replace(/\s*#\S+/g, "");

const convertHtml = (t) =>
  t
    .replace(/<a\s+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
    .replace(/<code>([\s\S]*?)<\/code>/gi, "`$1`")
    .replace(/<\/?(b|strong|i|em)>/gi, "");

const collapseBoldArtifacts = (t) => t.replace(/\*{4,}/g, "");

const escapeBracesOutsideCode = (t) =>
  t
    .split(/(`[^`]*`)/)
    .map((part, idx) => (idx % 2 === 1 ? part : part.replace(/([{}])/g, "\\$1")))
    .join("");

const cleanContent = (t) =>
  escapeBracesOutsideCode(
    collapseBoldArtifacts(
      convertHtml(
        t
          .replace(/\[([^\]]+?)\s*#\S+\]\(tana:[^)]+\)/g, "$1")
          .replace(/\[([^\]]+)\]\(tana:[^)]+\)/g, "$1")
      )
    )
  ).trim();

const slugify = (title) =>
  title
    .replace(/[\/\\:*?"<>|.'`]/g, "")
    .trim()
    .replace(/\s+/g, "_");

const toTree = (lines) => {
  if (!lines.length) return null;
  const root = { text: lines[0].text, children: [], codeBlocks: lines[0].codeBlocks };
  const stack = [{ node: root, depth: lines[0].depth }];
  for (let i = 1; i < lines.length; i++) {
    const { depth, text, codeBlocks } = lines[i];
    while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
    const parent = stack.length ? stack[stack.length - 1].node : root;
    const node = { text, children: [], codeBlocks };
    parent.children.push(node);
    stack.push({ node, depth });
  }
  return root;
};

const normalizeFieldName = (n) =>
  n
    .replace(/<\/?(b|strong|i|em)>/gi, "")
    .replace(/^[^a-zA-Z]+/, "")
    .trim()
    .toLowerCase();

const parseField = (node) => {
  const m = node.text.match(/^\*\*([^*]+?)\*\*:\s*(.*)$/);
  if (!m) return null;
  return {
    name: normalizeFieldName(m[1]),
    inline: stripNodeId(m[2]),
    children: node.children,
  };
};

const fieldContent = (f) => {
  if (f.inline) return cleanContent(f.inline);
  return f.children
    .map((c) => cleanContent(stripNodeId(c.text)))
    .filter(Boolean)
    .join(" ");
};

const normalizeTitle = (text) => {
  let t = stripTodo(stripNodeId(text));
  t = stripTags(t);
  t = t.replace(/\s*\|\s*[^|]+$/, "");
  t = t.replace(/\*\*/g, "");
  return cleanContent(t);
};

const TRUNC_RE = /^\*\[\.\.\.\s*\d+\s+children truncated due to depth limit\]\*$/;
const URL_RE = /^https?:\/\/\S+$/;
const urlToLink = (t) => (URL_RE.test(t) ? `[${t}](${t})` : t);
const demoteH1 = (t) => t.replace(/^#\s+/, "## ");

const decodeEntities = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

const renderCodeBlocks = (cbs) =>
  (cbs || [])
    .map((cb) => "```" + cb.lang + "\n" + decodeEntities(cb.content) + "\n```")
    .join("\n\n");

const hasCode = (node) => node.codeBlocks && node.codeBlocks.length > 0;

const renderChildrenAsProse = (children) => {
  const blocks = [];
  let i = 0;
  while (i < children.length) {
    const start = i;
    while (
      i < children.length &&
      children[i].children.length === 0 &&
      !hasCode(children[i]) &&
      !TRUNC_RE.test(children[i].text) &&
      cleanContent(stripNodeId(children[i].text)).length < 60
    ) {
      i++;
    }
    const runLen = i - start;
    if (runLen >= 3) {
      blocks.push(
        children
          .slice(start, i)
          .map((c) => `- ${urlToLink(cleanContent(stripNodeId(c.text)))}`)
          .join("\n")
      );
    } else {
      for (let j = start; j < i; j++) {
        blocks.push(urlToLink(cleanContent(stripNodeId(children[j].text))));
      }
    }
    if (i < children.length) {
      blocks.push(renderNode(children[i], 1));
      i++;
    }
  }
  return blocks.filter(Boolean).join("\n\n");
};

const renderNode = (node, depth) => {
  if (TRUNC_RE.test(node.text)) return "";
  const raw = cleanContent(stripNodeId(node.text));
  const code = renderCodeBlocks(node.codeBlocks);

  if (!raw) {
    if (!node.children.length && !code) return "";
    const body = renderChildrenAsProse(node.children);
    return [code, body].filter(Boolean).join("\n\n");
  }

  if (URL_RE.test(raw)) {
    const link = urlToLink(raw);
    return [link, code].filter(Boolean).join("\n\n");
  }

  const text = demoteH1(raw);
  if (!node.children.length) return [text, code].filter(Boolean).join("\n\n");

  const looksLikeHeading =
    depth === 0 &&
    text.length <= 80 &&
    !/[.,]$/.test(text) &&
    !text.startsWith("#");
  const body = renderChildrenAsProse(node.children);
  return looksLikeHeading
    ? [`## ${text}`, code, body].filter(Boolean).join("\n\n")
    : [text, code, body].filter(Boolean).join("\n\n");
};

const escYaml = (s) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

const FRONTMATTER_FIELDS = new Set([
  "category",
  "status",
  "workflow status",
  "draft",
  "term",
  "thesis",
  "builds on",
  "horizon",
  "details",
  "sources",
  "container",
  "scheduled for",
  "due date",
]);

const parseDateToIso = (raw) => {
  if (!raw) return new Date().toISOString();
  if (!/\b(19|20)\d{2}\b/.test(raw)) return new Date().toISOString();
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d.toISOString();
  return new Date().toISOString();
};

/**
 * Categorization block (see lib/taxonomy.ts). Emitted on every import so a new
 * post lands classified instead of silently defaulting to an untagged essay
 * outside every thread. Pass --kind/--tags/--blurb/--thread to set it at import
 * time; otherwise it comes out with a TODO you can fill in.
 */
const renderTaxonomy = ({ kind, tags, blurb, thread, threadOrder }) => {
  const lines = [
    "",
    "# \u2500\u2500 categorization \u2500\u2500 (see lib/taxonomy.ts)",
    `kind: ${escYaml(kind || "essay")}`,
    `tags: [${(tags || []).map(escYaml).join(", ")}]`,
    `blurb: ${escYaml(blurb || "")}`,
  ];
  if (!kind || !tags?.length || !blurb) {
    lines.push("# TODO: set kind/tags/blurb above before publishing");
  }
  if (thread) {
    lines.push(`thread: ${escYaml(thread)}`);
    lines.push(`threadOrder: ${threadOrder ?? 1}`);
  }
  return lines;
};

const renderFrontmatter = ({ title, dateIso, objectId, taxonomy }) =>
  [
    "---",
    `title: ${escYaml(title)}`,
    `date: ${escYaml(dateIso)}`,
    `type: ${escYaml(POST_TYPE_ID)}`,
    `pinned: false`,
    `pageCustomization:`,
    `  backgroundColor: ""`,
    `  backgroundImage: ""`,
    `  defaultFont: "ui-sans-serif"`,
    `  freeDrag: false`,
    `properties:`,
    `  ${PROP_ID_A}:`,
    `    objectId: ${escYaml(objectId)}`,
    `    boolean: false`,
    `    date: ${escYaml(dateIso)}`,
    `  ${PROP_ID_B}:`,
    `    objectId: ${escYaml(objectId)}`,
    `    value: ""`,
    `    boolean: false`,
    ...renderTaxonomy(taxonomy ?? {}),
    "---",
  ].join("\n");

const main = async () => {
  const args = process.argv.slice(2);
  const inputPath = args.find((a) => !a.startsWith("--"));
  const skipFootnotes = args.includes("--no-footnotes");
  const refreshMeta = args.includes("--refresh-meta");
  const flag = (name) =>
    args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  const taxonomy = {
    kind: flag("kind"),
    tags: flag("tags")?.split(",").map((t) => t.trim()).filter(Boolean),
    blurb: flag("blurb"),
    thread: flag("thread"),
    threadOrder: flag("threadOrder") ? Number(flag("threadOrder")) : undefined,
  };

  if (!inputPath) {
    console.error("Usage: pnpm blog:import <path-to-tana-markdown-dump> [--no-footnotes] [--refresh-meta]\n" +
        "         [--kind=essay|rant|review|build|note] [--tags=a,b,c] [--blurb=\"...\"]\n" +
        "         [--thread=<thread-id> --threadOrder=<n>]");
    process.exit(1);
  }

  const resolvedInput = path.resolve(inputPath);
  const rawMd = fs.readFileSync(resolvedInput, "utf8");
  const sidecar = loadSidecar(resolvedInput);
  const { md, unresolved } = resolveTanaRefs(rawMd, sidecar);

  const tree = toTree(parseLines(md));
  if (!tree) {
    console.error("Empty input.");
    process.exit(1);
  }

  const title = normalizeTitle(tree.text);
  if (!title) {
    console.error("Could not parse title from root node.");
    process.exit(1);
  }

  const fields = new Map();
  const prose = [];
  for (const child of tree.children) {
    const f = parseField(child);
    if (f && FRONTMATTER_FIELDS.has(f.name)) fields.set(f.name, f);
    else if (f) continue;
    else prose.push(child);
  }

  const scheduled = fields.get("scheduled for");
  const dateIso = parseDateToIso(scheduled ? fieldContent(scheduled) : "");
  const objectId = randomUUID();

  let body = prose
    .map((n) => renderNode(n, 0))
    .filter(Boolean)
    .join("\n\n");

  const slug = slugify(title);

  // Before footnotes: rehosting turns remote image URLs into local paths, which
  // also keeps them out of the citation pass.
  const images = await rehostImages(body, {
    slug,
    imagesDir: path.join(process.cwd(), "public", "images"),
  });
  body = images.body;

  let notesSection = "";
  if (!skipFootnotes) {
    const footnotes = makeFootnotes(refreshMeta);
    body = await applyFootnotes(body, footnotes);
    notesSection = renderNotes(footnotes);
  }

  const output =
    renderFrontmatter({ title, dateIso, objectId, taxonomy }) +
    "\n\n" +
    `# ${title}\n\n` +
    body +
    (notesSection ? "\n\n" + notesSection : "") +
    "\n";

  const outPath = path.join(process.cwd(), "content", `${slug}.mdx`);
  fs.writeFileSync(outPath, output, "utf8");

  console.log(`Wrote ${outPath}`);
  for (const name of images.rehosted) console.log(`  rehosted image: ${name}`);
  if (images.failed.length) {
    console.warn(
      `\n${images.failed.length} image(s) could not be rehosted and are still ` +
        `pointing at a remote host. They will break if that host rotates or expires:`
    );
    for (const f of images.failed) console.warn(`  - ${f.why}: ${f.url.slice(0, 100)}`);
  }
  if (!prose.length) {
    console.warn(
      "No prose found as direct children of the outline. " +
        "This pipeline reads direct children only — it ignores the Draft field. " +
        "Move prose up to the outline's top level or adjust the script."
    );
  }
  if (unresolved.length) {
    console.warn(
      `\n${unresolved.length} unresolved tana ref(s). To turn these into footnotes, ` +
        `populate ${sidecar.path} with { nodeId: "https://..." } entries:`,
    );
    for (const id of unresolved) console.warn(`  - ${id}`);
  }
};

main();
