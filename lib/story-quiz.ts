// THE 40 — story quiz builder (client-safe, pure).
// Guess-then-reveal: "which city taught X?" Deterministic per story slug
// (stable SSR, no backend, no stored state).

export interface QuizCity {
  slug: string;
  name: string;
}

export interface StoryQuiz {
  lesson: string;
  correctSlug: string;
  options: QuizCity[];
}

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Build a quiz for a story, or null when there is nothing to ask
 * (no lessons, or fewer than two cities to choose from).
 */
export function buildQuiz(
  storySlug: string,
  lessons: string[],
  cities: QuizCity[],
  correctSlug: string,
): StoryQuiz | null {
  const cleanLessons = lessons.map((l) => l.trim()).filter(Boolean);
  if (cleanLessons.length === 0 || cities.length < 2) return null;
  const correct = cities.find((c) => c.slug === correctSlug);
  if (!correct) return null;
  const hash = hashSlug(storySlug);
  const lesson = cleanLessons[hash % cleanLessons.length] ?? cleanLessons[0] ?? "";
  if (!lesson) return null;
  const others = cities.filter((c) => c.slug !== correctSlug);
  const start = others.length > 0 ? hash % others.length : 0;
  const distractors: QuizCity[] = [];
  for (let i = 0; i < others.length && distractors.length < 3; i++) {
    const cand = others[(start + i) % others.length];
    if (cand) distractors.push(cand);
  }
  const options = [correct, ...distractors];
  // Deterministic rotation so the answer is not always first.
  const rot = hash % options.length;
  const ordered = options.map((_, i) => options[(i + rot) % options.length] as QuizCity);
  return { lesson, correctSlug, options: ordered };
}
