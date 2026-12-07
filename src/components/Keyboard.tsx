"use client";

import { KEY_ROWS, FINGER_HINT_CHARS, keyForChar } from "@/lib/keyboard";

interface Props {
  activeChar: string;
  show: boolean;
  lastPressedCode?: string | null;
  lastPressedCorrect?: boolean | null;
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
      <div
        className="mx-auto min-w-[700px] max-w-5xl select-none rounded-[8px] p-3"
        style={{ background: "var(--paper-2)", border: "1px solid var(--rule)" }}
      >
        <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px]" style={{ color: "var(--muted)" }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[2px]" style={{ background: "var(--accent)" }} /> Next key
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[2px]" style={{ background: "var(--link)" }} /> Shift
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[2px]" style={{ background: "var(--soft)" }} /> Finger guide
          </span>
          <span className="eyebrow ml-auto hidden md:inline" style={{ color: "var(--soft)" }}>
            English → Myanmar
          </span>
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
                const finger = !key.special && FINGER_HINT_CHARS.has(key.base);

                let borderColor = "var(--rule)";
                let background = "var(--card)";

                if (isPending) {
                  borderColor = "var(--accent)";
                  background = "var(--accent-tint)";
                }
                if (isPendingShift) {
                  borderColor = "var(--link)";
                  background = "var(--link-tint)";
                }
                if (pressedOk) {
                  borderColor = "var(--rule-solid)";
                  background = "var(--ink-tint-strong)";
                }
                if (pressedBad) {
                  borderColor = "var(--accent)";
                  background = "var(--accent-tint)";
                }

                const width = key.width ?? 1;
                return (
                  <div
                    key={key.code}
                    className="relative flex h-10 items-center justify-center rounded-[4px] border px-1 transition-colors duration-100"
                    style={{ flex: width, minWidth: 0, borderColor, background }}
                  >
                    {key.special && key.code !== "Space" ? (
                      <span
                        className="technical text-[10px]"
                        style={{ color: isPending ? "var(--ink)" : "var(--soft)" }}
                      >
                        {key.label}
                      </span>
                    ) : key.code === "Space" ? (
                      <div className="flex w-full flex-col items-center">
                        <span
                          className="technical text-[10px]"
                          style={{ color: isPending ? "var(--ink)" : "var(--soft)" }}
                        >
                          Space
                        </span>
                        <div
                          className="mt-1 h-0.5 w-16"
                          style={{ background: isPending ? "var(--accent)" : "var(--rule)" }}
                        />
                      </div>
                    ) : (
                      <div className="flex w-full flex-col items-center leading-none">
                        <span
                          className="technical text-[10px]"
                          style={{ color: isPending && pendingShift ? "var(--link)" : "var(--soft)" }}
                        >
                          {key.shift}
                        </span>
                        <span
                          className="technical mt-1 text-[15px]"
                          style={{ color: "var(--ink)", fontWeight: isPending && !pendingShift ? 600 : 400 }}
                        >
                          {key.base}
                        </span>
                      </div>
                    )}
                    {finger && (
                      <span
                        className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full"
                        style={{ background: "var(--soft)", opacity: 0.7 }}
                      />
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
