"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import { charFromCode } from "@/lib/keyboard";

export interface RainLevel {
  id: string;
  label: string;
  detail: string;
  speed: number;
  spawnMs: number;
  lives: number;
  words: string[];
}

interface Props {
  eyebrow: string;
  title: string;
  description: string;
  storageKey: string;
  levels: RainLevel[];
  tip?: string;
}

type Word = {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
  lane: number;
};

const LANES = [20, 35, 50, 65, 80];
const BEST_PREFIX = "mtw_game_best:";

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function shuffled<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function bestKey(storageKey: string, levelId: string) {
  return `${BEST_PREFIX}${storageKey}:${levelId}`;
}

function loadBest(storageKey: string, levels: RainLevel[]): Record<string, number> {
  const result: Record<string, number> = {};
  if (typeof window === "undefined") return result;
  for (const level of levels) {
    try {
      const raw = localStorage.getItem(bestKey(storageKey, level.id));
      const value = raw === null ? 0 : Number(raw);
      result[level.id] = Number.isFinite(value) ? value : 0;
    } catch {
      result[level.id] = 0;
    }
  }
  return result;
}

export default function WordRainGame({
  eyebrow,
  title,
  description,
  storageKey,
  levels,
  tip = "Auto-start enabled. Type to match words. Backspace to correct. Choose a level anytime.",
}: Props) {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState<number>(levels[0]?.lives ?? 3);
  const [typed, setTyped] = useState("");
  const [words, setWords] = useState<Word[]>([]);
  const [levelIndex, setLevelIndex] = useState(0);
  const [best, setBest] = useState<Record<string, number>>({});
  const [gameOver, setGameOver] = useState(false);

  const idRef = useRef(1);
  const frameRef = useRef<number | null>(null);
  const lastSpawnRef = useRef(0);
  const bagRef = useRef<string[]>([]);
  const wordsRef = useRef<Word[]>([]);
  const typedRef = useRef("");
  const runningRef = useRef(false);
  const livesRef = useRef<number>(levels[0]?.lives ?? 3);
  const scoreRef = useRef(0);
  const levelIndexRef = useRef(0);
  const bestRef = useRef<Record<string, number>>({});

  const activeLevel = levels[levelIndex] ?? levels[0];

  useEffect(() => {
    // localStorage is only readable after mount, so keep server/client markup
    // identical and load saved best scores once mounted.
    const saved = loadBest(storageKey, levels);
    bestRef.current = saved;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBest(saved);
  }, [storageKey, levels]);

  useEffect(() => {
    wordsRef.current = words;
  }, [words]);
  useEffect(() => {
    typedRef.current = typed;
  }, [typed]);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  const reset = useCallback(
    (index: number) => {
      const level = levels[index] ?? levels[0];
      setScore(0);
      scoreRef.current = 0;
      setLives(level?.lives ?? 3);
      livesRef.current = level?.lives ?? 3;
      setTyped("");
      typedRef.current = "";
      setWords([]);
      wordsRef.current = [];
      setGameOver(false);
      setLevelIndex(index);
      levelIndexRef.current = index;
      lastSpawnRef.current = 0;
      bagRef.current = [];
    },
    [levels],
  );

  const endGame = useCallback(() => {
    setRunning(false);
    runningRef.current = false;
    setGameOver(true);
    const level = levels[levelIndexRef.current] ?? levels[0];
    if (!level) return;
    const value = Math.max(bestRef.current[level.id] ?? 0, scoreRef.current);
    bestRef.current = { ...bestRef.current, [level.id]: value };
    setBest(bestRef.current);
    try {
      localStorage.setItem(bestKey(storageKey, level.id), String(value));
    } catch {
      // Storage may be unavailable (private mode); the in-memory score still works.
    }
  }, [levels, storageKey]);

  const start = useCallback(
    (index: number) => {
      reset(index);
      setRunning(true);
      runningRef.current = true;
      // A focused level button would otherwise swallow the first keystrokes.
      (document.activeElement as HTMLElement | null)?.blur();
    },
    [reset],
  );

  // Auto start on mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    start(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Game loop.
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      const config = levels[levelIndexRef.current] ?? levels[0];
      if (!config) return;

      lastSpawnRef.current += dt;
      if (lastSpawnRef.current > config.spawnMs && config.words.length > 0) {
        lastSpawnRef.current = 0;
        if (bagRef.current.length === 0) bagRef.current = shuffled(config.words);
        const text = bagRef.current.pop() ?? config.words[0];
        const occupied = new Set(
          wordsRef.current.filter((word) => word.y < 16).map((word) => word.lane),
        );
        const freeLanes = LANES.map((_, index) => index).filter((lane) => !occupied.has(lane));
        const candidates = freeLanes.length > 0 ? freeLanes : LANES.map((_, index) => index);
        const lane = candidates[Math.floor(Math.random() * candidates.length)];
        const word: Word = {
          id: idRef.current++,
          text,
          x: LANES[lane],
          y: -6,
          speed: rand(config.speed * 0.8, config.speed * 1.2),
          lane,
        };
        wordsRef.current = [...wordsRef.current, word];
        setWords(wordsRef.current);
      }

      let lost = 0;
      const next: Word[] = [];
      for (const word of wordsRef.current) {
        const ny = word.y + word.speed * (dt / 16.67);
        if (ny > 94) {
          lost++;
        } else {
          next.push({ ...word, y: ny });
        }
      }
      if (lost > 0) {
        livesRef.current = Math.max(0, livesRef.current - lost);
        setLives(livesRef.current);
        setTyped("");
        typedRef.current = "";
        if (livesRef.current <= 0) {
          wordsRef.current = [];
          setWords([]);
          endGame();
          return;
        }
      }
      wordsRef.current = next;
      setWords(next);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [running, endGame, levels]);

  // Typing.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!runningRef.current) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      if (event.key === "Backspace") {
        event.preventDefault();
        const next = typedRef.current.slice(0, -1);
        typedRef.current = next;
        setTyped(next);
        return;
      }
      if (
        event.key === "Shift" ||
        event.key === "Control" ||
        event.key === "Alt" ||
        event.key === "CapsLock" ||
        event.key === "Tab" ||
        event.key === "Enter" ||
        event.key === "Escape"
      ) {
        return;
      }

      const char = charFromCode(event.code, event.shiftKey);
      if (char === null) return;
      event.preventDefault();

      const nextTyped = typedRef.current + char;
      typedRef.current = nextTyped;
      setTyped(nextTyped);

      const match = wordsRef.current.find((word) => word.text === nextTyped);
      if (match) {
        wordsRef.current = wordsRef.current.filter((word) => word.id !== match.id);
        setWords([...wordsRef.current]);
        scoreRef.current += 1;
        setScore(scoreRef.current);
        typedRef.current = "";
        setTyped("");
        return;
      }

      const anyPrefix = wordsRef.current.some((word) => word.text.startsWith(nextTyped));
      if (!anyPrefix) {
        const lastPrefix = wordsRef.current.some((word) => word.text.startsWith(char));
        typedRef.current = lastPrefix ? char : "";
        setTyped(typedRef.current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const bestScore = activeLevel ? (best[activeLevel.id] ?? 0) : 0;

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 pt-3">
        <Link href="/" className="technical text-[11px] hover:underline" style={{ color: "var(--link)" }}>
          ← Back to menu
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>{eyebrow}</p>
            <h1 className="display-title mt-1 text-[28px] leading-tight" style={{ color: "var(--ink)" }}>
              {title}
            </h1>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>{description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {levels.map((level, index) => (
                <button
                  key={level.id}
                  onClick={() => start(index)}
                  className="editorial-button px-3 py-2 text-[12px]"
                  aria-pressed={levelIndex === index}
                  title={level.detail}
                  style={{
                    background: levelIndex === index ? "var(--accent-tint)" : "var(--paper-2)",
                    borderColor: levelIndex === index ? "var(--accent)" : "var(--rule)",
                    color: "var(--ink)",
                  }}
                >
                  {level.label}
                </button>
              ))}
            </div>
            {activeLevel && (
              <p className="mt-2 text-[12px]" style={{ color: "var(--soft)" }}>
                {activeLevel.detail}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="editorial-card min-w-[80px] px-3 py-2 text-center">
              <div className="eyebrow" style={{ color: "var(--soft)" }}>Score</div>
              <div className="technical mt-1 text-xl" style={{ color: "var(--ink)" }}>{score}</div>
            </div>
            <div className="editorial-card min-w-[80px] px-3 py-2 text-center">
              <div className="eyebrow" style={{ color: "var(--soft)" }}>Lives</div>
              <div className="technical mt-1 text-xl" style={{ color: lives <= 1 ? "var(--accent)" : "var(--ink)" }}>
                {lives}
              </div>
            </div>
            <div className="editorial-card min-w-[80px] px-3 py-2 text-center">
              <div className="eyebrow" style={{ color: "var(--soft)" }}>Best</div>
              <div className="technical mt-1 text-xl" style={{ color: "var(--ink)" }}>{bestScore}</div>
            </div>
          </div>
        </div>

        <div className="editorial-card relative overflow-hidden" style={{ height: "420px", background: "var(--paper-2)" }}>
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--rule)" }} />
          {words.map((word) => {
            const isPrefix = typed.length > 0 && word.text.startsWith(typed);
            const fontSize = word.text.length > 12 ? 12 : word.text.length > 8 ? 14 : 16;
            return (
              <div
                key={word.id}
                className="absolute rounded-[4px] border px-2 py-1 font-medium"
                style={{
                  left: `${word.x}%`,
                  top: `${word.y}%`,
                  background: isPrefix ? "var(--accent-tint)" : "var(--paper)",
                  borderColor: isPrefix ? "var(--accent)" : "var(--rule-solid)",
                  color: "var(--ink)",
                  transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                  fontSize,
                }}
              >
                {isPrefix ? (
                  <>
                    <span style={{ color: "var(--accent)" }}>{typed}</span>
                    <span>{word.text.slice(typed.length)}</span>
                  </>
                ) : (
                  word.text
                )}
              </div>
            );
          })}

          {!running && (
            <div
              className="absolute inset-0 flex items-center justify-center px-4"
              style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)" }}
            >
              <div className="editorial-card max-w-md p-6 text-center" style={{ background: "var(--paper)" }}>
                <p className="eyebrow" style={{ color: "var(--soft)" }}>{gameOver ? "GAME OVER" : "READY"}</p>
                <h2 className="display-title mt-2 text-3xl" style={{ color: "var(--ink)" }}>
                  {gameOver ? `Score: ${score}` : title}
                </h2>
                <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
                  {gameOver
                    ? `${activeLevel?.label ?? "Round"} finished. Best: ${bestScore}.`
                    : "Type falling words. The game starts automatically."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {levels.map((level, index) => (
                    <button
                      key={level.id}
                      onClick={() => start(index)}
                      className="editorial-button px-4 py-2 text-[13px] font-medium"
                      style={{
                        background: index === levelIndex ? "var(--accent)" : "var(--paper-2)",
                        color: index === levelIndex ? "var(--on-accent)" : "var(--ink)",
                        borderColor: index === levelIndex ? "var(--accent)" : "var(--rule)",
                      }}
                    >
                      {gameOver ? `Retry ${level.label}` : level.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="editorial-card flex min-w-[220px] items-center gap-2 px-3 py-2">
            <span className="eyebrow" style={{ color: "var(--soft)" }}>Typing</span>
            <span className="technical text-base" style={{ color: typed ? "var(--accent)" : "var(--ink)" }}>
              {typed || <span style={{ color: "var(--soft)" }}>Start typing</span>}
            </span>
          </div>
          <p className="text-[12px]" style={{ color: "var(--muted)" }}>{tip}</p>
        </div>
      </div>
    </main>
  );
}
