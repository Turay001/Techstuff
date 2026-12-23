# Homepage Redesign Plan (Cards & Carousel)

## Stack / context
- Vite + React + TypeScript + Tailwind v4 + custom CSS (`src/index.css`, `src/styles/tokens.css`).
- No carousel/animation library in use; Playwright is installed for verification.
- Brand (repo wins): dark TechStuff palette (`--void` #080a0c, `--frost` #e8eef2, `--cryo` #7ce8ff, `--obsidian` #13181e). Logo/wordmark unchanged.

## Homepage map (current)

| Section | Component | Content | Current issue | Proposed card/treatment | Carousel? |
|---|---|---|---|---|---|
| Hero | `components/sections/Hero.tsx` | Eyebrow, headline, support, CTAs | Strong but can feel tighter/premium in spacing | No card; refine spacing/CTA rhythm | No |
| Why TechStuff | `components/sections/Manifesto.tsx` | Purpose copy + 3 proof points | Points row is plain | Compact info strip with clearer surface rhythm | No (3 items, comparison-friendly) |
| What we do | `components/sections/Artifacts.tsx` | 3 division cards (Services/Products/Academy) | Cards improved but can feel more art-directed | Featured/vertical cards with consistent surface, full-card link, clear footer CTA | No (3 items) |
| Services | `components/sections/Capabilities.tsx` | 6 service cards | 6 cards create a long scan; mobile stacking is heavy | Compact premium service cards (icon/index/status/title/summary/CTA) in a reusable carousel | Yes - 6 items benefit from browseable horizontal flow on small screens; desktop shows multiple slides with controls |
| Products & Academy | `components/sections/HomeProducts.tsx` | 2 product cards + pipeline link + Academy feature panel | Hierarchy a bit mixed | Image-less product cards + quiet pipeline card + featured Academy panel | No (2 products + 1 feature) |
| Contact | `components/sections/Contact.tsx` | CTA/contact links | Fine | Minor spacing consistency only | No |

## Implementation notes
- Add shared tokens (radius/shadow/easing/duration/surface) in `tokens.css`.
- Consolidate card surface styles in `index.css` (`.panel`, `.impact-card`, shared hover/focus/reduced-motion rules).
- Build reusable `src/components/ui/Carousel.tsx` (scroll-snap based, buttons, progress, keyboard, aria labels, pause-safe, reduced-motion safe, no autoplay).
- Use Carousel for Services section; keep other collections as grids.
- Preserve routes/content/data/auth; no new deps.
- Verify with Playwright screenshots (375/430/768/1024/1440), interaction checks, lint/ts/build.
