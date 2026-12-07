"use client";

import { KEY_ROWS, FINGER_HINT_CHARS, keyForChar } from "@/lib/keyboard";

interface Props {
  activeChar: string;
  show: boolean;
  lastPressedCode?: string | null;
  lastPressedCorrect?: boolean | null;
}

function isSpecial(code: string) {
  return ["Backspace", "Tab", "CapsLock", "Enter", "ShiftLeft", "ShiftRight", "Space"].includes(code);
}

export default function Keyboard({
  activeChar,
  show,
  lastPressedCode = null,
  lastPressedCorrect = null,
}: Props) {
  if (!show) return null;

  const target = activeChar ? keyForChar(activeChar) : null;
  const pendingCode = target?.code ?? null;
  const pendingShift = target?.shift ?? "";

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="mx-auto min-w-[700px] max-w-5xl select-none rounded-2xl p-2.5 shadow-inner" style={{ background: "var(--kbd-bg)", border: "1px solid var(--border)" }}>
        <div className="mb-2 flex flex-wrap items-center gap-3 text-[11px]" style={{ color: "var(--muted)" }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded bg-amber-400/80" /> Next key
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded bg-sky-400/80" /> Shift
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded bg-emerald-400/80" /> Finger guide
          </span>
          <span className="ml-auto hidden md:inline" style={{ opacity: 0.8 }}>English keyboard → Myanmar</span>
        </div>
        <div className="flex flex-col gap-1">
          {KEY_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1">
              {row.map((key) => {
                const isPending = pendingCode === key.code;
                const isPendingShift =
                  (pendingShift === "l_shift" && key.code === "ShiftLeft") ||
                  (pendingShift === "r_shift" && key.code === "ShiftRight");
                const isPressed = lastPressedCode === key.code;
                const pressedOk = isPressed && lastPressedCorrect === true;
                const pressedBad = isPressed && lastPressedCorrect === false;
                const finger =
                  !key.special && FINGER_HINT_CHARS.has(key.base);

                let border = "border-emerald-800/60";
                let bg = "bg-emerald-900/40";
                let shadow = "";
                if (isPending) {
                  border = "border-amber-300/80";
                  bg = "bg-amber-500/25";
                  shadow = "shadow-[0_0_0_2px_rgba(251,191,36,0.25)]";
                }
                if (isPendingShift) {
                  border = "border-sky-300/80";
                  bg = "bg-sky-500/25";
                  shadow = "shadow-[0_0_0_2px_rgba(56,189,248,0.25)]";
                }
                if (pressedOk) {
                  border = "border-emerald-300/90";
                  bg = "bg-emerald-500/35";
                }
                if (pressedBad) {
                  border = "border-red-300/90";
                  bg = "bg-red-500/35";
                }

                const width = key.width ?? 1;
                return (
                  <div
                    key={key.code}
                    className={`relative flex h-10 items-center justify-center rounded-lg border ${border} ${bg} ${shadow} px-1 transition-colors duration-100`}
                    style={{ flex: width, minWidth: 0 }}
                  >
                    {key.special && key.code !== "Space" ? (
                      <span className="text-[11px] font-medium text-emerald-100/70">
                        {key.label}
                      </span>
                    ) : key.code === "Space" ? (
                      <div className="flex w-full flex-col items-center">
                        <span className={`text-xs ${isPending ? "text-amber-200" : "text-emerald-100/40"}`}>
                          Space
                        </span>
                        <div className={`mt-1 h-0.5 w-16 rounded ${isPending ? "bg-amber-300" : "bg-emerald-100/20"}`} />
                      </div>
                    ) : (
                      <div className="flex w-full flex-col items-center leading-none">
                        <span
                          className={`text-[11px] ${
                            isPending && pendingShift ? "font-semibold text-sky-200" : "text-emerald-100/55"
                          }`}
                        >
                          {key.shift}
                        </span>
                        <span
                          className={`mt-1 text-base font-medium ${
                            isPending && !pendingShift ? "text-amber-200" : "text-emerald-50"
                          }`}
                        >
                          {key.base}
                        </span>
                      </div>
                    )}
                    {finger && (
                      <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-300/70" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
