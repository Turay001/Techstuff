# PERFORMANCE_REPORT

**Date:** 2026-12-14  
**Scope:** Local build/perf-safety review for creative-foundation changes (no production deploy).

## Baseline / evidence
- Build command: `npm run build` (includes `tsc -b && vite build` + SEO postbuild) — **PASS**.
- Previous build (before this pass): built in 1.53s.
- Current build (after this pass): built in 1.61s.

## Bundle observations (from Vite build output)
- Main app chunk: `dist/assets/main-C5BERX-P.js` **107.17 kB** (gzip 32.46 kB) — small increase vs prior 106.59 kB due to lazy hero canvas wiring.
- New lazy chunk: `dist/assets/InteractiveTechCanvas-BxP9h9ci.js` **3.52 kB** (gzip 1.73 kB).
- Large pre-existing chunks unchanged materially: `jsx-runtime-C-Zk04bR.js` ~219.42 kB gzip 68.65 kB, `AuthPage` ~168.18 kB gzip 50.59 kB.
- Below-fold home sections remain lazy-loaded (`HomeSections.tsx`).

## Performance actions taken
- Added interactive canvas as **lazy-loaded** component (`React.lazy` + `Suspense`) so it is not required for initial HTML/content.
- Canvas uses **DPR cap (<=2)**, small node count (28), pauses when offscreen (`IntersectionObserver`), and stops RAF when hidden.
- Respects **`prefers-reduced-motion`** (static draw, no animation loop).
- No new runtime dependencies added.
- Preserved local fonts + `font-display: swap` + preload.
- Kept existing lazy route/section code splitting.

## Performance risks / regressions
- Canvas adds minor runtime work on capable devices; mitigated by pause/offscreen/reduced-motion/static fallback.
- No Lighthouse/field CWV run in this pass (no browser performance trace captured).  
- Real 3D (Three/Rapier) was **not** added to avoid bundle/GPU regression risk.

## Recommendations (next)
1. Run Lighthouse mobile/desktop on built preview for LCP/INP/CLS.
2. Add WebGL capability + FPS guard before any R3F/Rapier scene.
3. Compress/serve any future video as WebM/MP4 with poster and `preload="metadata"`.
4. Consider manual chunking/vendor audit for `jsx-runtime`/large deps.

## Verdict
**CONDITIONAL GO** — no heavy deps added; creative accent is lazy and guarded. Full CWV validation still needed.
