/**
 * Taxonomy for the archive.
 *
 * Every post carries `kind`, `tags`, `blurb`, and optionally a `thread` +
 * `threadOrder` in its frontmatter (added alongside the legacy 2b keys). This
 * module is the only place that knows what those strings *mean* — the labels,
 * the accents, and the argument each thread is actually making.
 */

export type Kind = "essay" | "rant" | "review" | "build" | "note";

export const kinds: Record<Kind, { label: string; emblem: string; accent: string }> = {
  essay: { label: "essay", emblem: "✦", accent: "var(--bluebell)" },
  rant: { label: "rant", emblem: "!!", accent: "var(--deep-pink)" },
  review: { label: "review", emblem: "▷", accent: "var(--lavender)" },
  build: { label: "build", emblem: "⚒", accent: "var(--mint)" },
  note: { label: "notes", emblem: "▤", accent: "var(--peach)" },
};

export const kindOrder: Kind[] = ["essay", "rant", "review", "build", "note"];

export function kindOf(kind?: string) {
  return kinds[(kind as Kind) ?? "essay"] ?? kinds.essay;
}

/* ─────────────────────────────────────────────────────────────────────
   TAGS
   A closed vocabulary, not free text. Four families, because a tag
   answers one of four different questions and mixing them makes the
   whole set useless: what is it wrestling with, what is it made of,
   what was i reading, what did i build it out of.
   Posts carry several — a piece usually belongs to more than one family.
   ───────────────────────────────────────────────────────────────────── */

export type TagFamily = {
  id: string;
  label: string;
  hint: string;
  accent: string;
  tags: string[];
};

export const tagFamilies: TagFamily[] = [
  {
    id: "argument",
    label: "the argument",
    hint: "what it is wrestling with",
    accent: "var(--bluebell)",
    tags: ["power", "freedom", "identity", "cognition", "morality", "myth", "beauty"],
  },
  {
    id: "subject",
    label: "the subject",
    hint: "what it is actually about",
    accent: "var(--deep-pink)",
    tags: ["race", "america", "history", "empire", "class", "media", "ai", "psyche", "health", "work"],
  },
  {
    id: "shelf",
    label: "off the shelf",
    hint: "what i was reading or watching",
    accent: "var(--lavender)",
    tags: ["books", "philosophy", "manga", "film", "criticism", "archives"],
  },
  {
    id: "bench",
    label: "off the bench",
    hint: "what it is built out of",
    accent: "var(--mint)",
    tags: ["elixir", "rust", "python", "ml", "local-first", "hardware", "web", "api", "tutorial"],
  },
];

const familyByTag = new Map<string, TagFamily>(
  tagFamilies.flatMap((f) => f.tags.map((t) => [t, f] as const))
);

/** The family a tag belongs to — falls back to "the subject" for strays. */
export function familyOf(tag: string) {
  return familyByTag.get(tag) ?? tagFamilies[1];
}

export const allTags = tagFamilies.flatMap((f) => f.tags);

/* ─────────────────────────────────────────────────────────────────────
   THREADS
   Not a tag — a chain. `beat` is what that post lands so the next one
   has something to stand on. Read the beats top to bottom and you get
   the argument without reading the posts.
   ───────────────────────────────────────────────────────────────────── */

export type Thread = {
  id: string;
  name: string;
  blurb: string;
  accent: string;
  emblem: string;
  beats: Record<string, string>;
  /** honest state of the chain: is there another one coming? */
  open?: string;
};

export const threads: Thread[] = [
  {
    id: "map-ate-the-nation",
    name: "ya appetite bigger than ya stomach",
    blurb:
      "started with me and Zo arguing about whether the AI might revolt on us. ended up somewhere else entirely. i did not clock they were one argument until the third one started citing the other two by name.",
    accent: "var(--bluebell)",
    emblem: "◐",
    beats: {
      Dont_Let_the_Medium_Dictate_a_Purpose_for_the_Message:
        "arguing about engineering class hierarchies into AI, which sent me to McLuhan and Baudrillard. leaves three questions on the table and one rule i am not moving on: a simulation of cognition is not cognition. that is a turtle. you calling it a duck.",
      Emperor_Hostage_Despot:
        "so i take those same questions to the state instead of the machine. if a medium shapes a mind, what happens when the medium is a whole nation? turns out there is no throne to sit on and power bubbles up from below. Our modern despots are reality TV stars and internet influencers. the state is a simulation of the mass media, and the people are a simulation of the that image.",
      Where_to_go_from_here:
        "the one where i finally answer. perception is virtual, and i do mean virtual, not fake. technology is what is left over when you map lived experience onto a medium. and the myth of the state is load-bearing, which is exactly why the despot keeps working on us.",
    },
  },
  {
    id: "self-vs-mass",
    name: "they not like us but we not us and they not them so who am i and how did you get here ",
    blurb:
      "jung's crisis of the west, in two parts. the state takes a cut of you, the church takes a cut of you, and you have to go find whatever is left.",
    accent: "var(--lavender)",
    emblem: "✵",
    beats: {
      The_Undiscovered_Self_pt_1:
        "names the problem as the mass man. what is left of a person after institutions circumscribe their piece in the individual. the shadow is the part of you that is not for sale, and it is the part of you that is most dangerous to the state.",
      The_Undiscovered_Self_pt_2:
        "the way back out, and what it costs. the shadow can open a place to a kind of personal understanding. the price of admission is accepting you are capable of being in the wrong. groups don't want to fully buy into that. that is the whole problem.",
    },
  },
  {
    id: "who-gets-to-be-a-person",
    name: "who gets to be a person",
    blurb:
      "four years of me arguing with no one about genetics, freedom, choice, and what institutions actually do.",
    accent: "var(--deep-pink)",
    emblem: "❋",
    beats: {
      Black_Rednecks_and_White_Liberals:
        "sowell's version, taken seriously for once: culture travels, and the middleman minority catches the blame for doing well. i am writing it down here, not co-signing it yet.",
      Notes_on_Being_Black_and_100_Amazing_Facts_About_the_Negro:
        "the counterweight. J.A. Rogers, and the question actually sitting underneath the book — why does somebody have to keep reminding people we been here? that need is the thing worth studying.",
      A_Rant_on_The_Genetic_Lottery_by_Kathryn_Paige_Harden:
        "and this is where polite ends. you say material conditions, Harden says bet, let me swab you first. make it make sense.",
      A_Brief_and_Impassioned_Review_of_Hamilton_the_Musical_and_my_LoveMostly_Hate_Relationship_with_America:
        "then i turn the same knife on my own side. i love blackwashing history and Hamilton made me admit most of it is wishful thinking. burr is a dummy, hamilton is a goof, and i still got patriotic for one whole bar.",
    },
  },
  {
    id: "freedom-and-its-cost",
    name: "freedom and what it costs",
    blurb:
      "three months in 2022 where every single thing i picked up was about somebody burning something down. i won't do it but you should.",
    accent: "var(--peach)",
    emblem: "☄︎",
    beats: {
      a_gift:
        "eren chasing freedom past the point where most people die. what i regret is not empathizing with him sooner. still think he a sigma idiot though.",
      What_Shines:
        "mishima's acolyte torches the golden pavilion. the question stops being literary. can an act of destruction be virtuous? beauty arrives late for that boy. totally get the vibe that the author could commit seppuku, though.",
      Rules_for_Radicals:
        "drops the literature entirely and looks at mill towns. power does not give itself up. the south is still paying for that.",
    },
  },
  {
    id: "tools-that-know-you",
    name: "tools that know you",
    blurb:
      "the build log. every one of these started as a thing i needed and could not buy, which is the only reason i finish anything.",
    accent: "var(--mint)",
    emblem: "⚒",
    beats: {
      "Building_an_Open-Source_Safety_Net_for_Home_Hemodialysis":
        "the machine beeps in the room and nowhere else. if a line comes loose at 3am while the care partner is asleep down the hall, that beep is decoration. ankaa pages a human instead.",
      FINE_SHYT_Intelligent_Curation_Tagging_for_Creative_Workflows:
        "14,000 RAWs and no filter shaped like my own eye. so the filter gets trained on my own stars — CLIP embedding, ridge probe, and the score drifts toward what i actually like.",
      I_Over_Engineered_a_Journal_to_Understand_My_Needs:
        "i cannot say a need out loud, so i built the thing that traces the friction back to the value sitting underneath it. that is how i found out playfulness was connection the whole time. took me until may.",
    },
  },
];

export const threadById = new Map(threads.map((t) => [t.id, t]));
