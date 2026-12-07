export type Difficulty = "basic" | "intermediate" | "advanced" | "professional" | "extra";

export interface LessonData {
  id: number;
  texts: string[];
  repeats: number;
  allowMistakes: number;
  randomize: boolean;
  hideKeyboard: boolean;
  message: string;
}

export interface LessonProgress {
  lessonNumber: number;
  difficulty: Exclude<Difficulty, "extra">;
  isFinished: boolean;
  lastTime: string;
}

export interface MistakeRecord {
  correctChar: string;
  wrongChar: string;
  timestamp: string;
}

export interface StatisticEntry {
  timestamp: string;
  accuracy: number;
  charPerMin: number;
  lessonNumber: number;
  difficulty: string;
}

export interface CharConversionResult {
  success: boolean;
  char: string;
}
