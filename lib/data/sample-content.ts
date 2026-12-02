// THE 40 sample content — EDITORIAL PLACEHOLDERS ONLY.
// Every person, quote, lesson and story beat below is invented illustrative
// copy for layout purposes. Nothing here describes or quotes a real person.

import type { City, Experiment, JournalPost, Person, Story } from "@/types/content";

export const cities: City[] = [
  {
    slug: "marrakech",
    name: "Marrakech",
    country: "Morocco",
    number: "01",
    image:
      "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=900&q=85",
    tagline: "The red city, where every alley is an invitation.",
    status: "now-showing",
    coordinates: { lat: 31.63, lon: -7.99 },
    timezone: "Africa/Casablanca",
    overview: [
      "Illustrative placeholder: Marrakech rewards the unhurried. This is where THE 40 learned that a city is not a backdrop — it is a co-author.",
    ],
    practicalInfo: [
      "Illustrative placeholder: mornings belong to the medina; afternoons to the shade.",
      "Illustrative placeholder: forty minutes, one courtyard, no itinerary.",
    ],
    sources: [{ label: "Illustrative source", url: "https://example.com/marrakech" }],
  },
  {
    slug: "rabat",
    name: "Rabat",
    country: "Morocco",
    number: "02",
    image:
      "https://images.unsplash.com/photo-1553603227-2358aabe821e?auto=format&fit=crop&w=900&q=85",
    tagline: "A capital of quiet courtyards and Atlantic light.",
    status: "in-production",
    coordinates: { lat: 34.02, lon: -6.84 },
    timezone: "Africa/Casablanca",
    overview: [
      "Illustrative placeholder: Rabat is filming now — courtyards, ocean light, and the patience of a capital that never performs.",
    ],
    practicalInfo: ["Illustrative placeholder: the crew films at golden hour or not at all."],
    sources: [{ label: "Illustrative source", url: "https://example.com/rabat" }],
  },
  {
    slug: "dakar",
    name: "Dakar",
    country: "Senegal",
    number: "03",
    image:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=900&q=85",
    tagline: "Where the continent leans into the ocean.",
    status: "now-showing",
    coordinates: { lat: 14.69, lon: -17.44 },
    timezone: "Africa/Dakar",
    overview: [
      "Illustrative placeholder: Dakar is where the series began — harbour steps at dawn, forty minutes, one question.",
    ],
    practicalInfo: [
      "Illustrative placeholder: start at the harbour before the heat.",
      "Illustrative placeholder: Wolof greetings first; cameras second.",
    ],
    sources: [{ label: "Illustrative source", url: "https://example.com/dakar" }],
  },
  {
    slug: "london",
    name: "London",
    country: "United Kingdom",
    number: "04",
    image:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=85",
    tagline: "Forty villages wearing one city's coat.",
    status: "coming-soon",
    coordinates: { lat: 51.5, lon: -0.12 },
    timezone: "Europe/London",
    premiereAt: "2026-12-19T12:00:00Z",
    overview: [
      "Illustrative placeholder: London premieres soon — forty villages, one coat, countless doorsteps.",
    ],
    practicalInfo: ["Illustrative placeholder: pick one village per visit. Forty visits, forty films."],
    sources: [{ label: "Illustrative source", url: "https://example.com/london" }],
  },
];

export const people: Person[] = [
  {
    slug: "alieu-jagne",
    name: "Alieu Jagne",
    role: "Host & Founder, THE 40",
    citySlug: "dakar",
    portrait:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85",
    intro:
      "Alieu travels from city to city asking one question of everyone he meets: what is a life well spent? (Editorial placeholder portrait and bio.)",
    quote:
      "Illustrative placeholder: “I started walking so I would have to listen.”",
  },
  {
    slug: "yasmine-el-fassi",
    name: "Yasmine El Fassi",
    role: "Illustrative character · Textile dyer",
    citySlug: "marrakech",
    portrait:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
    intro:
      "A fictional artisan invented for layout purposes — a third-generation dyer in the Marrakech medina.",
    quote:
      "Illustrative placeholder: “Colour is just patience you can see.”",
  },
  {
    slug: "idrissa-sow",
    name: "Idrissa Sow",
    role: "Illustrative character · Fisherman",
    citySlug: "dakar",
    portrait:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85",
    intro:
      "A fictional harbour figure invented for layout purposes — he reads the Atlantic the way others read headlines.",
    quote:
      "Illustrative placeholder: “The sea keeps every appointment. We are the ones who are late.”",
  },
  {
    slug: "eleanor-whitfield",
    name: "Eleanor Whitfield",
    role: "Illustrative character · Night-bus driver",
    citySlug: "london",
    portrait:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
    intro:
      "A fictional Londoner invented for layout purposes — she has driven the N19 route for eleven years.",
    quote:
      "Illustrative placeholder: “At 3 a.m. the city finally tells the truth.”",
  },
];

export const stories: Story[] = [
  {
    slug: "from-dakar-to-the-world",
    number: "001",
    title: "From Dakar to the World",
    standfirst:
      "A journey of resilience, purpose and movement — from the harbour steps of Dakar to everywhere the question travels next.",
    socialHook: "Begin before you feel ready",
    hookMinute: "31:10",
    cover:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1500&q=85",
    citySlug: "dakar",
    personSlug: "alieu-jagne",
    episode: {
      id: "ep-001",
      title: "Episode 001 — From Dakar to the World",
      duration: "40 min",
      videoUrl: "",
      chapters: [
        { time: "00:00", title: "Prologue — the harbour at dawn" },
        { time: "06:20", title: "The question that started it all" },
        { time: "17:45", title: "Forty minutes with Idrissa" },
        { time: "31:10", title: "What the road teaches" },
      ],
    },
    chapters: [
      {
        heading: "The harbour at dawn",
        paragraphs: [
          "Illustrative placeholder copy: the pirogues leave before the light does, and for a few minutes the water holds two skies — the one above and the one below. This is where our first story begins, not because it is spectacular but because it is ordinary, repeated, and true to the rhythm of the place.",
          "Illustrative placeholder copy: a harbour is a good place to ask questions. Everybody here is either arriving or leaving, and everybody has an opinion about which is harder.",
        ],
      },
      {
        heading: "Forty minutes, one question",
        paragraphs: [
          "Illustrative placeholder copy: the format of THE 40 is deliberately simple — forty minutes, one person, one city. No script beyond a single closing question. Everything else is listening.",
          "Illustrative placeholder copy: what surprised us, filming this first episode, was how quickly strangers trusted the frame. Perhaps a camera that stays still feels less like an interrogation and more like company.",
        ],
      },
      {
        heading: "Carrying Dakar outward",
        paragraphs: [
          "Illustrative placeholder copy: every story in this series leaves its city. The point was never to catalogue places but to carry something from each one — a sentence, a habit, a way of standing — into the next.",
          "Illustrative placeholder copy: from Dakar we took this: begin before you feel ready. The tide will not wait for your confidence.",
        ],
      },
    ],
    lessons: [
      {
        title: "Begin before you feel ready",
        body: "Illustrative placeholder lesson: the harbour leaves at dawn whether you are prepared or not. Readiness is a story you tell afterwards.",
      },
      {
        title: "Ask one question well",
        body: "Illustrative placeholder lesson: forty shallow questions teach less than one deep question asked with genuine attention.",
      },
      {
        title: "Carry something forward",
        body: "Illustrative placeholder lesson: every city gives you something to take to the next one. Travel is just practiced gratitude.",
      },
    ],
    questions: [
      { text: "What did your city teach you before you were old enough to notice?" },
      { text: "Who listened to you when it mattered most?" },
      { text: "What is worth your 40?", signature: true },
    ],
    publishedAt: "2026-01-15",
    readingMinutes: 8,
    credits: [
      { role: "Direction & camera", name: "THE 40 field unit" },
      { role: "Edit", name: "THE 40 studio" },
    ],
  },
  {
    slug: "the-dyers-patience",
    number: "002",
    title: "The Dyer's Patience",
    standfirst:
      "In the Marrakech medina, colour is slow. A fictional artisan shows us what forty years of indigo can teach forty minutes of film.",
    socialHook: "Colour is patience you can see",
    hookMinute: "22:30",
    cover:
      "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1500&q=85",
    citySlug: "marrakech",
    personSlug: "yasmine-el-fassi",
    episode: {
      id: "ep-002",
      title: "Episode 002 — The Dyer's Patience",
      duration: "40 min",
      videoUrl: "",
      chapters: [
        { time: "00:00", title: "Prologue — indigo morning" },
        { time: "08:15", title: "Three generations of colour" },
        { time: "22:30", title: "The vat never lies" },
        { time: "33:50", title: "Patience you can see" },
      ],
    },
    chapters: [
      {
        heading: "Indigo morning",
        paragraphs: [
          "Illustrative placeholder copy: the dye pits steam before sunrise, and the medina smells of mint and minerals. Our fictional dyer has already been awake for two hours — colour, she says, respects only those who arrive early.",
          "Illustrative placeholder copy: nothing here is hurried. A single length of cloth may visit the vat a dozen times across a week before it is allowed to be called blue.",
        ],
      },
      {
        heading: "Three generations of colour",
        paragraphs: [
          "Illustrative placeholder copy: the recipes are not written down. They live in hands — grandmother to mother to daughter — in the weight of a handful of madder root and the exact second to lift the cloth.",
          "Illustrative placeholder copy: when we asked what would happen if the chain broke, she laughed. “Then someone would have to pay attention for forty years,” she said. “Like we did.”",
        ],
      },
    ],
    lessons: [
      {
        title: "Slow is a technique, not a delay",
        body: "Illustrative placeholder lesson: the vat cannot be rushed. Some processes complete on their own schedule, and attention is the only accelerator.",
      },
      {
        title: "Knowledge lives in hands",
        body: "Illustrative placeholder lesson: not everything worth knowing can be written down. Apprenticeship is a forty-year conversation.",
      },
    ],
    questions: [
      { text: "What craft in your life deserves more patience than you give it?" },
      { text: "What is worth your 40?", signature: true },
    ],
    publishedAt: "2026-02-12",
    readingMinutes: 6,
    credits: [
      { role: "Direction & camera", name: "THE 40 field unit" },
      { role: "Sound", name: "THE 40 studio" },
    ],
  },
];

export const journal: JournalPost[] = [
  {
    slug: "notes-on-listening",
    title: "Notes on Listening",
    standfirst:
      "Illustrative placeholder: what forty minutes of undivided attention does to a conversation — and to the person holding the camera.",
    cover:
      "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1500&q=85",
    publishedAt: "2026-03-02",
    readingMinutes: 4,
    body: [
      "Illustrative placeholder copy: the first thing you notice when you stop interrupting people is how rarely anyone gets to finish a thought. The second thing is how much better the unfinished thoughts are.",
      "Illustrative placeholder copy: our only rule on set is the forty-minute rule — one conversation, no cuts for comfort, no rescue questions. Listening, it turns out, is a physical discipline. Your shoulders learn it before your ears do.",
      "Illustrative placeholder copy: we publish these notes so the series stays honest about its own method. If the films are the answers, the journal is where we keep the questions.",
    ],
  },
  {
    slug: "packing-for-forty-cities",
    title: "Packing for Forty Cities",
    standfirst:
      "Illustrative placeholder: the kit list, the notebooks, and the one question printed on the inside of every case lid.",
    cover:
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1500&q=85",
    publishedAt: "2026-03-20",
    readingMinutes: 3,
    body: [
      "Illustrative placeholder copy: two cameras, one lens we trust, a recorder with fresh batteries, and notebooks — always notebooks. Everything else can be borrowed, improvised, or done without.",
      "Illustrative placeholder copy: printed inside every case lid is the closing question of the series: what is worth your 40? The crew sees it every time we pack and every time we land.",
    ],
  },
];

export const experiments: Experiment[] = [
  {
    slug: "forty-minutes-of-silence",
    number: "E01",
    title: "Forty Minutes of Silence",
    premise:
      "Illustrative placeholder: what happens when the crew films a city square for forty unbroken minutes without directing anyone?",
    body: [
      "Illustrative placeholder copy: no interviews, no instructions — a single locked-off frame on a busy square for the full forty minutes. The city directs itself.",
      "Illustrative placeholder copy: early observation: the first ten minutes feel empty. By minute thirty, viewers report noticing gestures, routines and small kindnesses they would have walked past.",
    ],
    status: "ongoing",
  },
  {
    slug: "one-question-wall",
    number: "E02",
    title: "The One-Question Wall",
    premise:
      "Illustrative placeholder: a chalkboard in each city carrying a single question, refilled every morning for a week.",
    body: [
      "Illustrative placeholder copy: each morning we write one question on a public board — small ones, like “what did you eat for breakfast?” and large ones, like “what are you saving for?” Passers-by answer in chalk.",
      "Illustrative placeholder copy: photographed every evening, the boards become a week-long portrait of a neighbourhood's inner life.",
    ],
    status: "complete",
  },
];

// ---- Lookups ----

export function getStory(slug: string): Story | undefined {
  return stories.find((s) => s.slug === slug);
}

export function getPerson(slug: string): Person | undefined {
  return people.find((p) => p.slug === slug);
}

export function getCity(slug: string): City | undefined {
  return cities.find((c) => c.slug === slug);
}

export function getNextStory(slug: string): Story {
  const i = stories.findIndex((s) => s.slug === slug);
  return stories[(i + 1) % stories.length];
}

export function getJournalPost(slug: string): JournalPost | undefined {
  return journal.find((j) => j.slug === slug);
}

export function getExperiment(slug: string): Experiment | undefined {
  return experiments.find((e) => e.slug === slug);
}
