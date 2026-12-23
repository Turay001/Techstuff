# TECHSTUFF_VISUAL_DESIGN_SYSTEM

## Direction
Premium, modern, technical, editorial. Dark navy base + cyan accent. Big typography + oversized visual counterpart.

## Composition rules
- Giant heading remains primary.
- One oversized centerpiece per major section (when meaningful).
- Cards are entry points: visual + short title + 1 short phrase + CTA.
- Use negative space; avoid filling every area with text.
- Asymmetrical/grid-aware layouts; avoid identical card templates everywhere.

## Geometric language
- Rings, orbit paths, nodes, connecting lines, thin wireframe shapes.
- Slow rotation (22s-36s), gentle float (8s), small pulse motion.
- Color: `rgba(124,232,255,...)` accents on `--void/--obsidian`.

## Components
- `ImpactComposition` (`src/components/visual/ImpactComposition.tsx`) — oversized impact centerpiece.
- `GeometricBackground` (`src/components/visual/GeometricBackground.tsx`) — reusable decorative geometry.
- `InteractiveTechCanvas` (`src/components/creative/InteractiveTechCanvas.tsx`) — lazy interactive network canvas.
- Animated icons (`src/components/animations/icons/AnimatedIcons.tsx`) — concept icons.

## Accessibility/performance
- Decorative visuals `aria-hidden`.
- CTAs have visible labels and 44px min targets.
- Reduced-motion disables CSS/SVG spin/float where supported; canvas becomes static.
- No autoplay audio. No heavy deps. Lazy-load heavy visuals only.
