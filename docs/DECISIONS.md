# Decisions

> Historical decision log from the first build. Current content and
> implementation decisions are recorded in
> [`TECHSTUFF_IMPLEMENTATION_REPORT.md`](../TECHSTUFF_IMPLEMENTATION_REPORT.md).

| Date | Decision | Why | Alternative rejected |
|------|----------|-----|----------------------|
| 2026-11-29 | Greenfield Vite+React+TS SPA in empty repo | Repo was empty; prompt says keep existing framework (none existed). Vite SPA fits immersive single-page canvas experience and static deploy. | Next.js - unnecessary SSR complexity for a canvas-heavy single page; no existing Next app to preserve. |
| 2026-11-29 | React 19 + R3F v9 + drei v10 + postprocessing v3 | Matches scaffold; current ecosystem compatibility. | React 18 + R3F v8 - would require downgrading scaffold; no benefit. |
| 2026-11-29 | Tailwind v4 via `@tailwindcss/vite` + CSS variables in `tokens.css` | Fast utility styling; tokens remain source of truth in CSS vars and mirrored in Tailwind theme. | Plain CSS only - slower for layout iteration; Tailwind acceptable if tokens centralized. |
| 2026-11-29 | Zustand for shared transient UI state | Small store, avoids prop drilling; scroll progress kept in refs/transient to avoid per-frame React state. | Context only - workable but Zustand simplifies transient updates. |
| 2026-11-29 | Lenis for scroll smoothing, integrated with GSAP ticker/ScrollTrigger | Prompt requests Lenis if it integrates cleanly; single scroll source of truth. | Native scroll only - acceptable fallback if Lenis causes issues. |
| 2026-11-29 | Web Audio API for synthesized sound | No external audio assets, small footprint, full control. | Howler - unnecessary dependency for simple synth. |
| 2026-11-29 | Content/contact as config with env overrides; unverified email flagged | Prompt forbids invented/placeholder contact facts. Will render configured email and flag as unverified in report. | Hard-code placeholder email - explicitly forbidden. |
| 2026-11-29 | `--muted` lightened to `#9AA7B2` for text use | Improve contrast on `--void`/`--obsidian` while preserving the cool glacial tone; verify with axe/contrast checks. | Keep #89949E everywhere - risk failing AA for small text. |
| 2026-11-29 | Preloader completes on first R3F frame + timeout/failure fallback | Real readiness signal over fake timers; 10s timeout prevents trap. | Pure timer-based preloader - forbidden by prompt. |
| 2026-11-29 | Artifact 3D click + HTML inspect buttons both open inspection | Canvas interaction for pointer users, HTML buttons for keyboard/screen readers. | Canvas-only inspection - inaccessible. |
| 2026-11-29 | Added 06 Studio as normal-flow HTML section after 3D scroll spacer | Satisfies 0.5F: informative, crawlable content readable without canvas; reachable from Index/footer. | Put Studio inside 3D stage map - would complicate camera/scroll and reduce readability. |
| 2026-11-29 | Included "Founded 2022, Freetown, Sierra Leone" as config facts flagged pending owner verification | Prompt 0.5A/F references these facts; included transparently in content.ts and flagged in report, not presented as independently verified. | Omit facts - misses prompt requirement; invent unflagged facts - forbidden. |
| 2026-11-29 | HUD diet: mobile shows brand+Index+progress rail only; telemetry hidden during inspection | Satisfies 0.5E and keeps HUD from competing with content/touch UI. | Keep full HUD on mobile - clutter and overlap risk. |
| 2026-11-29 | Pivoted to v3 official organization site with react-router routes and non-WebGL org pages | Prompt v3 requires real routes, crawlable org pages, and 3D only on home. | Keep single-page only - fails IA/SEO/official-site requirements. |
| 2026-11-29 | Omitted Team/News/Partners routes until verified content exists | No fabrication rule; CONTENT_GAPS tracks missing items. | Ship placeholder pages - forbidden. |
| 2026-11-29 | UI polish pass: added panel/btn primitives, refined home stage CTAs and org page hierarchy | "Improve the UI" request; improves clarity and consistency while preserving 0.5 text budgets, HUD diet, and no-fabrication rules. | Large visual redesign - risk of regressions and scope creep. |
