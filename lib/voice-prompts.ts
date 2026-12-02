// THE 40 — Voices prompt library (client-safe).
// Curated open-ended prompts that cure blank-page anxiety on the
// nominations form. Stable ids are stored as promptIds on submissions.

export interface VoicePrompt {
  id: string;
  category: string;
  text: string;
}

export const VOICE_PROMPTS: VoicePrompt[] = [
  { id: "p-roots", category: "Roots", text: "Where did you grow up, and what did it teach you?" },
  { id: "p-work", category: "Work", text: "What do you make, fix, grow, or keep alive?" },
  { id: "p-turning", category: "Turning points", text: "When did your life change direction?" },
  { id: "p-city", category: "City", text: "What does your city give you that nowhere else does?" },
  { id: "p-lesson", category: "Lessons", text: "What is the hardest thing you have learned?" },
  { id: "p-ritual", category: "Rituals", text: "What small ritual holds your week together?" },
  { id: "p-future", category: "Future", text: "What are you saving or building toward?" },
  { id: "p-40", category: "The 40", text: "What is worth your 40?" },
];

export function promptById(id: string): VoicePrompt | undefined {
  return VOICE_PROMPTS.find((p) => p.id === id);
}

/** Parse a comma-separated keywords input into a clean array (max 8). */
export function parseKeywords(input: string): string[] {
  return [...new Set(input.split(",").map((k) => k.trim()).filter(Boolean))].slice(0, 8);
}

export const TITLE_MAX = 120;
export const SUMMARY_MAX = 280;
export const KEYWORDS_MAX = 160;
export const KEYWORD_MAX = 40;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
