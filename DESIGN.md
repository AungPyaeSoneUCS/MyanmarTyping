# Diagram Design — Editorial Skin for Myanmar Typing Tutor

## Overview

The app UI follows the **Diagram Design** editorial system: paper-like surfaces, hairline rules, one warm accent, small radii, no shadows, and a deliberate serif / sans / mono type split.

- Design source: `diagram-design/skills/diagram-design` (MIT).
- Installed OpenCode skill: `.opencode/skills/diagram-design/`.
- The shipped default skin is used intentionally. Customize it later by editing the token tables or running the skill's onboarding flow.

## Principles

1. **Delete before adding.** Keep chrome low and let the typing content lead.
2. **One accent.** Burnt tangerine marks the focal action, errors, and the current position. Everything else is paper, ink, or muted slate.
3. **Borders, not shadows.** Hairline `rule` borders separate surfaces. No `box-shadow` anywhere.
4. **Small radii.** Use 4px for tags and compact controls, 6px for cards and buttons, 8px for containers.
5. **4px grid.** Structural spacing and control sizes stay on a 4px grid.
6. **Three type registers.** Serif for page titles, sans for UI text, mono for technical metadata.

## Color Tokens

| Role | Purpose | Light | Dark |
|---|---|---|---|
| `paper` | Page background | `#f5f5f5` | `#2d3142` |
| `paper-2` | Secondary fill / inset area | `#ececec` | `#393e53` |
| `card` | Card lift above paper | `#ffffff` | `#393e53` |
| `ink` | Primary text and strokes | `#2d3142` | `#f5f5f5` |
| `ink-strong` | Text on warm accent fills | `#111111` | `#111111` |
| `muted` | Secondary text | `#4f5d75` | `#bfc0c0` |
| `soft` | Labels and tertiary text | `#5a6580` | `#949eb2` |
| `rule` | Hairline borders | `rgba(45,49,66,0.12)` | `rgba(245,245,245,0.12)` |
| `rule-solid` | Stronger borders / baselines | `#bfc0c0` | `rgba(191,192,192,0.25)` |
| `ink-tint` | Quiet pressed / cursor fill | `rgba(45,49,66,0.06)` | `rgba(245,245,245,0.08)` |
| `accent` | Focal action, error, current position | `#bf4520` | `#f08a59` |
| `accent-tint` | Accent-bordered fill | `rgba(191,69,32,0.08)` | `rgba(240,138,89,0.10)` |
| `on-accent` | Text on solid accent buttons | `#ffffff` | `#111111` |
| `link` | Inline navigation links, Shift hint | `#2e5aa8` | `#739fdf` |
| `link-tint` | Quiet link hint fill | `rgba(46,90,168,0.08)` | `rgba(115,159,223,0.10)` |
| `overlay` | Modal scrim | `rgba(45,49,66,0.45)` | `rgba(0,0,0,0.60)` |

**Contrast contract:** body text tokens clear 4.5:1 on their actual surface. Translucent fills are composited before judging contrast. `accent` is limited to one or two focal items per screen.

## Typography

| Role | Family | Size / weight | Use |
|---|---|---|---|
| `title` | Instrument Serif | 28px / 400 | Page H1 |
| `callout` | Instrument Serif italic | 14–15px / 400 | Editorial asides, lesson messages |
| `ui` | Geist | 12–18px / 400–600 | Body, card headings, controls |
| `technical` | Geist Mono | 10–24px / 400–500 | Stats, lesson numbers, key labels, timestamps |
| `eyebrow` | Geist Mono | 10px / 500, tracked `0.18em`, uppercase | Section labels |
| `myanmar` | Noto Sans Myanmar | inherited | All Myanmar lesson text |

Fonts are self-hosted through `next/font/google`, so the app makes no runtime request to Google. Myanmar glyphs fall back to the bundled **Noto Sans Myanmar** while Latin UI text stays in Geist. **JetBrains Mono is deliberately not used.**

The diagram guide uses 7–8px eyebrows; this app uses 10px so labels remain readable at normal browser zoom.

## Layout and Components

- **Navbar:** sticky at the top of the viewport, 56px tall, paper background, one hairline bottom border, small 4px-radius logo. Install, full-screen, and theme controls use 6px radii and collapse to icons on small screens.
- **Full screen:** the navbar control uses the browser Fullscreen API on the document root and reflects the active state (`aria-pressed`), with a safe no-op when the browser rejects the request.
- **Home cards:** four columns on desktop, white card lift on paper, hairline border, 6px radius, no translate or shadow on hover. The first card is the single focal item: `accent-tint` fill with an `accent` border and dot.
- **Stat cards:** compact 6px-radius cards; labels in mono eyebrow style; values in tabular mono. One best-result card may carry the accent.
- **Typing surface:** framed container with an 8px radius and hairline rule; target text in Noto Sans Myanmar; progress bar is a plain 4px bar filled with `accent`.
- **Typing states:** correct text is `ink`; wrong text is `accent` on `accent-tint` with an underline; the current character uses `ink-tint` and an `accent` baseline. Meaning is never carried by color alone.
- **Keyboard:** grey key caps with 4px radii; next key uses `accent-tint` / `accent`; Shift hint uses `link`; finger guide is a quiet `soft` dot; pressed-wrong uses the same accent treatment as an error.
- **Modal:** paper card, hairline border, no shadow, ink scrim; reset actions are quiet bordered buttons.

## Rules Kept From Diagram Design

- No shadows, glows, gradients, or decorative dot textures.
- No `rounded-2xl` / oversized pill shapes.
- No rainbow palette or multi-accent status colors.
- No pure white page background in light mode.
- Serif + sans + mono discipline; mono only for technical content.
- Cards are hairline-bordered lifts, not floating shadow boxes.
- Do not use three identical generic summary cards without a focal difference.

## Diagram-Specific Rules Intentionally Not Applied

The following apply to SVG diagrams, not this web app: SVG viewBox and margin presets, arrow/connector geometry, node width budgets, 9-node / 12-arrow limits, diagram-type routing, import/export pipelines, diagram animation playback, and the SVG `<title>` / `<desc>` artifact contract. Their accessibility *principles* are still respected in the app.

## Customizing

1. Edit the semantic tokens in `src/app/globals.css` (light `:root`, dark `html[data-theme="dark"]`).
2. Keep the contrast contract and the one-accent rule.
3. If using the skill's onboarding flow, update `references/style-guide.md` in the skill profile rather than hardcoding hex values in components.
4. Verify both themes on `/`, `/lesson`, `/practice`, and `/stats` before shipping.
