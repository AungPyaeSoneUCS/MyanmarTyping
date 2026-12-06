import type { CharConversionResult } from "./types";

// Mirrors src/Autoload/GlobalHardCoded.gd and EngToMMConverter.gd / TextProcessor.gd
export const ENG_CHARS = "`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./ ";
export const ENG_SHIFT_CHARS = '~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:"ZXCVBNM<>?';
export const MM_CHARS = "`၁၂၃၄၅၆၇၈၉၀-=ဆတနမအပကငသစဟဩ၏ေျိ်ါ့ြုူး'ဖထခလဘညာ,./ ";
export const MM_SHIFT_CHARS =
  'ဎဍၒဋ$%^ရ*()_+ဈဝဣ၎ဤ၌ဥ၍ဿဏဧဪ\\ဗှီ္ွံဲဒဓဂ"ဇဌဃဠယဉဦ၊။?';

// Indices in the shift-char list that require the RIGHT shift key (left-hand keys)
export const USE_R_SHIFT_IDS = [
  0, 1, 2, 3, 4, 5, 13, 14, 15, 16, 17, 26, 27, 28, 29, 30, 37, 38, 39, 40, 41,
];

export function needShift(c: string): "" | "r_shift" | "l_shift" {
  const idx = MM_SHIFT_CHARS.indexOf(c);
  if (idx === -1) return "";
  return USE_R_SHIFT_IDS.includes(idx) ? "r_shift" : "l_shift";
}

export function convertChar(
  engChar: string,
  useShift: boolean,
): CharConversionResult {
  // Handles Godot-style keycode names and single chars.
  if (engChar.startsWith("Semi")) {
    return { success: true, char: useShift ? "ဂ" : "း" };
  } else if (engChar.startsWith("BackSl")) {
    return { success: true, char: useShift ? "\\" : "၏" };
  } else if (engChar.startsWith("BracketL")) {
    engChar = "[";
  } else if (engChar.startsWith("BracketR")) {
    engChar = "]";
  } else if (engChar.startsWith("Spa")) {
    return { success: true, char: " " };
  } else if (engChar.startsWith("Peri")) {
    return { success: true, char: useShift ? "။" : "." };
  } else if (engChar.startsWith("Com")) {
    return { success: true, char: useShift ? "၊" : "," };
  } else if (engChar.startsWith("Quo") || engChar === "Apostrophe") {
    engChar = "'";
  } else if (engChar.startsWith("Sla")) {
    engChar = "/";
  } else if (engChar.startsWith("Min")) {
    engChar = "-";
  } else if (engChar.startsWith("Equ")) {
    engChar = "=";
  } else if (engChar.startsWith("BackQu") || engChar.startsWith("QuoteL")) {
    engChar = "`";
  }

  if (engChar.length === 1) {
    if (!useShift) {
      const i = ENG_CHARS.indexOf(engChar.toLowerCase());
      if (i !== -1) return { success: true, char: MM_CHARS[i] };
      const i2 = ENG_CHARS.indexOf(engChar);
      if (i2 !== -1) return { success: true, char: MM_CHARS[i2] };
    } else {
      const i = ENG_SHIFT_CHARS.indexOf(engChar);
      if (i !== -1) return { success: true, char: MM_SHIFT_CHARS[i] };
      const upper = engChar.toUpperCase();
      const i2 = ENG_CHARS.toUpperCase().indexOf(upper);
      if (i2 !== -1) return { success: true, char: MM_SHIFT_CHARS[i2] };
    }
    const upper = engChar.toUpperCase();
    const idx2 = ENG_CHARS.toUpperCase().indexOf(upper);
    if (idx2 !== -1) {
      return { success: true, char: useShift ? MM_SHIFT_CHARS[idx2] : MM_CHARS[idx2] };
    }
    return { success: false, char: engChar };
  }

  const idx = ENG_CHARS.toUpperCase().indexOf(engChar.toUpperCase());
  if (idx !== -1) {
    return { success: true, char: useShift ? MM_SHIFT_CHARS[idx] : MM_CHARS[idx] };
  }
  return { success: false, char: engChar };
}

// Web-native: map a KeyboardEvent.code + shift to a Myanmar char using KEY_ROWS.
export function charFromCode(code: string, shift: boolean): string | null {
  for (const row of KEY_ROWS) {
    for (const key of row) {
      if (key.code === code) {
        if (key.special && key.code !== "Space") return null;
        return shift ? key.shift : key.base;
      }
    }
  }
  return null;
}


export function convertStr(engStr: string): string {
  let out = "";
  for (const engChar of engStr) {
    const idx = ENG_CHARS.indexOf(engChar);
    if (idx !== -1) {
      out += MM_CHARS[idx];
      continue;
    }
    const idx2 = ENG_SHIFT_CHARS.indexOf(engChar);
    if (idx2 !== -1) {
      out += MM_SHIFT_CHARS[idx2];
      continue;
    }
    out += engChar;
  }
  return out;
}

// A physical-key to (base, shift) label for rendering the on-screen keyboard.
export interface KeyDef {
  code: string; // KeyboardEvent.code
  label: string; // display label (for special keys)
  base: string; // base MM char (or empty for special)
  shift: string; // shift MM char
  width?: number; // relative width unit (default 1)
  special?: boolean;
}

export const KEY_ROWS: KeyDef[][] = [
  [
    { code: "Backquote", label: "`", base: "`", shift: "ဎ" },
    { code: "Digit1", label: "1", base: "၁", shift: "ဍ" },
    { code: "Digit2", label: "2", base: "၂", shift: "ၒ" },
    { code: "Digit3", label: "3", base: "၃", shift: "ဋ" },
    { code: "Digit4", label: "4", base: "၄", shift: "$" },
    { code: "Digit5", label: "5", base: "၅", shift: "%" },
    { code: "Digit6", label: "6", base: "၆", shift: "^" },
    { code: "Digit7", label: "7", base: "၇", shift: "ရ" },
    { code: "Digit8", label: "8", base: "၈", shift: "*" },
    { code: "Digit9", label: "9", base: "၉", shift: "(" },
    { code: "Digit0", label: "0", base: "၀", shift: ")" },
    { code: "Minus", label: "-", base: "-", shift: "_" },
    { code: "Equal", label: "=", base: "=", shift: "+" },
    { code: "Backspace", label: "⌫", base: "", shift: "", width: 2, special: true },
  ],
  [
    { code: "Tab", label: "Tab", base: "", shift: "", width: 1.5, special: true },
    { code: "KeyQ", label: "Q", base: "ဆ", shift: "ဈ" },
    { code: "KeyW", label: "W", base: "တ", shift: "ဝ" },
    { code: "KeyE", label: "E", base: "န", shift: "ဣ" },
    { code: "KeyR", label: "R", base: "မ", shift: "၎" },
    { code: "KeyT", label: "T", base: "အ", shift: "ဤ" },
    { code: "KeyY", label: "Y", base: "ပ", shift: "၌" },
    { code: "KeyU", label: "U", base: "က", shift: "ဥ" },
    { code: "KeyI", label: "I", base: "င", shift: "၍" },
    { code: "KeyO", label: "O", base: "သ", shift: "ဿ" },
    { code: "KeyP", label: "P", base: "စ", shift: "ဏ" },
    { code: "BracketLeft", label: "[", base: "ဟ", shift: "ဧ" },
    { code: "BracketRight", label: "]", base: "ဩ", shift: "ဪ" },
    { code: "Backslash", label: "\\", base: "၏", shift: "\\", width: 1.5 },
  ],
  [
    { code: "CapsLock", label: "Caps", base: "", shift: "", width: 1.8, special: true },
    { code: "KeyA", label: "A", base: "ေ", shift: "ဗ" },
    { code: "KeyS", label: "S", base: "ျ", shift: "ှ" },
    { code: "KeyD", label: "D", base: "ိ", shift: "ီ" },
    { code: "KeyF", label: "F", base: "်", shift: "္" },
    { code: "KeyG", label: "G", base: "ါ", shift: "ွ" },
    { code: "KeyH", label: "H", base: "့", shift: "ံ" },
    { code: "KeyJ", label: "J", base: "ြ", shift: "ဲ" },
    { code: "KeyK", label: "K", base: "ု", shift: "ဒ" },
    { code: "KeyL", label: "L", base: "ူ", shift: "ဓ" },
    { code: "Semicolon", label: ";", base: "း", shift: "ဂ" },
    { code: "Quote", label: "'", base: "'", shift: '"' },
    { code: "Enter", label: "Enter", base: "", shift: "", width: 2.2, special: true },
  ],
  [
    { code: "ShiftLeft", label: "Shift", base: "", shift: "", width: 2.4, special: true },
    { code: "KeyZ", label: "Z", base: "ဖ", shift: "ဇ" },
    { code: "KeyX", label: "X", base: "ထ", shift: "ဌ" },
    { code: "KeyC", label: "C", base: "ခ", shift: "ဃ" },
    { code: "KeyV", label: "V", base: "လ", shift: "ဠ" },
    { code: "KeyB", label: "B", base: "ဘ", shift: "ယ" },
    { code: "KeyN", label: "N", base: "ည", shift: "ဉ" },
    { code: "KeyM", label: "M", base: "ာ", shift: "ဦ" },
    { code: "Comma", label: ",", base: ",", shift: "၊" },
    { code: "Period", label: ".", base: ".", shift: "။" },
    { code: "Slash", label: "/", base: "/", shift: "?" },
    { code: "ShiftRight", label: "Shift", base: "", shift: "", width: 2.4, special: true },
  ],
  [
    { code: "Space", label: "Space", base: " ", shift: " ", width: 8, special: true },
  ],
];

// Which base chars belong to which finger hint group (for coloring) - mirrors "ေျိ်ြုူး"
export const FINGER_HINT_CHARS = new Set(["ေ", "ျ", "ိ", "်", "ြ", "ု", "ူ", "း"]);

export function keyForChar(c: string): { code: string; shift: "" | "l_shift" | "r_shift" } | null {
  const shift = needShift(c);
  for (const row of KEY_ROWS) {
    for (const key of row) {
      if (shift) {
        if (key.shift === c) return { code: key.code, shift };
      } else {
        if (key.base === c) return { code: key.code, shift: "" };
      }
    }
  }
  // space
  if (c === " ") return { code: "Space", shift: "" };
  return null;
}
