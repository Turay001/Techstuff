# TECHSTUFF Landing Page UX Upgrade (v2) — Plan

## Audit (before)

- **Stack:** Vite 8 + React 19 + TypeScript + Tailwind v4 + React Router 7. Static SPA with Express API server (separate). Fonts: Syne (display), Space Mono (mono), system sans body.
- **Brand (current):** Dark void/cyan palette (`--void: #080a0c`, `--cryo: #7ce8ff`). No serif. Sharp 2px radii. Technical/terminal aesthetic.
- **Homepage sections:** Hero (canvas + SVG visual, terminal-style CTAs) → Manifesto (why) → Artifacts (3 division cards) → Capabilities (services carousel) → HomeProducts (product cards + academy aside) → Contact.
- **Nav:** 7 items + dropdowns (About, Services, Products, Academy, Portfolio, Partnerships, Contact) + Sign in/Get started + Start a project + theme toggle. Busy.
- **Issues (5-second test):** Tagline and offer are present but the hero is visually technical/abstract and the primary action competes with 3 CTAs. Service categories are not scannable at a glance. No trust/proof rhythm, no FAQ on home, no clear "how we work" path. Cards feel uniform. The cyan palette doesn't match the requested Champagne Gold / Deep Plum brand direction.

## Section plan

| Section | Problem | Fix |
|---|---|---|
| Tokens/CSS | Cyan/void palette, sharp radii, no serif, terminal buttons | Re-map to Deep Plum + Champagne Gold brand tokens, add pill radii/shadows, add Instrument Serif (Google, display/accent only), new pill button styles, keep Syne for display/body where appropriate |
| Header | 7 nav items, crowded, square CTAs | Compact sticky header: 5 nav items (Services, Products, Academy, Portfolio, About), logo left, one gold pill CTA "Start a project" right, mobile drawer with large tap targets, blur/solid on scroll, legible over dark/light |
| Hero | Abstract canvas, 3 competing CTAs, no service scan | Dark plum + faint gold radial glow. Pill eyebrow. Bold headline with gold italic serif accent ("Real Impact."). One sub-line. Primary glossy gold pill CTA (arrow chip) + secondary outlined pill. Fanned row of 5 real service cards (tilted, muted tinted panels, original line illustration, serif title, one-line desc). Hover straighten/lift; mobile swipe row. No fake search bar. |
| "What we do" services grid | Carousel hides services; uniform cards | 3+1 wrapping grid of service cards with top visual area (original SVG illustration over faint contour pattern in a window frame), serif title, muted desc, thin border, ~16px radius. Hover lift + gold border glow. Real content from services. |
| Feature split (light) | No product/work proof layout | Light #F2F0F3 section: left window-framed mockup composition (original SVG "project/work" mockup) with floating gold pill caption; right eyebrow + headline with gold serif accent + 4 feature points with tinted rounded-square icon chips. Uses real TechStuff capabilities (real copy). |
| Why TECHSTUFF | Manifesto is text-heavy | 4 short trust claims in a clean grid on dark plum (real, factual: founded 2022 in SL, practical end-to-end delivery, built for local realities, services+products+education under one roof). |
| How we work | Missing | Numbered 01-04 steps (Discover, Design, Build, Support) — factual process framing, no invented metrics. |
| Featured work / Products | Mixed section | Keep products + academy teaser but restyle as media-led cards with consistent system. Use real product data. |
| FAQ | Only on /faq page | Add home FAQ accordion with 6-8 real questions from faq.ts content. Accessible, keyboard-operable. |
| Closing CTA band | Contact section is plain | Near-black plum with faint gold radial glow, centered eyebrow pill, headline with gold serif accent, primary + secondary pill CTAs, small contact links, large faded TECHSTUFF wordmark at bottom. |
| Footer | Fine but off-brand | Grouped links, official contacts only, tagline, large faded wordmark treatment, gold/plum styling. |

## Sections skipped (with reason)
- **Stat strip:** no fully confirmed public numbers safe to parade as stats (team size not confirmed; prices not published). Avoid invented/fragile claims.
- **Pricing/packages:** no real prices exist; will use "Request a quote" CTA.
- **Ask/search pill bar:** no real search function wired; omitting fake input.

## Assets
- Reuse existing logo/wordmark (untouched). Use favicon as-is.
- Create original inline SVG line illustrations for service fan cards and service grid visuals (2px stroke, rounded caps).
- Use existing product/academy content and real contact details.

## Accessibility/motion
- One h1, skip link, visible focus rings, 44px targets, WCAG AA contrast checks.
- prefers-reduced-motion: disable reveals/glow/float; fan cards static.
- Animate only transform/opacity.