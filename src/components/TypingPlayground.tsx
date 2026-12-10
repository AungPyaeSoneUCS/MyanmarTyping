"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FollowUpText from "./FollowUpText";
import Keyboard from "./Keyboard";
import { charFromCode, convertStr } from "@/lib/keyboard";
import { getLessonData, getLessonFiles, getNextLesson, shuffle } from "@/lib/lessons";
import { loadProgress, loadSettings, saveProgress, saveStat } from "@/lib/storage";
import { WORD_CATEGORIES, WORD_CATEGORY_LABELS, getWordLessons, type WordCategory } from "@/lib/myanmarWords";
import type { Difficulty, LessonData } from "@/lib/types";
import practice3Data from "@/data/practice3.json";

type Mode = "lesson" | "extra" | "practice2" | "practice3" | "words";
type Practice3Map = Record<string, LessonData[]>;
const PRACTICE3 = practice3Data as Practice3Map;
const PRACTICE3_GROUPS = Object.keys(PRACTICE3);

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
    // localStorage is only readable after mount, so this keeps server and
    // client markup identical while still applying saved settings.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(loadSettings());
  }, []);
  const [difficulty, setDifficulty] = useState<Exclude<Difficulty, "extra"> | "extra">(
    mode === "extra" ? "extra" : "basic",
  );
  const [lessonNumber, setLessonNumber] = useState<number>(1);
  const [practiceCategory, setPracticeCategory] = useState<Exclude<Difficulty, "extra">>("basic");
  const [practice3Group, setPractice3Group] = useState<string>(PRACTICE3_GROUPS[0] || "က");
  const [wordCategory, setWordCategory] = useState<WordCategory>("nouns");
  const [lessonData, setLessonData] = useState<LessonData | null>(null);
  const [exercises, setExercises] = useState<string[]>([]);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [repeatsLeft, setRepeatsLeft] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"ok" | "error" | "idle">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [messageVisible, setMessageVisible] = useState(false);
  const [finishedAll, setFinishedAll] = useState(false);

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
  const [typingFocused, setTypingFocused] = useState(false);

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
  const lastHandledKeyAtRef = useRef(0);

  const inputRef = useRef<HTMLInputElement>(null);

  const accuracy = useMemo(() => {
    const total = correctCount + wrongCount;
    if (total === 0) return 100;
    return (correctCount / total) * 100;
  }, [correctCount, wrongCount]);

  const accuracyColor = useMemo(() => {
    if (accuracy >= 90) return "var(--ink)";
    if (accuracy >= 70) return "var(--soft)";
    return "var(--accent)";
  }, [accuracy]);

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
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
    (ln: number, diff: Exclude<Difficulty, "extra"> | "extra", sourceList?: LessonData[]) => {
      const ld = sourceList ? (sourceList.find((l) => l.id === ln) ?? sourceList[ln - 1] ?? null) : getLessonData(ln, diff);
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
      } else if (mode === "practice2") {
        // loop same category
        const diff = difficultyRef.current;
        if (diff === "extra") return;
        const files = getLessonFiles(diff);
        lessonIdsRef.current = files.map((l) => l.id);
        lessonPosRef.current = 0;
        resetStats();
        if (lessonIdsRef.current.length > 0) {
          loadLessonByNumber(lessonIdsRef.current[0], diff);
          lessonPosRef.current = 1;
        }
        return;
      } else if (mode === "practice3") {
        const files = PRACTICE3[practice3Group] || [];
        lessonIdsRef.current = files.map((l) => l.id);
        lessonPosRef.current = 0;
        resetStats();
        if (lessonIdsRef.current.length > 0) {
          loadLessonByNumber(lessonIdsRef.current[0], "extra", files);
          lessonPosRef.current = 1;
        }
        return;
      } else if (mode === "words") {
        const files = getWordLessons(wordCategory);
        lessonIdsRef.current = files.map((l) => l.id);
        lessonPosRef.current = 0;
        resetStats();
        if (lessonIdsRef.current.length > 0) {
          loadLessonByNumber(lessonIdsRef.current[0], "extra", files);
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
          setFinishedAll(true);
          setCurrentText("");
          currentTextRef.current = "";
          showMessage("Congratulations! You have finished all available lessons.", () => {});
        }
        return;
      }
    }

    const ln = ids[pos];
    lessonPosRef.current = pos + 1;
    if (mode === "practice3") {
      const files = PRACTICE3[practice3Group] || [];
      loadLessonByNumber(ln, "extra", files);
    } else if (mode === "words") {
      const files = getWordLessons(wordCategory);
      loadLessonByNumber(ln, "extra", files);
    } else {
      loadLessonByNumber(ln, diff);
    }
  }, [loadLessonByNumber, mode, practice3Group, resetStats, showMessage, wordCategory]);

  useEffect(() => {
    // advanceLesson and loadLessonByNumber are mutually recursive, so the
    // latest callback is bridged through a ref updated after render.
    // eslint-disable-next-line react-hooks/immutability
    advanceLessonRef.current = advanceLesson;
  }, [advanceLesson]);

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
          const statDifficulty =
            mode === "words" ? "words" : mode === "practice3" ? "practice3" : diff;
          saveStat({
            timestamp: nowIso(),
            accuracy: acc,
            charPerMin: cpmRef.current,
            lessonNumber: ln,
            difficulty: statDifficulty,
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
  }, [mode, resetStats]);

  // Applies one Myanmar character at the current position. Shared by the
  // physical-keyboard handler and the raw text-input fallback below.
  const typeCharacter = useCallback(
    (mmChar: string, code?: string) => {
      const curText = currentTextRef.current;
      if (!curText) return;

      const curTyped = typedRef.current;
      const pos = curTyped.length;
      if (pos >= curText.length) return;

      const expected = curText[pos];
      const isCorrect = mmChar === expected;

      if (code) {
        setLastPressedCode(code);
        setLastPressedCorrect(isCorrect);
      }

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
      setStatus(curText.startsWith(nextTyped) ? "ok" : "error");

      // completed line?
      if (nextTyped === curText) {
        // small delay so user sees the completed state
        setTimeout(() => {
          finishCurrentLine();
        }, 150);
      }
    },
    [finishCurrentLine, recordTime, settings.preventTypingPassError],
  );

  // Fallback for on-screen/virtual keyboards that report typed text instead of
  // a physical key code (mobile keyboards, IME input, etc.).
  const typeRawText = useCallback(
    (raw: string) => {
      for (const ch of raw) {
        const before = typedRef.current;
        typeCharacter(convertStr(ch));
        if (typedRef.current === before) break;
      }
    },
    [typeCharacter],
  );

  // Keep the typing input ready when a new line loads, unless the user is
  // currently interacting with one of the page controls.
  useEffect(() => {
    if (!currentText || messageVisible) return;
    const active = document.activeElement as HTMLElement | null;
    const isInteractive =
      active !== null &&
      active !== inputRef.current &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.tagName === "SELECT" ||
        active.tagName === "BUTTON" ||
        active.tagName === "A" ||
        active.isContentEditable);
    if (!isInteractive) focusInput();
  }, [currentText, messageVisible, focusInput]);

  // Sync the visual caret with the real focus state, including the initial
  // autoFocus before React's synthetic focus event is wired up.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const sync = () => setTypingFocused(document.activeElement === input);
    sync();
    input.addEventListener("focus", sync);
    input.addEventListener("blur", sync);
    return () => {
      input.removeEventListener("focus", sync);
      input.removeEventListener("blur", sync);
    };
  }, []);

  // init
  useEffect(() => {
    if (mode === "extra") {
      const files = getLessonFiles("extra");
      const randomized = shuffle(files);
      lessonIdsRef.current = randomized.map((l) => l.id);
      lessonPosRef.current = 0;
      difficultyRef.current = "extra";
      if (lessonIdsRef.current.length > 0) {
        const ln = lessonIdsRef.current[0];
        lessonPosRef.current = 1;
        loadLessonByNumber(ln, "extra");
      } else {
        showMessage("No extra lessons found.", () => {});
      }
    } else if (mode === "practice2") {
      const files = getLessonFiles(practiceCategory);
      lessonIdsRef.current = files.map((l) => l.id);
      lessonPosRef.current = 0;
      difficultyRef.current = practiceCategory;
      setDifficulty(practiceCategory);
      if (lessonIdsRef.current.length > 0) {
        const ln = lessonIdsRef.current[0];
        lessonPosRef.current = 1;
        loadLessonByNumber(ln, practiceCategory);
      } else {
        showMessage("No lessons found for this category.", () => {});
      }
    } else if (mode === "practice3") {
      const files = PRACTICE3[practice3Group] || [];
      lessonIdsRef.current = files.map((l) => l.id);
      lessonPosRef.current = 0;
      if (lessonIdsRef.current.length > 0) {
        const ln = lessonIdsRef.current[0];
        lessonPosRef.current = 1;
        loadLessonByNumber(ln, "extra", files);
      } else {
        showMessage("No lessons found for this group.", () => {});
      }
    } else if (mode === "words") {
      const files = getWordLessons(wordCategory);
      lessonIdsRef.current = files.map((l) => l.id);
      lessonPosRef.current = 0;
      if (lessonIdsRef.current.length > 0) {
        const ln = lessonIdsRef.current[0];
        lessonPosRef.current = 1;
        loadLessonByNumber(ln, "extra", files);
      } else {
        showMessage("No word lessons found for this category.", () => {});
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
  }, [mode, practiceCategory, practice3Group, wordCategory]);

  // global key handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (messageVisible) {
        e.preventDefault();
        closeMessage();
        return;
      }
      if (finishedAllRef.current) return;
      const target = e.target as HTMLElement | null;
      // The hidden input is focused so the page stays ready for typing, so its
      // keydown events must still be handled here. Real form fields elsewhere
      // on the page are ignored.
      const isTypingInput = target !== null && target === inputRef.current;
      if (
        !isTypingInput &&
        target &&
        (target.tagName === "BUTTON" ||
          target.tagName === "A" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.tagName === "INPUT" ||
          target.tagName === "OPTION" ||
          target.isContentEditable)
      ) {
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
      lastHandledKeyAtRef.current = performance.now();
      typeCharacter(mmChar, e.code);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [messageVisible, closeMessage, typeCharacter]);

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
    <div
      className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 md:py-4"
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t && (t.tagName === "SELECT" || t.tagName === "OPTION" || t.tagName === "BUTTON" || t.tagName === "A" || t.tagName === "INPUT" || t.tagName === "LABEL")) return;
        focusInput();
      }}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow" style={{ color: "var(--soft)" }}>
            {mode === "extra" ? "Practice I" : mode === "practice2" ? "Practice II" : mode === "practice3" ? "Practice III" : mode === "words" ? "Myanmar Words" : "Lesson Mode"}
          </p>
          <h1 className="display-title mt-1 text-[28px] leading-tight" style={{ color: "var(--ink)" }}>
            {mode === "extra"
              ? "Random Practice"
              : mode === "practice3"
                ? `${practice3Group} Lesson ${lessonNumber}`
                : mode === "words"
                  ? `${WORD_CATEGORY_LABELS[wordCategory].english} Words · Lesson ${lessonNumber}`
                  : `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Lesson ${lessonNumber}`}
          </h1>
          {mode !== "extra" && (
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              Exercise {Math.min(exerciseIdx, Math.max(exercises.length, 1))} of {exercises.length || 0}
              {repeatsLeft > 0 ? (
                <span
                  className="technical ml-2 rounded-[4px] border px-2 py-0.5 text-[11px]"
                  style={{ background: "var(--paper-2)", borderColor: "var(--rule)" }}
                >
                  repeats: {repeatsLeft}
                </span>
              ) : null}
            </p>
          )}
          {mode === "practice2" && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="text-[12px]" style={{ color: "var(--muted)" }}>
                Category
                <select
                  value={practiceCategory}
                  onChange={(e) => {
                    const next = e.target.value as Exclude<Difficulty, "extra">;
                    setPracticeCategory(next);
                    setLessonNumber(1);
                    focusInput();
                  }}
                  className="ml-2 rounded-[4px] border px-2 py-1 text-[12px]"
                  style={{ background: "var(--paper)", borderColor: "var(--rule)", color: "var(--ink)" }}
                >
                  <option value="basic">Basic</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="professional">Professional</option>
                </select>
              </label>
              <label className="text-[12px]" style={{ color: "var(--muted)" }}>
                Lesson
                <select
                  value={lessonNumber}
                  onChange={(e) => {
                    const ln = Number(e.target.value);
                    const files = getLessonFiles(practiceCategory);
                    lessonIdsRef.current = files.map((l) => l.id);
                    const idx = lessonIdsRef.current.indexOf(ln);
                    lessonPosRef.current = idx >= 0 ? idx : 0;
                    difficultyRef.current = practiceCategory;
                    if (lessonIdsRef.current.length > 0) {
                      const target = lessonIdsRef.current[lessonPosRef.current];
                      lessonPosRef.current += 1;
                      loadLessonByNumber(target, practiceCategory);
                    }
                    focusInput();
                  }}
                  className="ml-2 rounded-[4px] border px-2 py-1 text-[12px]"
                  style={{ background: "var(--paper)", borderColor: "var(--rule)", color: "var(--ink)" }}
                >
                  {getLessonFiles(practiceCategory).map((l) => (
                    <option key={l.id} value={l.id}>Lesson {l.id}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {mode === "practice3" && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="text-[12px]" style={{ color: "var(--muted)" }}>
                Group
                <select
                  value={practice3Group}
                  onChange={(e) => {
                    setPractice3Group(e.target.value);
                    setLessonNumber(1);
                    focusInput();
                  }}
                  className="ml-2 rounded-[4px] border px-2 py-1 text-[12px]"
                  style={{ background: "var(--paper)", borderColor: "var(--rule)", color: "var(--ink)" }}
                >
                  {PRACTICE3_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </label>
              <label className="text-[12px]" style={{ color: "var(--muted)" }}>
                Lesson
                <select
                  value={lessonNumber}
                  onChange={(e) => {
                    const ln = Number(e.target.value);
                    const files = PRACTICE3[practice3Group] || [];
                    lessonIdsRef.current = files.map((l) => l.id);
                    const idx = lessonIdsRef.current.indexOf(ln);
                    lessonPosRef.current = idx >= 0 ? idx : 0;
                    if (lessonIdsRef.current.length > 0) {
                      const target = lessonIdsRef.current[lessonPosRef.current];
                      lessonPosRef.current += 1;
                      loadLessonByNumber(target, "extra", files);
                    }
                    focusInput();
                  }}
                  className="ml-2 rounded-[4px] border px-2 py-1 text-[12px]"
                  style={{ background: "var(--paper)", borderColor: "var(--rule)", color: "var(--ink)" }}
                >
                  {(PRACTICE3[practice3Group] || []).map((l) => (
                    <option key={l.id} value={l.id}>Lesson {l.id}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {mode === "words" && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="text-[12px]" style={{ color: "var(--muted)" }}>
                Category
                <select
                  value={wordCategory}
                  onChange={(e) => {
                    const next = e.target.value as WordCategory;
                    setWordCategory(next);
                    setLessonNumber(1);
                    focusInput();
                  }}
                  className="ml-2 rounded-[4px] border px-2 py-1 text-[12px]"
                  style={{ background: "var(--paper)", borderColor: "var(--rule)", color: "var(--ink)" }}
                >
                  {WORD_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {WORD_CATEGORY_LABELS[category].label} ({WORD_CATEGORY_LABELS[category].english})
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[12px]" style={{ color: "var(--muted)" }}>
                Lesson
                <select
                  value={lessonNumber}
                  onChange={(e) => {
                    const ln = Number(e.target.value);
                    const files = getWordLessons(wordCategory);
                    lessonIdsRef.current = files.map((l) => l.id);
                    const idx = lessonIdsRef.current.indexOf(ln);
                    lessonPosRef.current = idx >= 0 ? idx : 0;
                    if (lessonIdsRef.current.length > 0) {
                      const target = lessonIdsRef.current[lessonPosRef.current];
                      lessonPosRef.current += 1;
                      loadLessonByNumber(target, "extra", files);
                    }
                    focusInput();
                  }}
                  className="ml-2 rounded-[4px] border px-2 py-1 text-[12px]"
                  style={{ background: "var(--paper)", borderColor: "var(--rule)", color: "var(--ink)" }}
                >
                  {getWordLessons(wordCategory).map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>Lesson {lesson.id}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:w-auto">
          <div className="editorial-card px-3 py-2 text-center">
            <div className="eyebrow" style={{ color: "var(--soft)" }}>Accuracy</div>
            <div className="technical mt-1 text-xl" style={{ color: accuracyColor }}>
              {accuracy.toFixed(1)}%
            </div>
          </div>
          <div className="editorial-card px-3 py-2 text-center">
            <div className="eyebrow" style={{ color: "var(--soft)" }}>CPM</div>
            <div className="technical mt-1 text-xl" style={{ color: "var(--ink)" }}>{cpm}</div>
          </div>
          <div className="editorial-card px-3 py-2 text-center">
            <div className="eyebrow" style={{ color: "var(--soft)" }}>Status</div>
            <div
              className="technical mt-1 text-base"
              style={{ color: status === "error" ? "var(--accent)" : status === "ok" ? "var(--ink)" : "var(--soft)" }}
            >
              {status === "error" ? "Error" : status === "ok" ? "OK" : "Ready"}
            </div>
          </div>
        </div>
      </div>

      {/* Message dialog */}
      {messageVisible && message && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "var(--overlay)" }}>
          <div className="editorial-card w-full max-w-lg p-6" style={{ borderColor: "var(--rule-solid)", background: "var(--paper)" }}>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>LESSON INFO</p>
            <h2 className="display-title mt-2 text-2xl" style={{ color: "var(--ink)" }}>Before You Start</h2>
            <p className="mt-3 whitespace-pre-wrap text-[14px] leading-7" style={{ color: "var(--muted)" }}>
              {message}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={closeMessage}
                className="editorial-button px-4 py-2 text-[13px] font-medium"
                style={{ background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Target text */}
      <div className="editorial-card p-4 md:p-5" style={{ minHeight: 112 }}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="eyebrow" style={{ color: "var(--soft)" }}>Type this</p>
          <div className="h-1 flex-1" style={{ background: "var(--paper-2)", maxWidth: 220 }}>
            <div
              className="h-full transition-all"
              style={{
                width: `${currentText ? Math.min(100, (typed.length / currentText.length) * 100) : 0}%`,
                background: "var(--accent)",
              }}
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
          <p style={{ color: "var(--muted)" }}>{finishedAll ? "All lessons completed." : "Loading..."}</p>
        )}
      </div>

      {/* Typed input display */}
      <div className="rounded-[8px] p-3 md:p-4" style={{ background: "var(--paper-2)", border: "1px solid var(--rule)" }}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="eyebrow" style={{ color: "var(--soft)" }}>Your typing</p>
          <button
            onClick={handleSkip}
            className="editorial-button px-3 py-1 text-xs font-medium"
            style={{ background: "transparent", color: "var(--soft)", borderColor: "transparent" }}
          >
            <span className="technical">Skip line →</span>
          </button>
        </div>
        <div
          className="relative technical min-h-[44px] rounded-[4px] px-4 py-2.5 text-lg md:text-xl"
          onClick={focusInput}
          style={{
            background: "var(--card)",
            color: "var(--ink)",
            border: `1px solid ${typingFocused ? "var(--accent)" : "var(--rule)"}`,
            cursor: "text",
            transition: "border-color 120ms ease",
          }}
        >
          <span style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{typed}</span>
          <span
            className={`typing-caret${typingFocused ? " is-active" : ""}`}
            aria-hidden="true"
          />
          {/* Invisible input filling the box: tap/click here to focus and type. */}
          <input
            ref={inputRef}
            className="absolute inset-0 h-full w-full cursor-text border-0 bg-transparent p-0 text-transparent caret-transparent outline-none"
            autoFocus
            tabIndex={-1}
            aria-label="Typing input"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => {
              const raw = e.target.value;
              e.target.value = "";
              // Some soft keyboards fire both keydown and input for one key.
              if (performance.now() - lastHandledKeyAtRef.current < 150) return;
              if (raw) typeRawText(raw);
            }}
          />
        </div>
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
