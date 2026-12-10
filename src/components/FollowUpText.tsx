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

  // Reproduce the original Godot algorithm: collect runs of correct and
  // incorrect characters, then place the cursor at the current position.
  while (i < writtenText.length && i < rawText.length) {
    if (writtenText[i] === rawText[i]) {
      // correct
      // collect consecutive correct
      let j = i;
      while (j < writtenText.length && j < rawText.length && writtenText[j] === rawText[j]) {
        j++;
      }
      chars.push(
        <span key={`c-${i}`} style={{ color: "var(--ink)" }}>
          {rawText.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    } else {
      if (rawText[i] === " ") {
        chars.push(
          <span
            key={`w-${i}`}
            style={{
              color: "var(--accent)",
              background: "var(--accent-tint)",
              borderRadius: 2,
              textDecoration: "underline",
            }}
          >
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
          <span
            key={`w-${i}`}
            style={{
              color: "var(--accent)",
              background: "var(--accent-tint)",
              borderRadius: 2,
              textDecoration: "underline",
            }}
          >
            {rawText.slice(i, j)}
          </span>,
        );
        i = j;
        continue;
      }
    }
  }

  // Determine if the cursor is in an error state at the end of the written text.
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

  // Always render a caret at the exact insertion point so the typist can see
  // where the next character will land, even when the highlight is disabled.
  chars.push(<span key={`caret-${i}`} className="type-caret" aria-hidden="true" />);

  if (showCursorHighlight && i < rawText.length) {
    const ch = rawText[i];
    chars.push(
      <span
        key={`cursor-${i}`}
        className="current-char px-[1px]"
        style={{
          backgroundColor: "var(--ink-tint)",
          color: "var(--ink)",
          borderBottom: "1px solid var(--accent)",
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
    <div
      className={`whitespace-pre-wrap break-words leading-relaxed ${isPopup ? "text-2xl md:text-3xl" : "text-2xl md:text-3xl"}`}
      style={{ fontFamily: '"Noto Sans Myanmar", var(--font-geist, "Geist"), sans-serif' }}
    >
      {chars.length > 0 ? chars : <span style={{ color: "var(--muted)" }}> </span>}
    </div>
  );
}
