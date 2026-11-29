# Decisions

| Date | Decision | Why | Alternative rejected |
|------|----------|-----|----------------------|
| 2026-11-29 | Greenfield Vite+React+TS SPA in empty repo | Repo was empty; prompt says keep existing framework (none existed). Vite SPA fits immersive single-page canvas experience and static deploy. | Next.js - unnecessary SSR complexity for a canvas-heavy single page; no existing Next app to preserve. |
| 2026-11-29 | React 19 + R3F v9 + drei v10 + postprocessing v3 | Matches scaffold; current ecosystem compatibility. | React 18 + R3F v8 - would require downgrading scaffold; no benefit. |
| 2026-11-29 | Tailwind v4 via `@tailwindcss/vite` + CSS variables in `tokens.css` | Fast utility styling; tokens remain source of truth in CSS vars and mirrored in Tailwind theme. | Plain CSS only - slower for layout iteration; Tailwind acceptable if tokens centralized. |
| 2026-11-29 | Zustand for shared transient UI state | Small store, avoids prop drilling; scroll progress kept in refs/transient to avoid per-frame React state. | Context only - workable but Zustand simplifies transient updates. |
| 2026-11-29 | Lenis for scroll smoothing, integrated with GSAP ticker/ScrollTrigger | Prompt requests Lenis if it integrates cleanly; single scroll source of truth. | Native scroll only - acceptable fallback if Lenis causes issues. |
| 2026-11-29 | Web Audio API for synthesized sound | No external audio assets, small footprint, full control. | Howler - unnecessary dependency for simple synth. |
| 2026-11-29 | Content/contact as config with env overrides; unverified email flagged | Prompt forbids invented/placeholder contact facts. Will render configured email and flag as unverified in report. | Hard-code placeholder email - explicitly forbidden. |
| 2026-11-29 | `--muted` lightened for text on dark backgrounds if needed | WCAG AA compliance over exact token aesthetic; will record measured contrast. | Keep #89949E everywhere - may fail AA for small text. |
