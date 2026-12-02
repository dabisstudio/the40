// THE 40 — OG System 3 page catalog.
// Copy for the editorial/index share cards (oge-{key}.png). Keys double as
// the metadata helper argument: pageOgImage("stories").

import type { PageData } from "./types";

export const PAGE_CARDS: PageData[] = [
  {
    key: "home",
    kicker: "A 40MINFIT ORIGINAL",
    title: "THE 40 — People in Motion",
    standfirst: "40 Cities. 40 People. 40 Stories. 40 Lessons.",
    receipt: "THE40.CC",
  },
  {
    key: "stories",
    kicker: "THE 40 — ARCHIVE",
    title: "Every story, numbered.",
    standfirst: "Forty-minute encounters with people in motion, one city at a time.",
    receipt: "THE40.CC/STORIES",
  },
  {
    key: "cities",
    kicker: "THE 40 — ATLAS",
    title: "Forty cities. Forty worlds.",
    standfirst: "From Dakar to London — the human atlas, city by city.",
    receipt: "THE40.CC/CITIES",
  },
  {
    key: "people",
    kicker: "THE 40 — PEOPLE",
    title: "People in motion.",
    standfirst: "Makers, keepers, and starters-over from forty cities.",
    receipt: "THE40.CC/PEOPLE",
  },
  {
    key: "journal",
    kicker: "THE 40 — JOURNAL",
    title: "Notes from the road.",
    standfirst: "Method, kit lists, and behind-the-scenes reflections.",
    receipt: "THE40.CC/JOURNAL",
  },
  {
    key: "experiments",
    kicker: "THE 40 — EXPERIMENTS",
    title: "Small films, strange rules.",
    standfirst: "Forty minutes, one constraint, no directing.",
    receipt: "THE40.CC/EXPERIMENTS",
  },
  {
    key: "episodes",
    kicker: "THE 40 — EPISODES",
    title: "Watch the films.",
    standfirst: "Forty minutes each. No cuts for comfort.",
    receipt: "THE40.CC/EPISODES",
  },
  {
    key: "passport",
    kicker: "THE 40 — PASSPORT",
    title: "Stamp your atlas.",
    standfirst: "Claim each city as you go. Forty slots, one book.",
    receipt: "THE40.CC/PASSPORT",
  },
  {
    key: "recap",
    kicker: "THE 40 — RECAP",
    title: "Your season, told back.",
    standfirst: "Stamps, scenes, and answers — your year in forty.",
    receipt: "THE40.CC/RECAP",
  },
  {
    key: "your-40",
    kicker: "THE 40 — YOUR 40",
    title: "What is worth your 40?",
    standfirst: "Answer the signature question. Mint your card.",
    receipt: "THE40.CC/YOUR-40",
  },
  {
    key: "participate",
    kicker: "THE 40 — PARTICIPATE",
    title: "Nominate a life.",
    standfirst: "Know someone the atlas needs? Tell the editors.",
    receipt: "THE40.CC/PARTICIPATE",
  },
  {
    key: "about",
    kicker: "THE 40 — ABOUT",
    title: "A global documentary atlas.",
    standfirst: "Why forty, how it works, and who makes it.",
    receipt: "THE40.CC/ABOUT",
  },
];

export function pageCardFor(key: string): PageData | undefined {
  return PAGE_CARDS.find((p) => p.key === key);
}
