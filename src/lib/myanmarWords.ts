import wordPracticeData from "@/data/myanmarWords.json";
import wordGameData from "@/data/myanmarWordGame.json";
import type { LessonData } from "./types";

export const WORD_CATEGORIES = [
  "nouns",
  "verbs",
  "adverbs",
  "adjectives",
  "pronouns",
  "conjunctions",
  "particles",
  "postpositions",
] as const;

export type WordCategory = (typeof WORD_CATEGORIES)[number];

export const WORD_CATEGORY_LABELS: Record<WordCategory, { label: string; english: string }> = {
  nouns: { label: "နာမ်", english: "Nouns" },
  verbs: { label: "ကြိယာ", english: "Verbs" },
  adverbs: { label: "ကြိယာဝိသေသန", english: "Adverbs" },
  adjectives: { label: "နာမဝိသေသန", english: "Adjectives" },
  pronouns: { label: "နာမ်စား", english: "Pronouns" },
  conjunctions: { label: "သမ္ဗန္ဓ", english: "Conjunctions" },
  particles: { label: "ပစ္စည်း", english: "Particles" },
  postpositions: { label: "ဝိဘတ်", english: "Postpositions" },
};

export interface WordGamePools {
  short: string[];
  descriptions: string[];
  actions: string[];
  nouns: string[];
}

const practice = wordPracticeData as Record<WordCategory, LessonData[]>;

export function getWordLessons(category: WordCategory): LessonData[] {
  return practice[category] ?? [];
}

export function getWordCategoryName(category: WordCategory): string {
  const meta = WORD_CATEGORY_LABELS[category];
  return `${meta.label} (${meta.english})`;
}

export const WORD_GAME_POOLS = wordGameData as WordGamePools;
