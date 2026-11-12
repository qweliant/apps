/* eslint-disable @next/next/no-img-element -- self-hosted decorative old-web graphics */
import Link from "next/link";
import type { CSSProperties } from "react";
import type { IconType } from "react-icons";
import { FaGithub, FaPython } from "react-icons/fa";
import {
  SiElixir,
  SiPhoenixframework,
  SiRust,
  SiTypescript,
  SiPostgresql,
  SiMqtt,
  SiBun,
  SiSqlite,
} from "react-icons/si";
import { getAllPosts, getThreads } from "@/lib/functions";
import Win from "./components/Win";
import Marquee from "./components/Marquee";
import VisitorCounter from "./components/VisitorCounter";
import Newsletter from "./components/Newsletter";
import KindChip from "./components/KindChip";
import { listPublicAssets } from "@/lib/assets";
import { aboutSections } from "@/lib/about";

type Project = {
  title: string;
  description: string;
  url: string;
  live?: string;
  stack: IconType[];
};

const projects: Project[] = [
  {
    title: "Ankaa",
    description:
      "Real-time monitoring and alerting for at-home hemodialysis — catches critical events like severe hypotension and blood loss and pages caregivers. Built for NxStage setups with Phoenix LiveView and a Rust sensor layer.",
    url: "https://github.com/qweliant/ankaa",
    stack: [SiElixir, SiPhoenixframework, SiPostgresql, SiRust, SiMqtt],
  },
  {
    title: "Fine Shyt",
    description:
      "Photo-curation AI that learns your eye: each shot gets a CLIP embedding and a Ridge-regression probe trained on your star ratings, so the match score drifts toward what you actually like. Real-time gallery over a TB of RAWs.",
    url: "https://github.com/qweliant/fineshyt",
    live: "https://qweliant.github.io/fineshyt/",
    stack: [SiElixir, SiPhoenixframework, SiPostgresql, FaPython],
  },
  {
    title: "Luminosity",
    description:
      "Local-first reflective journal that traces friction back to unmet needs, value conflicts, and behavior patterns. No accounts, no telemetry — localStorage is the source of truth, with an optional Bun + SQLite backup sidecar.",
    url: "https://github.com/qweliant/luminosity",
    live: "https://luminosityledger.netlify.app/",
    stack: [SiTypescript, SiBun, SiSqlite],
  },
  {
    title: "prosemirror-pretext",
    description:
      "A canvas-based text editor: ProseMirror's document model + Pretext's pure-arithmetic layout, every glyph drawn with ctx.fillText — no contenteditable. Caret and coordinate reads stay flat where DOM editors pay a reflow tax.",
    url: "https://github.com/qweliant/prosemirror-pretext",
    stack: [SiTypescript],
  },
  {
    title: "libraw",
    description:
      "Elixir library for native camera RAW decoding on the BEAM — a Rustler (Rust) NIF wrapping libraw. The decode layer under the photo pipeline.",
    url: "https://github.com/qweliant/libraw",
    stack: [SiElixir, SiRust],
  },
  {
    title: "memento_mori",
    description:
      "A digital time capsule: leave messages for the people you love, unlocked exactly when the time is right.",
    url: "https://github.com/qweliant/memento_mori",
    stack: [SiElixir, SiPhoenixframework],
  },
];

const currently = [
  {
    label: "on my desk",
    title: "History as a System",
    by: "José Ortega y Gasset",
    note: "revisiting for a part three someday",
  },
  {
    label: "on loop",
    title: "HxH we are so back",
    by: "Yoshihiro Togashi",
    note: "`You should enjoy the little detours to the fullest. Because that's where you'll find the things more important than what you want.`",
  },
  {
    label: "on my mind",
    title: "the web as a garden versus a marketplace",
    by: "Engelbart / Bush / Nelson",
    note: "augmenting intelligence vs selling boxes",
  },
];

const seedlings = [
  {
    icon: "🌻",
    title: "Digital IP, Crypto, and the Human Factor",
    note: "ownership, privacy, and governance beyond ideological extremes. i'm four drafts deep though so pray for me",
    stage: 3,
  },
  {
    icon: "🌱",
    title: "The Web Does Not Seem Mature",
    note: "bush, engelbart, and nelson's xanadu, then the protocol wars. the web shipped without an ownership primitive, and surveillance became the business model",
    stage: 2,
  },
  {
    icon: "🌱",
    title: "Moderation Is Property, Not Speech",
    note: "you never owned the account, so a ban isn't censorship, it's eviction. meta → reddit → VPNs, one problem at three scales",
    stage: 1,
  },
  {
    icon: "🌱",
    title: "How Fluid Can Identity Be",
    note: "it's great being black. i don't believe in an a priori racial order. but without one, where does the identity go?",
    stage: 1,
  },
  {
    icon: "🌱",
    title: "SATIRE: The Black Tubi Pipeline",
    note: "when is satire satire? signifyin', Quan Millz, and black media archetypes",
    stage: 1,
  },
  {
    icon: "🌱",
    title: "The Commoditization of Health Data",
    note: "23andMe went bankrupt making your genome a liquid asset…",
    stage: 2,
  },
  {
    icon: "🌱",
    title: "The Undiscovered Self pt. 3",
    note: "stalled on Ortega y Gasset. jung got me to the shadow, but not to what a people does with one",
    stage: 1,
  },
];

/**
 * The other half of the greenhouse. A seedling is a shape; these are the ones
 * that got turned over long enough that i will defend the sentence. Each is the
 * flat claim, and the post is the receipt.
 */
const takenRoot = [
  {
    claim:
      "a simulation of cognition is not cognition. taking a turtle out and calling it a duck",
    slug: "Dont_Let_the_Medium_Dictate_a_Purpose_for_the_Message",
  },
  {
    claim:
      "power has no throne, and kings come and go. build institutions that absorb the worst of them, so even when a despot gets elected nothing goes to shit",
    slug: "Emperor_Hostage_Despot",
  },
  {
    claim:
      "perception is virtual. technology is the artifact left over when lived experience gets mapped onto a medium",
    slug: "Where_to_go_from_here",
  },
  {
    claim:
      "jung is right that the mass man is the crisis, and wrong that the individual is an atom. the self/other line is fluid, and the shadow needs a method, not vibes",
    slug: "The_Undiscovered_Self_pt_2",
  },
  {
    claim:
      "we should probably stop racializing each other. antiracism is an institutional practice or it is nothing",
    slug: "Notes_on_Being_Black_and_100_Amazing_Facts_About_the_Negro",
  },
  {
    claim: "an alarm that only beeps in the room is not a safety net",
    slug: "Building_an_Open-Source_Safety_Net_for_Home_Hemodialysis",
  },
];

/**
 * Link roll. `for` names the thing on this site the link actually holds up —
 * an essay whose argument leans on it, or a seedling it is evidence for. No
 * wikipedia, no dead links; every URL here resolves as of 09.01.26.
 */
const linkRoll = [
  {
    title: "she bon",
    url: "https://hackaday.io/project/158886-she-bon",
    note: "sarah petkus builds body-borne sensors for arousal and publishes the schematics. the whole open-source answer to “whose body data, read by whom”",
    weight: "the commoditization of health data",
  },
  {
    title: "being and the screen",
    url: "https://mitpress.mit.edu/9780262043168/being-and-the-screen/",
    note: "vial's ontophany — technologies are not tools, they are structures of perception. the load-bearing beam under my third answer",
    weight: "where to go from here",
  },
  {
    title: "the solid project",
    url: "https://solidproject.org/",
    note: "berners-lee's pods. what owning your data looks like when it isn't a coin",
    weight: "digital IP, crypto, and the human factor",
  },
  {
    title: "revolutions podcast",
    url: "https://revolutionspodcast.com/",
    note: "mike duncan, all of it. the napoleon arc is the reason i stopped shitting on france",
    weight: "emperor, hostage, despot!",
  },
  {
    title: "the welfare queen experiment",
    url: "https://niemanreports.org/the-welfare-queen-experiment/",
    note: "how one woman got turned into a national myth by a reporting incentive. the mechanism, documented",
    weight: "a rant on the genetic lottery",
  },
  {
    title: "history of philosophy without any gaps — egypt",
    url: "https://historyofphilosophy.net/egypt",
    note: "peter adamson starting where the canon usually declines to",
    weight: "notes on being black",
  },
  {
    title: "save the archive",
    url: "https://www.savethearchive.com/NewsLeaders",
    note: "the NYT, the Atlantic and USA Today are blocking the wayback machine from preserving their journalism. sign it",
    weight: "rocket league & stewardship",
  },
  {
    title: "living luminously",
    url: "https://www.lesswrong.com/s/ynMFrq9K5iNMfSZNg/p/9o3Cjjem7AbmmZfBs",
    note: "alicorn. the sequence that sent me on the whole mental-health thing, and the app is named after it",
    weight: "i over engineered a journal",
  },
  {
    title: "metr: ai and experienced devs",
    url: "https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/",
    note: "measured instead of vibed — devs were slower with the tools and certain they were faster. keep it near any AGI conversation",
    weight: "don't let the medium dictate",
  },
  {
    title: "sophie debenedetto",
    url: "https://sophiedebenedetto.com/",
    note: "the elixir + liveview writing that made the dialysis monitor buildable by one person",
    weight: "an open-source safety net",
  },
  {
    title: "healthcare marketplaces → ad tech",
    url: "https://techcrunch.com/2026/05/04/us-healthcare-marketplaces-shared-citizenship-and-race-data-with-ad-tech-giants/",
    note: "almost every state-run insurance exchange piped applications to meta, google, snap. race, zip codes, incarcerated family members. via a pixel",
    weight: "the commoditization of health data",
  },
  {
    title: "captchas are a cookie farm",
    url: "https://www.pcgamer.com/gaming-industry/a-2023-study-concluded-captchas-are-a-tracking-cookie-farm-for-profit-masquerading-as-a-security-service-that-made-us-spend-819-billion-hours-clicking-on-traffic-lights-to-generate-nearly-usd1-trillion-for-google/",
    note: "819 million hours of clicking traffic lights, sold back to you as security. surveillance as the business model, in miniature",
    weight: "the web does not seem mature",
  },
  {
    title: "xanalogical structure, needed now more than ever",
    url: "https://xanadu.com.au/ted/XUsurvey/xuDation.html",
    note: "ted nelson, forty years on, listing exactly what the web broke. bidirectional links, transclusion, getting paid",
    weight: "the web does not seem mature",
  },
  {
    title: "enshittification",
    url: "https://www.wired.com/story/tiktok-platforms-cory-doctorow/",
    note: "doctorow. moderation as an extraction lever, not a safety feature. it isn't incompetence, it's the phase they're in",
    weight: "moderation is property, not speech",
  },
  {
    title: "code v2",
    url: "https://codev2.cc/",
    note: "lessig, free online. code is law, so moderation is architecture, and arguing it as policy never resolves",
    weight: "moderation is property, not speech",
  },
  {
    title: "content credentials 2.3",
    url: "https://c2pa.org/the-c2pa-launches-content-credentials-2-3-and-celebrates-5-years-of-impact-across-the-digital-ecosystem/",
    note: "the C2PA's open provenance standard. where a file came from and how it changed, carried in the file",
    weight: "digital IP, crypto, and the human factor",
  },
  {
    title: "the crypto anarchist manifesto",
    url: "https://groups.csail.mit.edu/mac/classes/6.805/articles/crypto/cypherpunks/may-crypto-manifesto.html",
    note: "tim may, 1988. one of the ideological extremes the essay is trying to get past",
    weight: "digital IP, crypto, and the human factor",
  },
  {
    title: "open source bait and switch",
    url: "https://debugagent.com/open-source-bait-and-switch",
    note: "open source as a weapon between companies. there's a retail word for it: loss leader",
    weight: "the web does not seem mature",
  },
  {
    title: "the society of the spectacle, illustrated",
    url: "https://hyperallergic.com/an-illustrated-guide-to-guy-debords-the-society-of-the-spectacle/",
    note: "debord for people who won't read debord. friendships and feelings turned into images, then sold back",
    weight: "the web does not seem mature",
  },
  {
    title: "beware trivial inconveniences",
    url: "https://www.lesswrong.com/posts/reitXJgJXFzKpdKyd/beware-trivial-inconveniences",
    note: "the great firewall leaks everywhere and still works. you don't have to ban anything if you make it a little annoying",
    weight: "moderation is property, not speech",
  },
  {
    title: "the oceanstore project",
    url: "https://oceanstore.cs.berkeley.edu/info/overview.html",
    note: "berkeley, ~2000. a global store on untrusted servers where anyone can sell capacity. ownership at the infrastructure layer, twenty years before crypto said it",
    weight: "digital IP, crypto, and the human factor",
  },
  {
    title: "vitalik on network states",
    url: "https://vitalik.eth.limo/general/2024/04/01/dc.html",
    note: "crypto's own guy reckoning with where code-as-governance runs out",
    weight: "digital IP, crypto, and the human factor",
  },
  {
    title: "arendt, men in dark times",
    url: "https://www.themarginalian.org/2016/04/12/hannah-arendt-men-in-dark-times/",
    note: "the pariah, and why humanity shows up in friendship, not fraternity. we only humanize the world by talking about it",
    weight: "how fluid can identity be",
  },
  {
    title: "stewardship of global collective behavior",
    url: "https://www.pnas.org/doi/10.1073/pnas.2025764118",
    note: "PNAS. we're rewiring how billions of people behave with no science of it. collective behavior as a crisis discipline",
  },
  {
    title: "league of entropy",
    url: "https://blog.cloudflare.com/league-of-entropy/",
    note: "a public randomness beacon nobody owns. drand is what memento mori leans on",
  },
  {
    title: "dougengelbart.org",
    url: "https://www.dougengelbart.org/content/view/138",
    note: "augmenting human intelligence, 1962",
  },
  {
    title: "as we may think by vannevar bush",
    url: "https://www.theatlantic.com/magazine/archive/1945/07/as-we-may-think/303881/",
    note: "the memex, seventy years early",
  },
  {
    title: "mimms museum of technology and art",
    url: "https://mimmsmuseum.org/donate/",
    note: "donate. atlanta needs this to survive",
  },
  {
    title: "internet archive",
    url: "https://archive.org/",
    note: "voyager-for-the-unknown energy",
  },
  {
    title: "heptabase",
    url: "https://medium.com/heptabase/my-vision-the-context-c73e29981685",
    note: "alan chan on the philosophy behind the tools",
  },
  {
    title: "you may already be a sinner",
    url: "https://www.lesswrong.com/posts/Cq45AuedYnzekp3LX/you-may-already-be-a-sinner",
    note: "tversky's hidden-variable blind spot",
  },
  {
    title: "the c10k problem",
    url: "https://www.kegel.com/c10k.html",
    note: "still the reference for concurrency",
  },
  {
    title: "tilde.town / the friendly web",
    url: "https://tilde.town/",
    note: "proof the old internet is not dead",
  },
];

const shrine = [
  {
    icon: "⚓",
    title: "Eiichiro Oda",
    line: '"as long as people hunger for freedom, these things will exist."',
  },
  {
    icon: "✿",
    title: "Mishima and The Golden Pavilion",
    line: "can acts of destruction be virtuous? what shines, burns.",
  },
  {
    icon: "✵",
    title: "Carl Jung",
    line: "the undiscovered self. individuation against the mass!",
  },
  {
    icon: "♡",
    title: "hi mom",
    line: "i made passive alerts for dialysis. safehemo is for people like you.",
  },
  { icon: "☄︎", title: "Rocket League", line: "cars with rockets!" },
  {
    icon: "⚘",
    title: "hibiscus + lavender",
    line: "angiosperms be real floral with it",
  },
];

const updates = [
  { d: "11.09.26", t: "opened a fanfic draft. no, you can't read it yet" },
  { d: "10.26.26", t: "shipped downtime — a d&d downtime planner for my table" },
  { d: "10.21.26", t: "spike lee series: crooklyn → clockers → girl 6" },
  { d: "10.04.26", t: "prosemirror-pretext 0.3.0 — touch, IME, marks survive copy/paste" },
  { d: "09.01.26", t: "the window chrome got real + tags are a filter now" },
  { d: "08.16.26", t: "ideation trace: tana + git → a searchable map of where ideas came from" },
  { d: "08.11.26", t: "built a distributed-systems deep-dive curriculum in tana" },
  { d: "08.01.26", t: "libraw 0.3.0 — camera RAW decoding on the BEAM" },
  { d: "02.20.25", t: "site established. hello world ✦" },
];

const marqueeItems = [
  "broadcasting on optimal frequencies",
  "now watering",
  "one piece theories",
  "mimetic desire",
  "carl jung's shadow",
  "the beam & the actor model",
  "irrigation cities",
  "hand-embroidered css",
  "what shines, burns. so watch out",
  "the black tubi pipeline",
  "clip embeddings & vibes",
  "support the weird web",
];

const endorse = [
  { src: "/buttons/stamps/mag-daisy.png", url: "https://www.are.na/", label: "are.na — a visual commonplace book" },
  { src: "/buttons/stamps/mag-rose.png", url: "https://100r.co/", label: "hundred rabbits — off-grid tools & life" },
  { src: "/buttons/stamps/eyes.gif", url: "https://wiby.me/", label: "wiby — search the indie web" },
  { src: "/buttons/stamps/3.gif", url: "https://ferd.ca/", label: "ferd.ca — erlang/elixir essays" },
  { src: "/buttons/stamps/pantone_peach_by_king_lulu_deer-dc6iyjl.png", url: "https://sadgrl.online/", label: "sadgrl — webcore & old-web resources" },
  { src: "/buttons/stamps/furby_stamp_1_by_beepudding-dbfy82u.png", url: "https://neal.fun/", label: "neal.fun — playful web toys" },
];

const anime = ["Bleach", "Akira", "Ghost Stories", "s-CRY-ed", "Anohana", "Neon Genesis Evangelion", "Frieren", "Serial Experiments Lain", "The Big O", "Angel's Egg"];
const manga = ["Shamo", "Homunculus", "Hunter × Hunter", "One Piece", "Air Gear", "Boy's Abyss", "Dorohedoro"];
const sanrio = ["Hello Kitty", "Kuromi", "Cinnamoroll", "Keroppi"];
const movies = ["Spirited Away", "The Color Purple", "The Face of Another", "Women on the Verge of a Nervous Breakdown", "Andrei Rublev", "anything Vincent Price"];
const snacks = ["truffle chips", "cornflake chocolate", "spinach dip", "Reese's", "M&Ms", "cookies", "ice cream"];
const plants = ["bee balm", "st john's wort", "thai hibiscus", "seneca sunflowers", "magnolia grandiflora"];

/**
 * Ripeness. Three pips, filled by `stage` — how far a seedling has actually
 * gotten, so "four drafts deep" and "one sentence in a note" don't sit on the
 * page looking like the same commitment.
 */
function Ripeness({ stage }: { stage: number }) {
  return (
    <span className="ripeness" title={`stage ${stage} of 3`}>
      <span className="sr-only">stage {stage} of 3</span>
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= stage ? "on" : ""} aria-hidden>
          {n <= stage ? "◉" : "○"}
        </i>
      ))}
    </span>
  );
}

/**
 * One thread. Collapsed by default in the compact panel so five chains fit;
 * maximized, every chain is open at once and the beats read straight through
 * as a single argument, which is the whole reason to blow the panel up.
 */
function ThreadChain({
  thread,
  open,
}: {
  thread: Awaited<ReturnType<typeof getThreads>>[number];
  open: boolean;
}) {
  return (
    <details
      className="thr"
      open={open}
      style={{ "--accent": thread.accent } as CSSProperties}
    >
      <summary className="thr-h">
        <span className="thr-em" aria-hidden>
          {thread.emblem}
        </span>
        {thread.name}
        <span className="thr-n">{thread.posts.length} posts</span>
      </summary>
      <p className="thr-blurb">{thread.blurb}</p>
      <ol className="thr-chain">
        {thread.posts.map((post, i) => (
          <li key={post.slug}>
            <span className="step" aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="body">
              <Link href={`/posts/${post.slug}`} className="t">
                {post.title}
              </Link>
              <span className="yr">
                {post.date ? new Date(post.date).getFullYear() : ""}
              </span>
              <p className="beat">{post.beat}</p>
            </div>
          </li>
        ))}
      </ol>
      {thread.open && <p className="thr-open">◌ {thread.open}</p>}
    </details>
  );
}

/**
 * A "stuff i like" panel. Each category carries its own accent from the site
 * palette, threaded to the chips as --accent so the six boxes read as six
 * distinct collections instead of six identical grey lists.
 */
function FaveWin({
  emblem,
  name,
  accent,
  items,
}: {
  emblem: string;
  name: string;
  accent: string;
  items: string[];
}) {
  return (
    <Win
      title={
        <>
          <span
            className="fave-emblem"
            style={{ "--accent": accent } as CSSProperties}
            aria-hidden
          >
            {emblem}
          </span>
          <span className="fave-name">{name}</span>
          <span className="fave-count">{items.length}</span>
        </>
      }
    >
      <div
        className="lb-cliques fave-cliques"
        style={{ "--accent": accent } as CSSProperties}
      >
        {items.map((it) => (
          <span key={it} className="clq">
            {it}
          </span>
        ))}
      </div>
    </Win>
  );
}

export default async function Home() {
  const posts = await getAllPosts();
  const postThreads = await getThreads();
  // "taken root" quotes a claim and links the post that argues it; look the
  // post up so a renamed or deleted essay drops its link instead of 404ing.
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const blinkies = listPublicAssets("buttons/blinkies");
  const stamps = listPublicAssets("buttons/stamps");
  // stamps used in the "i endorse" box (left rail) shouldn't repeat in the wall
  const wallStamps = stamps.filter((s) => !endorse.some((e) => e.src === s));

  return (
    <div className="max-w-[1180px] mx-auto px-3.5 pb-10">
      {/* ── top strip ── */}
      <div className="blinky-strip pt-4 pb-2.5">
        {blinkies.length ? (
          blinkies.map((src) => <img key={src} src={src} alt="" />)
        ) : (
          <>
            <span className="blinky">★ made with ♥ not AI ★</span>
            <span className="blinky b2">best viewed with a snack</span>
            <span className="blinky b3">hibiscus-adjacent</span>
            <span className="blinky b4">the weird web lives</span>
            <span className="blinky">eternal construction</span>
          </>
        )}
      </div>

      <div className="text-center pt-1.5 pb-0.5">
        <p className="lb-lab tracking-[0.34em]">░░░ optimal frequencies ░░░</p>
        <h1 className="font-fredoka font-bold text-[clamp(2.4rem,6vw,4rem)] leading-none my-1 text-[var(--deep-pink)]">
          hi, i&apos;m broadcasting{" "}
          <span className="home-blink text-[var(--deep-pink)]">★</span>
        </h1>
        <p className="italic text-[var(--muted-text)] m-0">
          you can&apos;t tell if it&apos;s a good idea or a rant.
        </p>
        <p className="text-xs font-mono text-[var(--muted-text)] tracking-widest mt-2">
          [{" "}
          <Link
            href="/posts"
            className="text-[var(--sakura)] underline decoration-dotted"
          >
            essays
          </Link>{" "}
          ·{" "}
          <Link
            href="#garden"
            className="text-[var(--sakura)] underline decoration-dotted"
          >
            garden
          </Link>{" "}
          ·{" "}
          <Link
            href="/fotos"
            className="text-[var(--sakura)] underline decoration-dotted"
          >
            fotos
          </Link>{" "}
          ]
        </p>
      </div>

      <div className="my-4">
        <Marquee items={marqueeItems} />
      </div>

      {/* ── content-centered: wide main column + furniture rails ── */}
      <div className="lb-columns">
        {/* MAIN CONTENT (center, wide) — source-first so it leads on mobile */}
        <div className="lb-col lb-main">
          <Win title={<>✦ welcome.html</>}>
            <p className="m-0 text-[var(--foreground)]">
              well met friends, this is{" "}
              <b className="text-[var(--sakura)]">optimal frequencies</b>. i am
              thankful for your presence. i like coding, anime, and plants. this
              site is a place to put the thoughts about things. feel free to
              poke around ♥
            </p>
          </Win>

          <Win
            title={<>✉ latest transmissions</>}
            bodyClassName="win-body win-scroll"
          >
            <ul className="grid gap-2 list-none m-0 p-0">
              {posts.map((post, i) => (
                <li
                  key={post.slug}
                  className="border border-dashed border-[color:var(--rule)] rounded-md p-3 bg-[var(--slot-bg)]"
                >
                  <Link href={`/posts/${post.slug}`} className="block">
                    <h3 className="win-h text-sm text-[var(--sakura)] leading-snug">
                      {i === 0 && (
                        <span className="home-blink text-[var(--deep-pink)] mr-2 text-xs align-middle font-mono">
                          ★NEW
                        </span>
                      )}
                      {post.title}
                    </h3>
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
                        : ""}
                    </span>
                    {post.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="tx-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Win>

          <Win id="garden" title={<>✦ currently</>}>
            <ul className="lb-cur">
              {currently.map((c) => (
                <li key={c.label}>
                  <span className="k">{c.label}</span>
                  <span className="t">{c.title}</span>
                  <span className="by">{c.by}</span>
                  <span className="n">{c.note}</span>
                </li>
              ))}
            </ul>
          </Win>

          <FaveWin emblem="◐" name="anime" accent="var(--bluebell)" items={anime} />

          <FaveWin emblem="▤" name="manga" accent="var(--lavender)" items={manga} />

          <FaveWin emblem="▷" name="movies" accent="var(--deep-pink)" items={movies} />

          <Win title={<>⌱ the greenhouse</>}>
            <p className="win-note">
              two beds. up top, shapes i keep turning over. below,
              the ones i turned over long enough to say flat out — the post is
              the receipt. ⋆｡°✩
            </p>
            <div className="lb-green">
              <div className="bed">
                <h3 className="bed-h">
                  <span aria-hidden>🌱</span> seedlings
                  <span className="bed-n">{seedlings.length}</span>
                </h3>
                <p className="bed-sub">still a shape, not an argument.</p>
                <ul className="lb-seed">
                  {seedlings.map((s) => (
                    <li key={s.title}>
                      <span className="ic">{s.icon}</span>
                      <div>
                        <div className="t">
                          {s.title} <Ripeness stage={s.stage} />
                        </div>
                        <div className="n">{s.note}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bed rooted">
                <h3 className="bed-h">
                  <span aria-hidden>🌳</span> taken root
                  <span className="bed-n">{takenRoot.length}</span>
                </h3>
                <p className="bed-sub">i will defend the sentence.</p>
                <ul className="lb-root">
                  {takenRoot.map((r) => {
                    const post = bySlug.get(r.slug);
                    return (
                      <li key={r.slug}>
                        <p className="claim">{r.claim}</p>
                        {post && (
                          <Link href={`/posts/${r.slug}`} className="src">
                            ↳ {post.title}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            <p className="lb-soil" aria-hidden>
              ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔
            </p>
          </Win>

          <Win
            id="threads"
            title={<>⛓ threads</>}
            maxChildren={
              <>
                <p className="win-note">
                  every chain open at once. read straight down and it is one
                  long argument i did not know i was making. ₊˚⊹
                </p>
                <div className="lb-threads lb-threads-max">
                  {postThreads.map((t) => (
                    <ThreadChain key={t.id} thread={t} open />
                  ))}
                </div>
              </>
            }
          >
            <p className="win-note">
              posts that build on one another, in the order they were written.
              read the beats down the rail and you get the argument without me.
              ₊˚⊹ <span className="win-hint">□ opens all of them at once</span>
            </p>
            <div className="lb-threads">
              {postThreads.map((t, i) => (
                <ThreadChain key={t.id} thread={t} open={i === 0} />
              ))}
            </div>
          </Win>

          <Win title={<>⌘ link roll</>} bodyClassName="win-body win-scroll">
            <p className="win-note">
              places that informed the way i think. where one of them is
              actually holding up something i said here, it says so underneath.
              click around, donate where you can. ✧
            </p>
            <ul className="lb-roll">
              {linkRoll.map((link) => (
                <li key={link.url}>
                  <span className="ar">→</span>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.title}
                  </a>
                  <span className="n">— {link.note}</span>
                  {link.weight && (
                    <span className="wt">
                      <i aria-hidden>⚖</i> carries weight for{" "}
                      <b>{link.weight}</b>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Win>

          <Win title={<>✿ the shrine</>} bodyClassName="win-body win-scroll">
            <p className="win-note">
              people, works, and living things that have earned permanent rent
              in my head.
            </p>
            <ul className="lb-shrine">
              {shrine.map((s) => (
                <li key={s.title}>
                  <div className="ic">{s.icon}</div>
                  <div className="t">{s.title}</div>
                  <div className="l">{s.line}</div>
                </li>
              ))}
            </ul>
          </Win>
        </div>

        {/* left rail — identity + projects box */}
        <div className="lb-col lb-rail-l">
          <Win
            title={<>✎ about.txt</>}
            maxChildren={
              <div className="about-prose">
                <p className="lead">
                  engineer, gardener, one piece truther. i build local-first
                  tools, grow hibiscus, and write essays you can&apos;t quite
                  categorize.
                </p>
                {aboutSections.map((sec) => (
                  <section key={sec.title}>
                    <h2>{sec.title}</h2>
                    {sec.body.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </section>
                ))}
                <p className="win-note mt-4 mb-0">
                  <Link href="/about">→ this on its own page</Link>
                </p>
              </div>
            }
          >
            <p className="text-sm m-0 text-[var(--foreground)]">
              engineer, gardener, one piece truther. i build local-first tools,
              grow hibiscus, and write essays you can&apos;t quite categorize.
            </p>
            <p className="win-note mt-2 mb-0">
              <Link href="/about">→ more about me</Link>{" "}
              <span className="win-hint">or hit □ to read it right here</span>
            </p>
          </Win>

          <Win title={<>◆ projects</>} bodyClassName="win-body win-scroll">
            <ul className="lb-projlist">
              {projects.map((project) => (
                <li key={project.title}>
                  <div className="top">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="name"
                    >
                      {project.title}
                    </a>
                    <span className="links">
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          ↗ live
                        </a>
                      )}
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FaGithub className="inline align-[-1px]" /> code
                      </a>
                    </span>
                  </div>
                  <p className="desc">{project.description}</p>
                  <div className="stack">
                    {project.stack.map((Icon, i) => (
                      <Icon key={i} title={Icon.name} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Win>

          <Win title={<>✦ i endorse</>}>
            <p className="lb-lab mb-2">stamps → places worth your time</p>
            <div className="lb-stampwall">
              {endorse.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={s.label}
                >
                  <img src={s.src} alt={s.label} />
                </a>
              ))}
            </div>
            <p className="win-note mt-2 mb-0">hover to see where they go ♥</p>
          </Win>

          <FaveWin emblem="♡" name="sanrio" accent="var(--sakura)" items={sanrio} />

          <FaveWin emblem="❀" name="plants" accent="var(--mint)" items={plants} />
        </div>

        {/* right rail — old-web furniture */}
        <div className="lb-col lb-rail-r">
          <Win title={<>✉ subscribe</>}>
            <Newsletter />
            <p className="win-note mt-2 mb-0">
              or just write me →{" "}
              <a href="mailto:qwelian@tutanota.com">qwelian@tutanota.com</a>
            </p>
          </Win>

          <FaveWin emblem="◍" name="snacks" accent="var(--peach)" items={snacks} />

          <Win title={<>✎ updates</>}>
            <ul className="lb-log">
              {updates.map((u) => (
                <li key={u.d}>
                  <time>{u.d}</time>
                  <span>{u.t}</span>
                </li>
              ))}
            </ul>
          </Win>

          <Win title={<>✧ stamps</>} bodyClassName="win-body">
            <div className="lb-stampwall">
              {wallStamps.map((src) => (
                <img key={src} src={src} alt="" />
              ))}
            </div>
          </Win>

          <Win title={<>✧ counter</>}>
            <VisitorCounter />
          </Win>

          <Win title={<>♡ guestbook</>}>
            <div className="text-center text-sm">
              <p className="win-h text-base mb-1">send a flower or a rant</p>
              <p className="m-0">
                <a href="mailto:qwelian@tutanota.com?subject=guestbook">
                  qwelian@tutanota.com
                </a>
              </p>
              <p className="win-note mt-1.5 mb-0">
                (don&apos;t be wierd about it. unless i know you.)
              </p>
            </div>
          </Win>
        </div>
      </div>

      <div className="text-center mt-8 font-mono text-xs text-[var(--muted-text)] tracking-widest space-y-1">
        <p className="lb-constr m-0">▓▒░ under eternal construction ░▒▓</p>
        <p className="m-0">thank you for tuning in ♡</p>
      </div>
    </div>
  );
}
