"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import { charFromCode } from "@/lib/keyboard";
import lessonsData from "@/data/lessons.json";

type Word = { id: number; text: string; x: number; y: number; speed: number };

function pickWords(): string[] {
  const pool: string[] = [];
  const data = lessonsData as Record<string, { texts: string[] }[]>;
  for (const key of ["basic", "intermediate", "advanced"]) {
    for (const lesson of data[key] || []) {
      for (const t of lesson.texts) {
        const parts = t.split(/\s+/).map((s) => s.trim()).filter((s) => s.length >= 1 && s.length <= 12);
        for (const p of parts) pool.push(p);
      }
    }
  }
  return Array.from(new Set(pool));
}

const WORD_POOL = pickWords();
const LEVELS = {
  1: { label: "Level 1", speed: 0.13, spawnMs: 2200, lives: 5 },
  2: { label: "Level 2", speed: 0.22, spawnMs: 1600, lives: 4 },
  3: { label: "Level 3", speed: 0.32, spawnMs: 1100, lives: 3 },
} as const;
type LevelId = 1 | 2 | 3;

function rand(min: number, max: number) { return Math.random() * (max - min) + min; }

export default function GamePage() {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState<number>(LEVELS[1].lives);
  const [typed, setTyped] = useState("");
  const [words, setWords] = useState<Word[]>([]);
  const [level, setLevel] = useState<LevelId>(1);
  const [best, setBest] = useState<Record<LevelId, number>>({ 1: 0, 2: 0, 3: 0 });
  const [gameOver, setGameOver] = useState(false);
  const idRef = useRef(1);
  const frameRef = useRef<number | null>(null);
  const lastSpawnRef = useRef(0);
  const wordsRef = useRef<Word[]>([]);
  const typedRef = useRef("");
  const runningRef = useRef(false);
  const livesRef = useRef<number>(LEVELS[1].lives);
  const scoreRef = useRef(0);
  const levelRef = useRef<LevelId>(1);

  useEffect(() => { wordsRef.current = words; }, [words]);
  useEffect(() => { typedRef.current = typed; }, [typed]);
  useEffect(() => { runningRef.current = running; }, [running]);
  useEffect(() => { levelRef.current = level; }, [level]);

  const reset = useCallback((lvl: LevelId) => {
    setScore(0); scoreRef.current = 0;
    setLives(LEVELS[lvl].lives); livesRef.current = LEVELS[lvl].lives;
    setTyped(""); typedRef.current = "";
    setWords([]); wordsRef.current = [];
    setGameOver(false);
    setLevel(lvl); levelRef.current = lvl;
    lastSpawnRef.current = 0;
  }, []);

  const endGame = useCallback(() => {
    setRunning(false); runningRef.current = false;
    setGameOver(true);
    const lvl = levelRef.current;
    setBest((b) => ({ ...b, [lvl]: Math.max(b[lvl], scoreRef.current) }));
  }, []);

  const start = useCallback((lvl: LevelId = 1) => {
    reset(lvl);
    setRunning(true);
    runningRef.current = true;
  }, [reset]);

  // auto start
  useEffect(() => {
    start(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // game loop
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      const cfg = LEVELS[levelRef.current];
      lastSpawnRef.current += dt;
      if (lastSpawnRef.current > cfg.spawnMs) {
        lastSpawnRef.current = 0;
        const text = WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)] || "?";
        const w: Word = { id: idRef.current++, text, x: rand(5, 75), y: -5, speed: rand(cfg.speed * 0.8, cfg.speed * 1.2) };
        wordsRef.current = [...wordsRef.current, w];
        setWords(wordsRef.current);
      }
      let lost = 0;
      const next: Word[] = [];
      for (const w of wordsRef.current) {
        const ny = w.y + w.speed * (dt / 16.67);
        if (ny > 92) { lost++; } else { next.push({ ...w, y: ny }); }
      }
      if (lost > 0) {
        livesRef.current = Math.max(0, livesRef.current - lost);
        setLives(livesRef.current);
        setTyped(""); typedRef.current = "";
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
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [running, endGame]);

  // typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!runningRef.current) return;
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "BUTTON" || target.tagName === "A" || target.tagName === "SELECT")) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        const nt = typedRef.current.slice(0, -1);
        typedRef.current = nt; setTyped(nt);
        return;
      }
      if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "CapsLock" || e.key === "Tab") return;
      const ch = charFromCode(e.code, e.shiftKey);
      if (ch === null) return;
      e.preventDefault();
      const nt = typedRef.current + ch;
      typedRef.current = nt;
      setTyped(nt);
      const match = wordsRef.current.find((w) => w.text === nt);
      if (match) {
        wordsRef.current = wordsRef.current.filter((w) => w.id !== match.id);
        setWords([...wordsRef.current]);
        scoreRef.current += 1;
        setScore(scoreRef.current);
        typedRef.current = "";
        setTyped("");
      } else {
        const anyPrefix = wordsRef.current.some((w) => w.text.startsWith(nt));
        if (!anyPrefix) {
          const last = ch;
          const lastPrefix = wordsRef.current.some((w) => w.text.startsWith(last));
          typedRef.current = lastPrefix ? last : "";
          setTyped(typedRef.current);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const matchedPrefix = typed.length > 0;

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 pt-3">
        <Link href="/" className="technical text-[11px] hover:underline" style={{ color: "var(--link)" }}>
          ? Back to menu
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>TYPING GAME</p>
            <h1 className="display-title mt-1 text-[28px] leading-tight" style={{ color: "var(--ink)" }}>Word Rain</h1>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>Type the falling Myanmar words before they reach the bottom. 3 levels available.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {([1, 2, 3] as LevelId[]).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => start(lvl)}
                  className="editorial-button px-3 py-2 text-[12px]"
                  style={{
                    background: level === lvl ? "var(--accent-tint)" : "var(--paper-2)",
                    borderColor: level === lvl ? "var(--accent)" : "var(--rule)",
                    color: "var(--ink)",
                  }}
                >
                  {LEVELS[lvl].label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="editorial-card px-3 py-2 text-center min-w-[80px]">
              <div className="eyebrow" style={{ color: "var(--soft)" }}>Score</div>
              <div className="technical mt-1 text-xl" style={{ color: "var(--ink)" }}>{score}</div>
            </div>
            <div className="editorial-card px-3 py-2 text-center min-w-[80px]">
              <div className="eyebrow" style={{ color: "var(--soft)" }}>Lives</div>
              <div className="technical mt-1 text-xl" style={{ color: lives <= 1 ? "var(--accent)" : "var(--ink)" }}>{lives}</div>
            </div>
            <div className="editorial-card px-3 py-2 text-center min-w-[80px]">
              <div className="eyebrow" style={{ color: "var(--soft)" }}>Best</div>
              <div className="technical mt-1 text-xl" style={{ color: "var(--ink)" }}>{best[level]}</div>
            </div>
          </div>
        </div>

        <div className="editorial-card relative overflow-hidden" style={{ height: "420px", background: "var(--paper-2)" }}>
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--rule)" }} />
          {words.map((w) => {
            const isPrefix = typed.length > 0 && w.text.startsWith(typed);
            return (
              <div
                key={w.id}
                className="absolute rounded-[4px] border px-2 py-1 text-[16px] font-medium"
                style={{
                  left: `${w.x}%`,
                  top: `${w.y}%`,
                  background: isPrefix ? "var(--accent-tint)" : "var(--paper)",
                  borderColor: isPrefix ? "var(--accent)" : "var(--rule-solid)",
                  color: "var(--ink)",
                  transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                }}
              >
                {isPrefix ? (
                  <>
                    <span style={{ color: "var(--accent)" }}>{typed}</span>
                    <span>{w.text.slice(typed.length)}</span>
                  </>
                ) : w.text}
              </div>
            );
          })}

          {!running && (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)" }}>
              <div className="editorial-card max-w-md p-6 text-center" style={{ background: "var(--paper)" }}>
                <p className="eyebrow" style={{ color: "var(--soft)" }}>{gameOver ? "GAME OVER" : "READY"}</p>
                <h2 className="display-title mt-2 text-3xl" style={{ color: "var(--ink)" }}>
                  {gameOver ? `Score: ${score}` : "Word Rain"}
                </h2>
                <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
                  {gameOver
                    ? `${LEVELS[level].label} finished. Best: ${Math.max(best[level], score)}.`
                    : "Type falling words. The game starts automatically."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {([1, 2, 3] as LevelId[]).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => start(lvl)}
                      className="editorial-button px-4 py-2 text-[13px] font-medium"
                      style={{ background: lvl === level ? "var(--accent)" : "var(--paper-2)", color: lvl === level ? "#fff" : "var(--ink)", borderColor: lvl === level ? "var(--accent)" : "var(--rule)" }}
                    >
                      {gameOver ? `Retry ${LEVELS[lvl].label}` : LEVELS[lvl].label}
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
            <span className="technical text-base" style={{ color: matchedPrefix ? "var(--accent)" : "var(--ink)" }}>
              {typed || <span style={{ color: "var(--soft)" }}>?</span>}
            </span>
          </div>
          <p className="text-[12px]" style={{ color: "var(--muted)" }}>
            Auto-start enabled. Type to match words. Backspace to correct. Choose a level anytime.
          </p>
        </div>
      </div>
    </main>
  );
}
