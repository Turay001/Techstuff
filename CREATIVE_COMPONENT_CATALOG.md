# CREATIVE_COMPONENT_CATALOG

**Date:** 2026-12-14

## Implemented (foundation)

| Component | Path | Purpose | Props | Responsive / a11y / perf | Fallback |
|---|---|---|---|---|---|
| `Reveal` (existing) | `src/components/ui/Reveal.tsx` | Scroll-triggered reveal | `children`, `className`, `delay` | Uses IntersectionObserver; respects `prefers-reduced-motion`; disconnects observer | Renders visible when reduced motion |
| `MotionSection` | `src/components/motion/MotionSection.tsx` | Reusable motion wrapper | `children`, `className`, `delay`, `as` | Delegates to `Reveal`; semantic tag option | Same as Reveal |
| `AnimatedText` | `src/components/motion/AnimatedText.tsx` | Cinematic word stagger for headlines | `text`, `className`, `stagger`, `as` | CSS-only animation; reduced-motion disables animation via CSS | Plain readable text |
| `FloatingElements` | `src/components/motion/FloatingElements.tsx` | Decorative ambient accents | `className`, `count` | `aria-hidden`, pointer-events none, CSS only | Hidden by reduced-motion/normal flow harmless |
| `InteractiveTechCanvas` | `src/components/creative/InteractiveTechCanvas.tsx` | Lightweight interactive tech-network hero accent | `className` | Lazy-loaded, pointer-reactive, pauses offscreen, DPR-capped, cleans RAF/listeners; `aria-hidden` | Static draw for reduced motion; canvas absent = no content loss |
| `Hero` (updated) | `src/components/sections/Hero.tsx` | Homepage hero with cinematic hierarchy + creative accent | n/a | Mobile-first CTAs/type; lazy canvas; existing SVG retained | SVG/static layout remains |

## Planned (not shipped as public incomplete feature)

| Component | Purpose | Key requirements |
|---|---|---|
| `ThreeDHero` | R3F + Rapier interactive scene | Dynamic import, WebGL gate, reduced-motion gate, static poster fallback, dispose GPU resources |
| `InteractiveLogo` | 3D TechStuff logo/object | GLB + optimized textures, lazy, no essential content dependency |
| `ProductShowcase3D` | Product model viewer | Orbit/scroll controls optional, mobile fallback image |
| `PhysicsScene` | Controlled Rapier interactions | Desktop-first, FPS guard, no layout shift |
| `VideoShowcase` | Product/company video player | poster, `preload=metadata`, controls, no autoplay audio, captions |
| `EducationalAnimationPlayer` | Manim-rendered explainers | MP4/WebM sources, transcript/captions, lazy |
| `AudioVisualizer` | User-initiated audio visuals | no autoplay; backend librosa analysis optional |
| `CinematicIntro` | Section intro sequence | CSS/WAAPI only, reduced-motion support |

## Design rules for new components
- Must not block core content.
- Must support `prefers-reduced-motion`.
- Must be lazy-loadable when > small.
- Must clean up timers/RAF/listeners/WebGL resources.
- Must have error/loading/fallback states.
- Must preserve TechStuff tokens and accessible contrast/focus.
