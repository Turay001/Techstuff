# TECHSTUFF_DESIGN_SYSTEM

## Brand/colors (preserve)
- Dark navy base: `--void #080a0c` (existing) / product direction includes #080E1A/#0D1526 tones in visuals.
- Surface: `--obsidian`.
- Text: `--frost`, muted `--muted`.
- Accent: `--cryo` (cyan) used sparingly for focus/labels/lines.
- No new per-section accent palettes.

## Typography
- Display: Syne (headings/hero).
- Mono/labels: Space Mono.
- Body: system sans.
- Hero: clamp-based, large but readable.
- Section headings: `clamp(2.2rem,5vw,4.6rem)` pattern.
- Body: 14–16px, relaxed line-height.

## Spacing/layout
- Section padding: `px-5/6 md:px-12 lg:px-20`, `py-20 md:py-28`.
- Container: `max-w-7xl`.
- Grids: 12-column for major compositions; simple 2/3-col where needed.
- Cards: consistent border `var(--ice-line)`, padding 24–28px, small radius.

## Components
- Buttons: `.btn-primary`, `.btn-secondary` (44px min height, clear focus-visible).
- Cards: `.panel` / `.impact-card` / `.interactive-card`.
- Icons: SVG concept icons, hover/focus animation only.
- Visual centerpiece: one per section max.

## Animation rules (restrained)
- Hover/focus: 150–220ms.
- Entrance reveals: 420ms, once.
- No continuous decorative loops by default.
- One major animated centerpiece max per section; prefer static or very slow.
- Respect `prefers-reduced-motion`.
- Page must look complete with animations disabled.
