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

export default function TypingPlayground({ mode }: Props) {
  const [settings] = useState(() => loadSettings());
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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6" onClick={focusInput}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-emerald-200/60">
            {mode === "extra" ? "Extra Practice" : "Lesson Mode"}
          </p>
          <h1 className="text-2xl font-semibold text-emerald-50">
            {mode === "extra" ? "Random Practice" : `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Lesson ${lessonNumber}`}
          </h1>
          {mode === "lesson" && (
            <p className="mt-1 text-sm text-emerald-100/60">
              Exercise {Math.min(exerciseIdx, Math.max(exercises.length, 1))} / {exercises.length || 0}
              {repeatsLeft > 0 ? ` · repeats left: ${repeatsLeft}` : ""}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wider text-emerald-200/60">Accuracy</div>
            <div className="text-xl font-semibold" style={{ color: accuracyColor }}>
              {accuracy.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wider text-emerald-200/60">CPM</div>
            <div className="text-xl font-semibold text-emerald-100">{cpm}</div>
          </div>
          <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wider text-emerald-200/60">Status</div>
            <div className={`text-sm font-semibold ${status === "error" ? "text-red-400" : status === "ok" ? "text-emerald-400" : "text-emerald-100/60"}`}>
              {status === "error" ? "Error" : status === "ok" ? "OK" : "Ready"}
            </div>
          </div>
        </div>
      </div>

      {/* Message popup */}
      {messageVisible && message && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-950/40 p-5 text-amber-50 shadow-lg">
          <p className="mb-3 whitespace-pre-wrap text-lg leading-relaxed">{message}</p>
          <button
            onClick={closeMessage}
            className="rounded-lg bg-amber-500/20 px-4 py-2 text-sm font-medium text-amber-100 hover:bg-amber-500/30"
          >
            Continue (Enter)
          </button>
        </div>
      )}

      {/* Target text */}
      <div className="rounded-2xl border border-emerald-800/50 bg-[#0f2a1a]/80 p-6 shadow-lg min-h-[140px]">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-emerald-200/50">Type this</p>
        {currentText ? (
          <FollowUpText
            rawText={currentText}
            writtenText={typed}
            preventTypingPassError={settings.preventTypingPassError}
            disableHighlightCurrent={settings.highlightCurrentCharDisabled}
            isPopup={false}
          />
        ) : (
          <p className="text-emerald-100/40">{finishedAllRef.current ? "All lessons completed." : "Loading..."}</p>
        )}
      </div>

      {/* Typed input display */}
      <div className="rounded-xl border border-emerald-800/40 bg-emerald-950/30 p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/50">Your typing</p>
          <button
            onClick={handleSkip}
            className="rounded-md px-3 py-1 text-xs text-emerald-100/60 hover:bg-emerald-800/30 hover:text-emerald-100"
          >
            Skip line →
          </button>
        </div>
        <div className="min-h-[40px] rounded-lg bg-black/20 px-3 py-2 font-mono text-xl text-emerald-50">
          {typed}
          <span className="animate-pulse text-emerald-300">|</span>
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

      <p className="text-center text-xs text-emerald-100/40">
        Tip: This trainer maps your physical English keyboard to Myanmar letters (same as the original app). Click anywhere and start typing.
      </p>
    </div>
  );
}
