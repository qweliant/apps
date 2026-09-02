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

/**
 * A thread is a set of posts that build on one another — not a tag, a chain.
 * `beat` is the one thing that step establishes so the next one can stand on
 * it; read the beats top to bottom and you get the argument without the posts.
 */
export type Thread = {
  id: string;
  name: string;
  blurb: string;
  accent: string;
  emblem: string;
  /** slug -> what that step lands, in thread order */
  beats: Record<string, string>;
  /** honest state of the chain: is there another one coming? */
  open?: string;
};

export const threads: Thread[] = [
  {
    id: "map-ate-the-nation",
    name: "the map ate the nation",
    blurb:
      "three posts, nine months apart, that turned out to be one argument. the last one cites the other two by name — i did not plan that.",
    accent: "var(--bluebell)",
    emblem: "◐",
    beats: {
      Dont_Let_the_Medium_Dictate_a_Purpose_for_the_Message:
        "asks three questions about what a medium does to a mind, and refuses to call a simulation of cognition the thing itself",
      Emperor_Hostage_Despot:
        "takes those questions to the state and finds power has no throne to sit on — it bubbles up, and we keep volunteering for a despot anyway",
      Where_to_go_from_here:
        "answers all three: perception is virtual, technology is what you get when lived experience is mapped onto a medium, and the myth is load-bearing",
    },
  },
  {
    id: "self-vs-mass",
    name: "the self against the mass",
    blurb:
      "jung's crisis of the west, in two parts. the individual as the one exception to the statistical rule.",
    accent: "var(--lavender)",
    emblem: "✵",
    beats: {
      The_Undiscovered_Self_pt_1:
        "names the mass man — what is left of a person once the state and the church have each taken their cut",
      The_Undiscovered_Self_pt_2:
        "finds the way back out: the shadow is the door, and knowing you can do evil is the price of admission",
    },
    open: "pt. 3 is stalled on Ortega y Gasset's History as a System. it is on the desk.",
  },
  {
    id: "who-gets-to-be-a-person",
    name: "who gets to be a person",
    blurb:
      "four years of arguing with books about race, inheritance, and what institutions actually do. the mood moves from note-taking to open contempt.",
    accent: "var(--deep-pink)",
    emblem: "❋",
    beats: {
      Black_Rednecks_and_White_Liberals:
        "sowell's version: culture travels, and the middleman minority catches the blame for succeeding",
      Notes_on_Being_Black_and_100_Amazing_Facts_About_the_Negro:
        "the counterweight — J.A. Rogers, and the question of why the reminder keeps having to be made",
      A_Rant_on_The_Genetic_Lottery_by_Kathryn_Paige_Harden:
        "what happens when someone answers material conditions with a genome scan",
      A_Brief_and_Impassioned_Review_of_Hamilton_the_Musical_and_my_LoveMostly_Hate_Relationship_with_America:
        "turns the same knife on my own side: blackwashing history is wishful thinking and i love doing it",
    },
  },
  {
    id: "freedom-and-its-cost",
    name: "freedom, and what it costs",
    blurb:
      "three months in 2022 where every single thing i read was about someone burning something down for a good reason.",
    accent: "var(--peach)",
    emblem: "☄︎",
    beats: {
      a_gift:
        "eren jaeger: freedom pursued past the point where anyone is left to enjoy it",
      What_Shines:
        "mishima's acolyte burns the pavilion. asks flatly whether an act of destruction can be virtuous",
      Rules_for_Radicals:
        "drops the literature and looks at mill towns. power does not give itself up, and the south is still paying",
    },
  },
  {
    id: "tools-that-know-you",
    name: "tools that know you",
    blurb:
      "the build log. every one of these started as a thing i needed and could not buy.",
    accent: "var(--mint)",
    emblem: "⚒",
    beats: {
      "Building_an_Open-Source_Safety_Net_for_Home_Hemodialysis":
        "an alarm that only beeps in the room is not a safety net. ankaa pages a human",
      FINE_SHYT_Intelligent_Curation_Tagging_for_Creative_Workflows:
        "14,000 RAWs, no taste-shaped filter. so the filter gets trained on my own stars",
      I_Over_Engineered_a_Journal_to_Understand_My_Needs:
        "i cannot say a need out loud, so the journal traces friction back to the value underneath it",
    },
  },
];

export const threadById = new Map(threads.map((t) => [t.id, t]));
