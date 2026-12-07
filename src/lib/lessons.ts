import lessonsData from "@/data/lessons.json";
import type { Difficulty, LessonData } from "./types";

const data = lessonsData as Record<string, LessonData[]>;

export function getDifficulties(): Exclude<Difficulty, "extra">[] {
  return ["basic", "intermediate", "advanced", "professional"];
}

export function getLessonFiles(difficulty: Difficulty): LessonData[] {
  return data[difficulty] ?? [];
}

export function getLessonData(
  lessonNumber: number,
  difficulty: Difficulty,
): LessonData | null {
  const list = getLessonFiles(difficulty);
  return list.find((l) => l.id === lessonNumber) ?? list[lessonNumber - 1] ?? null;
}

export function getNextLesson(
  currentLessonNumber: number,
  difficulty: Exclude<Difficulty, "extra">,
): { lessonNumber: number; difficulty: Exclude<Difficulty, "extra"> } | null {
  const list = getLessonFiles(difficulty);
  // lessonNumber is 1-based index in original; we mirror that by position
  if (list.length <= currentLessonNumber) {
    if (difficulty === "basic") {
      const nextList = getLessonFiles("intermediate");
      if (nextList.length > 0) return { lessonNumber: 1, difficulty: "intermediate" };
      return null;
    }
    if (difficulty === "intermediate") {
      const nextList = getLessonFiles("advanced");
      if (nextList.length > 0) return { lessonNumber: 1, difficulty: "advanced" };
      return null;
    }
    if (difficulty === "advanced") {
      const nextList = getLessonFiles("professional");
      if (nextList.length > 0) return { lessonNumber: 1, difficulty: "professional" };
      return null;
    }
    return null;
  }
  return { lessonNumber: currentLessonNumber + 1, difficulty };
}

export function getFirstLesson(
  difficulty: Exclude<Difficulty, "extra">,
): LessonData | null {
  const list = getLessonFiles(difficulty);
  return list[0] ?? null;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
