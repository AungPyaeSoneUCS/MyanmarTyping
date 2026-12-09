"use client";

import lessonsData from "@/data/lessons.json";
import WordRainGame, { type RainLevel } from "@/components/WordRainGame";

function pickWords(): string[] {
  const pool: string[] = [];
  const data = lessonsData as Record<string, { texts: string[] }[]>;
  for (const key of ["basic", "intermediate", "advanced"]) {
    for (const lesson of data[key] || []) {
      for (const text of lesson.texts) {
        const parts = text
          .split(/\s+/)
          .map((part) => part.trim())
          .filter((part) => part.length >= 1 && part.length <= 12);
        for (const part of parts) pool.push(part);
      }
    }
  }
  return Array.from(new Set(pool));
}

const WORD_POOL = pickWords();

const LEVELS: RainLevel[] = [
  {
    id: "1",
    label: "Level 1",
    detail: "Slow fall · 5 lives · lesson words and phrases",
    speed: 0.13,
    spawnMs: 2200,
    lives: 5,
    words: WORD_POOL,
  },
  {
    id: "2",
    label: "Level 2",
    detail: "Faster fall · 4 lives · lesson words and phrases",
    speed: 0.22,
    spawnMs: 1600,
    lives: 4,
    words: WORD_POOL,
  },
  {
    id: "3",
    label: "Level 3",
    detail: "Fastest fall · 3 lives · lesson words and phrases",
    speed: 0.32,
    spawnMs: 1100,
    lives: 3,
    words: WORD_POOL,
  },
];

export default function GamePage() {
  return (
    <WordRainGame
      eyebrow="TYPING GAME I"
      title="Word Rain"
      description="Type the falling words from your lessons before they reach the bottom. Three speed levels are available."
      storageKey="word-rain"
      levels={LEVELS}
    />
  );
}
