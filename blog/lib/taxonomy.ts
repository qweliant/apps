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
    name: "the map ate the nation",
    blurb:
      "started with me and Zo arguing about whether the AI gon' revolt on us. ended up somewhere else entirely. three posts, nine months apart, and i did not clock they were one argument until the third one started citing the other two by name.",
    accent: "var(--bluebell)",
    emblem: "◐",
    beats: {
      Dont_Let_the_Medium_Dictate_a_Purpose_for_the_Message:
        "me and my boy arguing about engineering class hierarchies into AI, which sent me running to McLuhan and Baudrillard. leaves three questions on the table and one rule i am not moving on: a simulation of cognition is not cognition. that is a turtle. you calling it a duck.",
      Emperor_Hostage_Despot:
        "so i take those same questions to the state instead of the machine. if a medium shapes a mind, what happens when the medium is a whole nation? turns out there is no throne to sit on — power bubbles up from below, Foucault said it twice — and we still keep volunteering for a daddy.",
      Where_to_go_from_here:
        "the one where i finally answer. perception is virtual, and i do mean virtual, not fake. technology is what is left over when you map lived experience onto a medium. and the myth of the state is load-bearing, which is exactly why the despot keeps working on us.",
    },
  },
  {
    id: "self-vs-mass",
    name: "the self against the mass",
    blurb:
      "jung's crisis of the west, in two parts. the state takes a cut of you, the church takes a cut of you, and you have to go find whatever is left.",
    accent: "var(--lavender)",
    emblem: "✵",
    beats: {
      The_Undiscovered_Self_pt_1:
        "names the problem and gives it a name i cannot shake: mass man. what is left of a person after both institutions take their piece. jung is not being subtle about who did this.",
      The_Undiscovered_Self_pt_2:
        "the way back out, and what it costs. the shadow is the door, and the price of admission is admitting you are capable of evil. nobody wants that ticket. that is the whole problem.",
    },
    open:
      "pt. 3 is stuck. jung got me to the shadow but not to what a whole people does with one — History as a System is sitting on my desk waiting on me.",
  },
  {
    id: "who-gets-to-be-a-person",
    name: "who gets to be a person",
    blurb:
      "four years of me arguing with books about race, inheritance, and what institutions actually do. watch the tone slide from polite note-taking to me telling a behavioral geneticist to beat it.",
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
    name: "freedom, and what it costs",
    blurb:
      "three months in 2022 where every single thing i picked up was about somebody burning something down and having a reason for it.",
    accent: "var(--peach)",
    emblem: "☄︎",
    beats: {
      a_gift:
        "eren chasing freedom past the point where anybody is left to be free in. what i regret is not empathizing with the kid sooner. still think he a sigma idiot though.",
      What_Shines:
        "mishima's acolyte torches the pavilion, and the question stops being literary. can an act of destruction be virtuous? beauty arrives late for that boy, and it arrives late for me too.",
      Rules_for_Radicals:
        "drops the literature entirely and looks at mill towns. power does not give itself up. the south is still paying for that and my grandmother's lungs are the receipt.",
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
