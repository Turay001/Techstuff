# Audit

> Historical record from the first build (2026-11-29). See
> [`TECHSTUFF_CONTENT_AUDIT.md`](../TECHSTUFF_CONTENT_AUDIT.md) for the current
> audit of the three-division corporate content.

## Environment
- Date: 2026-11-29
- OS: win32
- Node: v26.13.1
- npm: 11.20.0
- pnpm: 12.21.0
- Git repo: no (initialized during Phase 1)

## Framework / Tooling
- Framework: React 19.3.1 (Vite SPA, not Next.js)
- Bundler: Vite 8.4.0 (`@vitejs/plugin-react` 6.3.0)
- Language: TypeScript ~7.0.2, strict-ish app tsconfig (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`; `strict` not explicitly set but template defaults; will enable `strict`).
- Package manager: npm (package-lock.json)
- Lint: oxlint 1.94.0
- Styling: plain CSS in scaffold; Tailwind v4 + `@tailwindcss/vite` added during implementation.
- Deployment target: not configured (static SPA build output `dist/`); assume static hosting.

## Routes / Structure
- Single route SPA. `index.html` -> `src/main.tsx` -> `src/App.tsx`.
- No router, no layouts, no server rendering.

## Existing Functionality to Preserve
- None beyond the Vite template placeholder. Template content will be replaced by the TechStuff experience.
- No forms, integrations, analytics, SEO tags beyond basic title, sitemap, or existing routes.

## Dependencies (scaffold + added)
- react 19.3.1, react-dom 19.3.1
- three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (R3F v9 ecosystem, React 19 compatible)
- gsap, lenis, zustand
- tailwindcss, @tailwindcss/vite, @types/three
- No duplicate `three` observed after install (`npm ls three` to confirm during validation).

## Baseline Measurements (Vite template, pre-implementation)
- Production build: PASS
- `dist/assets/index-C1aSjDV5.js`: 221.92 kB / gzip 69.16 kB (template React app; will be replaced)
- `dist/assets/index-D64VDMd1.css`: 4.10 kB / gzip 1.47 kB
- Lighthouse mobile/desktop: NOT VERIFIED (no browser automation baseline captured before replacement; template is not the product).

## Risks / Notes
- React 19 + R3F v9/drei v10/postprocessing v3: verify peer compatibility during install/build.
- Vite 8 is new; monitor plugin compatibility.
- No existing brand assets/fonts; self-hosted fonts to be added.
- No verified TechStuff contact/social/project facts provided; content will be config-driven and flagged.
