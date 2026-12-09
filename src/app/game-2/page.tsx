"use client";

import WordRainGame, { type RainLevel } from "@/components/WordRainGame";
import { WORD_GAME_POOLS } from "@/lib/myanmarWords";

const LEVELS: RainLevel[] = [
  {
    id: "1",
    label: "Level 1",
    detail: "Short words · pronouns, particles, connectors & postpositions · 5 lives",
    speed: 0.12,
    spawnMs: 2400,
    lives: 5,
    words: WORD_GAME_POOLS.short,
  },
  {
    id: "2",
    label: "Level 2",
    detail: "Action words · verbs from the Myanmar word collection · 4 lives",
    speed: 0.2,
    spawnMs: 1750,
    lives: 4,
    words: WORD_GAME_POOLS.actions,
  },
  {
    id: "3",
    label: "Level 3",
    detail: "Descriptive words · adjectives and adverbs · 4 lives",
    speed: 0.27,
    spawnMs: 1400,
    lives: 4,
    words: WORD_GAME_POOLS.descriptions,
  },
  {
    id: "4",
    label: "Level 4",
    detail: "Noun challenge · longest words and fastest fall · 3 lives",
    speed: 0.35,
    spawnMs: 1100,
    lives: 3,
    words: WORD_GAME_POOLS.nouns,
  },
];

export default function Game2Page() {
  return (
    <WordRainGame
      eyebrow="TYPING GAME II"
      title="Myanmar Word Rain"
      description="A second word game built from the Myanmar word collection. Each level uses a different part of speech, from short connectors to long nouns."
      storageKey="myanmar-word-rain"
      levels={LEVELS}
      tip="Auto-start enabled. Each level has its own word set and best score. Backspace to correct, or pick another level."
    />
  );
}
