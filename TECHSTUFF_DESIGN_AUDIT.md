# TECHSTUFF_DESIGN_AUDIT

**Date:** 2026-12-14  
**Scope:** Homepage, services, AI Agent Factory pages, shared layout/nav/footer. Local code audit + prior build checks.

## What felt disorganized / over-animated
1. **Too many continuous animations:** hero orbit/pulse, icon loops, geometric spins/floats, SMIL pulse dots in impact composition.
2. **Competing motion:** multiple animated elements could run at once in one viewport (hero + icons + section visuals).
3. **Inconsistent card density:** some cards were text-heavy (Artifacts previously had image + long description + bullets + tags), others minimal.
4. **Repeated information:** homepage impact cards duplicated destination-page details.
5. **Visual hierarchy pressure:** giant heading was strong but supporting visuals/cards competed rather than supporting.
6. **Mixed visual treatments:** hardcoded dark RGBA values in some areas (partly fixed earlier) and different card compositions.

## What was fixed in this refinement
- Removed continuous icon looping; icons animate only on hover/focus.
- Removed SMIL moving pulse dots from Impact composition; replaced with static nodes.
- Removed continuous geometric spin/float animations.
- Slowed hero orbit and removed pulse animation (static opacity).
- Kept one strong static visual centerpiece for “Three ways we create impact”.
- Simplified impact cards to visual + title + one phrase + CTA.
- Preserved routes/auth/AI Factory/backend behavior.

## Remaining issues
- Some non-home pages still need the same visual cleanup pass.
- Real breakpoint screenshot QA not run in this session.
- Lint warnings pre-exist in unrelated files (`os-masterclass/main.jsx`, `src/components/admin/AdminAuth.tsx`).
- Production `/api/*` routing mismatch remains (separate Phase 6 issue).
