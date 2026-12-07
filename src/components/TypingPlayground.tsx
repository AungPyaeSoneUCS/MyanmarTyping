"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FollowUpText from "./FollowUpText";
import Keyboard from "./Keyboard";
import { charFromCode } from "@/lib/keyboard";
import { getLessonData, getLessonFiles, getNextLesson, shuffle } from "@/lib/lessons";
import { loadProgress, loadSettings, saveProgress, saveStat } from "@/lib/storage";
import type { Difficulty, LessonData } from "@/lib/types";

type Mode = "lesson" | "extra";

interface Props {
  mode: Mode;
}

function nowIso() {
  return new Date().toISOString();
}

const defaultSettings = {
  preventTypingPassError: false,
  popupHelperDisabled: false,
  highlightCurrentCharDisabled: false,
};

export default function TypingPlayground({ mode }: Props) {
  const [settings, setSettings] = useState(defaultSettings);
  useEffect(() => {
    setSettings(loadSettings());
  }, []);
  const [difficulty, setDifficulty] = useState<Exclude<Difficulty, "extra"> | "extra">(
    mode === "extra" ? "extra" : "basic",
  );
  const [lessonNumber, setLessonNumber] = useState<number>(1);
  const [lessonData, setLessonData] = useState<LessonData | null>(null);
  const [exercises, setExercises] = useState<string[]>([]);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [repeatsLeft, setRepeatsLeft] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"ok" | "error" | "idle">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [messageVisible, setMessageVisible] = useState(false);

  // stats
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [cpm, setCpm] = useState(0);
  const correctCountRef = useRef(0);
  const wrongCountRef = useRef(0);
  const cpmRef = useRef(0);
  const timesRef = useRef<number[]>([]);
  const lastTimeRef = useRef<number>(0);

  // keyboard feedback
  const [lastPressedCode, setLastPressedCode] = useState<string | null>(null);
  const [lastPressedCorrect, setLastPressedCorrect] = useState<boolean | null>(null);

  // lesson queue
  const lessonIdsRef = useRef<number[]>([]);
  const lessonPosRef = useRef(0); // index into lessonIdsRef
  const exercisesRef = useRef<string[]>([]);
  const exerciseIdxRef = useRef(0);
  const repeatsRef = useRef(0);
  const lessonDataRef = useRef<LessonData | null>(null);
  const difficultyRef = useRef<Exclude<Difficulty, "extra"> | "extra">(mode === "extra" ? "extra" : "basic");
  const lessonNumberRef = useRef<number>(1);
  const currentTextRef = useRef("");
  const typedRef = useRef("");
  const finishedAllRef = useRef(false);
  const pendingNextRef = useRef<(() => void) | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const accuracy = useMemo(() => {
    const total = correctCount + wrongCount;
    if (total === 0) return 100;
    return (correctCount / total) * 100;
  }, [correctCount, wrongCount]);

  const accuracyColor = useMemo(() => {
    if (accuracy === 100) return "#fbbf24"; // gold
    if (accuracy >= 90) return "#4ade80";
    if (accuracy >= 70) return "#facc15";
    return "#f87171";
  }, [accuracy]);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const recordTime = useCallback(() => {
    const nowMin = performance.now() / 1000 / 60;
    if (lastTimeRef.current !== 0) {
      timesRef.current.push(nowMin - lastTimeRef.current);
      if (timesRef.current.length > 20) timesRef.current.shift();
      const total = timesRef.current.reduce((a, b) => a + b, 0);
      if (total > 0) {
        const v = Math.round(timesRef.current.length / total);
        cpmRef.current = v;
        setCpm(v);
      }
    }
    lastTimeRef.current = nowMin;
  }, []);

  const resetStats = useCallback(() => {
    setCorrectCount(0);
    setWrongCount(0);
    setCpm(0);
    correctCountRef.current = 0;
    wrongCountRef.current = 0;
    cpmRef.current = 0;
    timesRef.current = [];
    lastTimeRef.current = 0;
  }, []);

  const showMessage = useCallback((msg: string, onClose?: () => void) => {
    setMessage(msg);
    setMessageVisible(true);
    pendingNextRef.current = onClose ?? null;
  }, []);

  const closeMessage = useCallback(() => {
    setMessageVisible(false);
    const fn = pendingNextRef.current;
    pendingNextRef.current = null;
    if (fn) fn();
    focusInput();
  }, [focusInput]);

  const loadLessonByNumber = useCallback(
    (ln: number, diff: Exclude<Difficulty, "extra"> | "extra") => {
      const ld = getLessonData(ln, diff);
      if (!ld) return false;
      lessonDataRef.current = ld;
      setLessonData(ld);
      setLessonNumber(ln);
      lessonNumberRef.current = ln;
      setDifficulty(diff);
      difficultyRef.current = diff;

      let ex = [...ld.texts];
      const reps = ld.repeats ?? 0;
      repeatsRef.current = reps;
      setRepeatsLeft(reps);
      if (ld.randomize) ex = shuffle(ex);
      exercisesRef.current = ex;
      setExercises(ex);
      exerciseIdxRef.current = 0;
      setExerciseIdx(0);

      if (ld.message) {
        // show message; actual exercise load happens after close
        showMessage(ld.message, () => {
          // load first exercise after message
          const exs = exercisesRef.current;
          if (exs.length > 0) {
            setCurrentText(exs[0]);
            currentTextRef.current = exs[0];
            setTyped("");
            typedRef.current = "";
            exerciseIdxRef.current = 1;
            setExerciseIdx(1);
            setStatus("idle");
          } else {
            // empty lesson, advance
            advanceLessonRef.current();
          }
        });
        // also prepare but don't set current text yet (wait for message close)
        setCurrentText("");
        currentTextRef.current = "";
        setTyped("");
        typedRef.current = "";
        return true;
      }

      if (ex.length === 0) {
        // empty lesson -> advance
        setTimeout(() => advanceLessonRef.current(), 0);
        return true;
      }

      setCurrentText(ex[0]);
      currentTextRef.current = ex[0];
      setTyped("");
      typedRef.current = "";
      exerciseIdxRef.current = 1;
      setExerciseIdx(1);
      setStatus("idle");
      return true;
    },
    [showMessage],
  );

  const advanceLessonRef = useRef<() => void>(() => {});

  const advanceLesson = useCallback(() => {
    const diff = difficultyRef.current;
    const pos = lessonPosRef.current;
    const ids = lessonIdsRef.current;

    if (pos >= ids.length) {
      // finished all
      if (mode === "extra") {
        // restart extra round
        const files = getLessonFiles("extra");
        const randomized = shuffle(files);
        lessonIdsRef.current = randomized.map((l) => l.id);
        lessonPosRef.current = 0;
        resetStats();
        if (lessonIdsRef.current.length > 0) {
          loadLessonByNumber(lessonIdsRef.current[0], "extra");
          lessonPosRef.current = 1;
        }
        return;
      } else {
        // finished all lessons in difficulty progression
        // try to move to next difficulty via progress
        resetStats();
        // reload from progress
        const prog = loadProgress();
        const next = getNextLesson(prog.lessonNumber, prog.difficulty);
        if (next) {
          const files = getLessonFiles(next.difficulty);
          lessonIdsRef.current = files.map((l) => l.id);
          const idx = lessonIdsRef.current.indexOf(next.lessonNumber);
          lessonPosRef.current = idx >= 0 ? idx : 0;
          if (lessonIdsRef.current.length > 0) {
            const ln = lessonIdsRef.current[lessonPosRef.current];
            lessonPosRef.current += 1;
            loadLessonByNumber(ln, next.difficulty);
          }
        } else {
          // truly done
          finishedAllRef.current = true;
          setCurrentText("");
          currentTextRef.current = "";
          showMessage("Congratulations! You have finished all available lessons.", () => {});
        }
        return;
      }
    }

    const ln = ids[pos];
    lessonPosRef.current = pos + 1;
    loadLessonByNumber(ln, diff);
  }, [loadLessonByNumber, mode, resetStats, showMessage]);

  advanceLessonRef.current = advanceLesson;

  const finishCurrentLine = useCallback(() => {
    // called when typed matches currentText
    const exs = exercisesRef.current;
    let eIdx = exerciseIdxRef.current;
    let reps = repeatsRef.current;

    if (eIdx >= exs.length) {
      // end of exercises
      if (exs.length > 0 && reps > 0) {
        reps -= 1;
        repeatsRef.current = reps;
        setRepeatsLeft(reps);
        exerciseIdxRef.current = 0;
        eIdx = 0;
        // fall through to load next
      } else {
        // lesson finished
        const ld = lessonDataRef.current;
        const diff = difficultyRef.current;
        const ln = lessonNumberRef.current;
        if (ld && ld.texts.length > 0) {
          // save stat
          const total = correctCountRef.current + wrongCountRef.current;
          const acc = total === 0 ? 100 : (correctCountRef.current / total) * 100;
          saveStat({
            timestamp: nowIso(),
            accuracy: acc,
            charPerMin: cpmRef.current,
            lessonNumber: ln,
            difficulty: diff,
          });
          if (mode === "lesson" && diff !== "extra") {
            saveProgress({
              lessonNumber: ln,
              difficulty: diff as Exclude<Difficulty, "extra">,
              isFinished: true,
              lastTime: nowIso(),
            });
          }
          resetStats();
        }
        advanceLessonRef.current();
        return;
      }
    }

    if (eIdx < exs.length) {
      const nextText = exs[eIdx];
      exerciseIdxRef.current = eIdx + 1;
      setExerciseIdx(eIdx + 1);
      setCurrentText(nextText);
      currentTextRef.current = nextText;
      setTyped("");
      typedRef.current = "";
      setStatus("idle");
    }
  }, [mode]);

  // init
  useEffect(() => {
    if (mode === "extra") {
      const files = getLessonFiles("extra");
      const randomized = shuffle(files);
      lessonIdsRef.current = randomized.map((l) => l.id);
      lessonPosRef.current = 0;
      difficultyRef.current = "extra";
      setDifficulty("extra");
      if (lessonIdsRef.current.length > 0) {
        const ln = lessonIdsRef.current[0];
        lessonPosRef.current = 1;
        loadLessonByNumber(ln, "extra");
      } else {
        showMessage("No extra lessons found.", () => {});
      }
    } else {
      const prog = loadProgress();
      let targetLn = prog.lessonNumber;
      let targetDiff: Exclude<Difficulty, "extra"> = prog.difficulty;
      if (prog.isFinished) {
        const next = getNextLesson(prog.lessonNumber, prog.difficulty);
        if (next) {
          targetLn = next.lessonNumber;
          targetDiff = next.difficulty;
        } else {
          // all done
          lessonIdsRef.current = [];
          showMessage("No more lessons available. You can reset progress from Stats.", () => {});
          return;
        }
      }
      const files = getLessonFiles(targetDiff);
      lessonIdsRef.current = files.map((l) => l.id);
      difficultyRef.current = targetDiff;
      setDifficulty(targetDiff);
      const idx = lessonIdsRef.current.indexOf(targetLn);
      lessonPosRef.current = idx >= 0 ? idx : 0;
      if (lessonIdsRef.current.length > 0) {
        const ln = lessonIdsRef.current[lessonPosRef.current];
        lessonPosRef.current += 1;
        loadLessonByNumber(ln, targetDiff);
      } else {
        showMessage("No lessons found for this difficulty.", () => {});
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // global key handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (messageVisible) {
        if (e.key === "Enter" || e.key === "Escape" || e.key === " ") {
          e.preventDefault();
          closeMessage();
        }
        return;
      }
      if (finishedAllRef.current) return;
      const target = e.target as HTMLElement;
      // allow typing even if our hidden input isn't focused; but ignore when a real input/button is used elsewhere
      if (target && (target.tagName === "BUTTON" || target.tagName === "A" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === "Tab") {
        e.preventDefault();
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        if (typedRef.current.length > 0) {
          const next = typedRef.current.slice(0, -1);
          typedRef.current = next;
          setTyped(next);
          setStatus(currentTextRef.current.startsWith(next) ? "ok" : "error");
          setLastPressedCode("Backspace");
          setLastPressedCorrect(null);
        }
        return;
      }

      // ignore pure modifier
      if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "CapsLock") {
        return;
      }

      const mmChar = charFromCode(e.code, e.shiftKey);
      if (mmChar === null) return; // unmapped key

      e.preventDefault();

      const curText = currentTextRef.current;
      const curTyped = typedRef.current;
      if (!curText) return;

      const pos = curTyped.length;
      if (pos >= curText.length) return;

      const expected = curText[pos];
      const isCorrect = mmChar === expected;

      setLastPressedCode(e.code);
      setLastPressedCorrect(isCorrect);

      if (isCorrect) {
        correctCountRef.current += 1;
        setCorrectCount(correctCountRef.current);
        recordTime();
      } else {
        wrongCountRef.current += 1;
        setWrongCount(wrongCountRef.current);
        recordTime();
        // if prevent typing pass error, don't advance
        if (settings.preventTypingPassError) {
          setStatus("error");
          return;
        }
      }

      const nextTyped = curTyped + mmChar;
      typedRef.current = nextTyped;
      setTyped(nextTyped);

      if (curText.startsWith(nextTyped)) {
        setStatus("ok");
      } else {
        setStatus("error");
      }

      // completed line?
      if (nextTyped === curText) {
        // small delay so user sees the completed state
        setTimeout(() => {
          finishCurrentLine();
        }, 150);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [messageVisible, closeMessage, finishCurrentLine, recordTime, settings.preventTypingPassError]);

  const handleSkip = () => {
    // skip to next exercise line
    if (messageVisible) {
      closeMessage();
      return;
    }
    finishCurrentLine();
    focusInput();
  };

  const activeChar = currentText[typed.length] ?? "";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 md:py-4" onClick={focusInput}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em]" style={{ color: "var(--accent-2)" }}>
            {mode === "extra" ? "Extra Practice" : "Lesson Mode"}
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight md:text-2xl" style={{ color: "var(--text)" }}>
            {mode === "extra" ? "Random Practice" : `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Lesson ${lessonNumber}`}
          </h1>
          {mode === "lesson" && (
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              Exercise {Math.min(exerciseIdx, Math.max(exercises.length, 1))} of {exercises.length || 0}
              {repeatsLeft > 0 ? <span className="ml-2 rounded-full px-2 py-0.5 text-[11px]" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>repeats left: {repeatsLeft}</span> : ""}
            </p>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:w-auto">
          <div className="rounded-xl px-3 py-2 text-center shadow-sm" style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}>
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Accuracy</div>
            <div className="mt-0.5 text-xl font-bold" style={{ color: accuracyColor }}>
              {accuracy.toFixed(1)}%
            </div>
          </div>
          <div className="rounded-xl px-3 py-2 text-center shadow-sm" style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}>
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>CPM</div>
            <div className="mt-0.5 text-xl font-bold" style={{ color: "var(--text)" }}>{cpm}</div>
          </div>
          <div className="rounded-xl px-3 py-2 text-center shadow-sm" style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}>
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Status</div>
            <div className={`mt-0.5 text-base font-bold ${status === "error" ? "text-red-400" : status === "ok" ? "text-emerald-400" : ""}`} style={status === "idle" ? { color: "var(--muted)" } : undefined}>
              {status === "error" ? "Error" : status === "ok" ? "OK" : "Ready"}
            </div>
          </div>
        </div>
      </div>

      {/* Message popup */}
      {messageVisible && message && (
        <div className="rounded-2xl p-5 shadow-lg" style={{ background: "rgba(120, 90, 20, 0.18)", border: "1px solid rgba(216,196,95,0.35)" }}>
          <p className="mb-3 whitespace-pre-wrap text-lg leading-relaxed" style={{ color: "var(--text)" }}>{message}</p>
          <button
            onClick={closeMessage}
            className="rounded-lg px-4 py-2 text-sm font-semibold transition"
            style={{ background: "rgba(216,196,95,0.2)", color: "var(--accent)", border: "1px solid rgba(216,196,95,0.35)" }}
          >
            Continue (Enter / Space)
          </button>
        </div>
      )}

      {/* Target text */}
      <div className="rounded-2xl p-4 shadow-lg md:p-5" style={{ background: "var(--surface-strong)", border: "1px solid var(--border)", minHeight: 110 }}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>Type this</p>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: "var(--input-bg)", maxWidth: 220 }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${currentText ? Math.min(100, (typed.length / currentText.length) * 100) : 0}%`, background: "linear-gradient(90deg, #6366f1, #22c55e)" }}
            />
          </div>
        </div>
        {currentText ? (
          <FollowUpText
            rawText={currentText}
            writtenText={typed}
            preventTypingPassError={settings.preventTypingPassError}
            disableHighlightCurrent={settings.highlightCurrentCharDisabled}
            isPopup={false}
          />
        ) : (
          <p style={{ color: "var(--muted)" }}>{finishedAllRef.current ? "All lessons completed." : "Loading..."}</p>
        )}
      </div>

      {/* Typed input display */}
      <div className="rounded-2xl p-3 md:p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>Your typing</p>
          <button
            onClick={handleSkip}
            className="rounded-md px-3 py-1 text-xs font-medium transition"
            style={{ color: "var(--muted)", border: "1px solid transparent" }}
            onMouseOver={(e) => { e.currentTarget.style.background = "var(--input-bg)"; }}
            onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            Skip line →
          </button>
        </div>
        <div className="min-h-[42px] rounded-xl px-4 py-2.5 text-lg md:text-xl" style={{ background: "var(--input-bg)", color: "var(--text)", border: "1px solid var(--border)" }}>
          <span style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{typed}</span>
          <span className="animate-pulse" style={{ color: "var(--accent-2)" }}>|</span>
        </div>
        {/* Hidden input to help mobile / focus */}
        <input
          ref={inputRef}
          className="absolute -left-[9999px] opacity-0"
          autoFocus
          aria-label="Typing input"
          readOnly
        />
      </div>

      <Keyboard
        activeChar={activeChar}
        show={!settings.popupHelperDisabled && (lessonData ? !lessonData.hideKeyboard : true)}
        lastPressedCode={lastPressedCode}
        lastPressedCorrect={lastPressedCorrect}
      />

      <p className="text-center text-xs" style={{ color: "var(--muted)" }}>
        Tip: Click anywhere and type with your English keyboard — it maps to Myanmar characters automatically.
      </p>
    </div>
  );
}
