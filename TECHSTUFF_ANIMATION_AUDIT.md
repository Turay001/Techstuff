# TECHSTUFF_ANIMATION_AUDIT

**Date:** 2026-12-14  
**Scope:** TechStuff.tech frontend (homepage, services, AI Agent Factory pages, shared layout). No backend/auth/DB changes.

## Areas inspected
- Homepage: Hero, Manifesto, Artifacts, Capabilities, HomeProducts, Contact.
- Navigation/footer: SiteHeader, SiteFooter.
- Services: ServicesPage, service content model.
- AI Agent Factory: AiHomePage, AiMarketplacePage, AiDashboard/Create/Builds (structure), aiApi.
- Existing motion system: `Reveal`, hero CSS animations, token system.

## Findings

| Area | Before | Opportunity | Action taken |
|---|---|---|---|
| Hero | Static SVG visual + text only | Add subtle interactive tech visual + cinematic feel | Added lazy `InteractiveTechCanvas` (previous pass), kept SVG fallback |
| Services (home + page) | Text cards, no visual concept cues | Service-specific animated concept icons | Added animated SVG icon system and mapped icons to all 6 services |
| AI Agent Factory home | Text-only 3-step cards | Visual workflow explanation | Added `AgentWorkflowIllustration` + animated step icons (Describe/Build/Deploy) |
| Navigation/cards | Minimal motion | Micro-interactions already present | Preserved existing hover/focus/reveal behavior |
| Static iconography | No reusable animated icon library | Reusable icon set | Created 9 animated SVG icons (code, AI, automation, network, cloud, database, repair, security, chat) |
| Reduced motion | Partially supported | Ensure new animations honor it | Added reduced-motion CSS rules for icon/canvas/word animations |
| Performance | Risk of heavy animation libs | Keep lightweight | SVG/CSS/canvas only; no new dependencies; lazy canvas |

## Highest-impact placements (implemented)
1. **Homepage Services section** (`Capabilities.tsx`) — animated service icons.
2. **Services page** (`ServicesPage.tsx`) — same icon language for consistency.
3. **AI Agent Factory home** (`AiHomePage.tsx`) — workflow illustration + step icons.
4. **Hero** — interactive tech canvas (lightweight, lazy).

## Remaining opportunities (not yet implemented)
- Service detail pages: per-service concept illustration blocks.
- AI Marketplace: category-specific icons.
- AI Dashboard/Build detail: status/monitoring micro-visuals.
- About/Portfolio: process timeline illustration.
- 3D GLB/Rapier object (desktop-only, lazy) for hero/product showcase (needs asset + perf gate).
- Manim/Remotion produced explainer videos (requires production pipeline).
