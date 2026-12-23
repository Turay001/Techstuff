# TECHSTUFF_ANIMATION_CLEANUP

**Date:** 2026-12-14

## Removed/reduced
| Area | Before | After | Reason |
|---|---|---|---|
| Service/AI icons | Continuous infinite loops on all icons | Animate only on hover/focus-within | Reduced distraction; motion now purposeful |
| Impact composition | SMIL moving pulse dots on connectors | Static connector nodes | Cleaner, less demo-like |
| Geometric background/composition | Continuous spin/float classes | Static geometry (no spin/float animation) | Preserve structure over motion |
| Hero orbit/pulse | Faster orbit + pulsing scale | Slower orbit, no pulse animation | Calmer hero, one restrained centerpiece feel |
| Back-to-top | Smooth scroll always | Smooth only when no reduced-motion preference | Accessibility |

## Kept (intentional)
- Hero entrance stagger (short, once).
- Scroll reveal (once, subtle).
- Button/card hover transitions.
- Interactive tech canvas is lazy, pauses offscreen, and respects reduced motion.

## Result
- Fewer simultaneous motions.
- Better readability and hierarchy.
- Static design still communicates without animation.
