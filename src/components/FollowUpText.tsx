"use client";

import React from "react";

interface Props {
  rawText: string;
  writtenText: string;
  preventTypingPassError: boolean;
  disableHighlightCurrent?: boolean;
  isPopup?: boolean;
}

export default function FollowUpText({
  rawText,
  writtenText,
  preventTypingPassError,
  disableHighlightCurrent = false,
  isPopup = false,
}: Props) {
  const chars: React.ReactNode[] = [];
  let i = 0;
  let wrong = false;

  // Determine if we are currently in an error state at the cursor
  // (mirrors the Godot logic: wrong stays true once a mismatch happens)
  // We need to compute wrong state up to cursor
  // But we also render char by char.
  // Reproduce the original algorithm:
  while (i < writtenText.length && i < rawText.length) {
    if (writtenText[i] === rawText[i]) {
      // correct
      // collect consecutive correct
      let j = i;
      while (j < writtenText.length && j < rawText.length && writtenText[j] === rawText[j]) {
        j++;
      }
      chars.push(
        <span key={`c-${i}`} className="text-emerald-400">
          {rawText.slice(i, j)}
        </span>,
      );
      i = j;
      wrong = false;
      continue;
    } else {
      // wrong
      wrong = true;
      if (rawText[i] === " ") {
        chars.push(
          <span key={`w-${i}`} className="text-red-400">
            _
          </span>,
        );
        i++;
        // after a space-wrong the original continues the loop but keeps wrong state logic a bit special;
        // it did `continue` after adding underscore. We'll mimic simply.
        continue;
      } else {
        // collect consecutive wrong (non-space matched by original char-by-char with state)
        let j = i;
        while (j < writtenText.length && j < rawText.length && writtenText[j] !== rawText[j]) {
          if (rawText[j] === " ") break;
          j++;
        }
        chars.push(
          <span key={`w-${i}`} className="text-red-400">
            {rawText.slice(i, j)}
          </span>,
        );
        i = j;
        continue;
      }
    }
  }

  // Determine if cursor is in wrong state at end of written text
  const cursorInError =
    writtenText.length > 0 &&
    writtenText.length <= rawText.length &&
    writtenText[writtenText.length - 1] !== rawText[writtenText.length - 1];
  // But original tracks `wrong` flag across the whole scan including space cases; easier compute:
  let isWrongAtCursor = false;
  {
    let k = 0;
    let w = false;
    let c = false;
    while (k < writtenText.length && k < rawText.length) {
      if (writtenText[k] === rawText[k]) {
        if (w) w = false;
        c = true;
      } else {
        if (c) c = false;
        w = true;
        if (rawText[k] === " ") {
          k++;
          continue;
        }
      }
      k++;
    }
    isWrongAtCursor = w;
  }

  const showCursorHighlight =
    (isPopup || !disableHighlightCurrent) && !(isWrongAtCursor && preventTypingPassError);

  if (showCursorHighlight && i < rawText.length) {
    const ch = rawText[i];
    chars.push(
      <span
        key={`cursor-${i}`}
        className="current-char rounded-sm px-[1px] text-sky-200"
        style={{
          backgroundColor: "rgba(56, 120, 200, 0.45)",
          textDecoration: "underline",
          textUnderlineOffset: "4px",
        }}
      >
        {ch === " " ? "\u00A0" : ch}
      </span>,
    );
    i++;
  }

  if (i < rawText.length) {
    chars.push(
      <span key={`rest-${i}`} style={{ color: "var(--text)", opacity: 0.85 }}>
        {rawText.slice(i)}
      </span>,
    );
  }

  return (
    <div className={`whitespace-pre-wrap break-words leading-relaxed ${isPopup ? "text-2xl md:text-3xl" : "text-2xl md:text-3xl"}`} style={{ fontFamily: '"Noto Sans Myanmar", "Noto Sans", sans-serif' }}>
      {chars.length > 0 ? chars : <span style={{ color: "var(--muted)" }}> </span>}
    </div>
  );
}
