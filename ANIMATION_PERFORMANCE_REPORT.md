# ANIMATION_PERFORMANCE_REPORT

**Date:** 2026-12-14

## Build evidence
- `npm run build` — PASS (tsc + Vite + SEO postbuild).
- Main chunk: ~107.21 kB gzip 32.50 kB (small delta; no new deps).
- Lazy creative chunk: `InteractiveTechCanvas` ~3.52 kB gzip 1.73 kB.
- Animated icons/illustration are SVG/CSS in normal bundles (small).

## Performance controls
- No animation libraries added.
- SVG/CSS animations (transform/opacity/stroke-dashoffset) avoid layout thrash.
- Interactive canvas lazy-loaded, DPR capped <=2, paused offscreen, RAF cancelled on cleanup.
- Reduced-motion disables icon/canvas/flow loops.
- No autoplay media/audio.

## Checks not run
- Lighthouse mobile/desktop CWV trace.
- Real-device low-end Android test.
- Playwright visual regression screenshots.

## Risk
- Many simultaneous SVG animations can cost CPU on low-end devices; mitigated by simple shapes and reduced-motion support. If needed, add viewport activation to pause icon loops offscreen.

## Verdict
**CONDITIONAL GO** (lightweight, no deps, build passes). Run Lighthouse/real-device QA before claiming CWV gains.
