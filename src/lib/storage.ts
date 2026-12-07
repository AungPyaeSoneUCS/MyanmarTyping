import type { LessonProgress, StatisticEntry } from "./types";

const PROGRESS_KEY = "mtw_progress";
const STATS_KEY = "mtw_stats";
const SETTINGS_KEY = "mtw_settings";

export interface AppSettings {
  preventTypingPassError: boolean;
  popupHelperDisabled: boolean;
  highlightCurrentCharDisabled: boolean;
}

const defaultSettings: AppSettings = {
  preventTypingPassError: false,
  popupHelperDisabled: false,
  highlightCurrentCharDisabled: false,
};

const VALID_DIFFICULTIES = new Set(["basic", "intermediate", "advanced", "professional"]);

export function loadProgress(): LessonProgress {
  if (typeof window === "undefined") {
    return { lessonNumber: 1, difficulty: "basic", isFinished: false, lastTime: new Date().toISOString() };
  }
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) throw new Error("no");
    const parsed = JSON.parse(raw) as LessonProgress;
    if (!VALID_DIFFICULTIES.has(parsed.difficulty) || typeof parsed.lessonNumber !== "number") {
      throw new Error("invalid");
    }
    return parsed;
  } catch {
    return { lessonNumber: 1, difficulty: "basic", isFinished: false, lastTime: new Date().toISOString() };
  }
}

export function saveProgress(p: LessonProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
}

export function resetProgress(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PROGRESS_KEY);
}

export function loadStats(): StatisticEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StatisticEntry[];
  } catch {
    return [];
  }
}

export function saveStat(entry: StatisticEntry): void {
  if (typeof window === "undefined") return;
  const stats = loadStats();
  stats.push(entry);
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function resetStats(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STATS_KEY);
}

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(s: AppSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}
