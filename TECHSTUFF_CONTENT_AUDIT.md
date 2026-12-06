# TechStuff Content Audit

**Prepared:** 3 December 2026  
**Baseline commit:** `e21e3e6` — *feat: polish UI across home and organization pages*  
**Scope:** Public website copy, information architecture, factual claims, calls to action, metadata and content maintainability.

---

## 1. Executive summary

The baseline site had a strong visual identity and a working immersive 3D home experience, but its content model did not yet describe TechStuff as one company with three connected divisions. The same service ideas were repeated across several data files and components, the Academy had no structured course record, the Shop and Projects pages were empty states, and one unverified email address was exposed as a public default.

This audit classifies those findings and records what was changed. It does **not** certify that company facts are legally or commercially verified. Items that TechStuff has not confirmed remain marked as pending in the site or in the [placeholder register](./TECHSTUFF_PLACEHOLDER_REGISTER.md).

---

## 2. Method

1. Reviewed the repository at commit `e21e3e6`, including:
   - `src/App.tsx` route map
   - `src/data/content.ts`, `divisions.ts`, `capabilities.ts`, `artifacts.ts`, `navigation.ts`
   - All page components under `src/pages/`
   - Home sections under `src/components/sections/`
   - `index.html`, `public/sitemap.xml`, `public/robots.txt`
2. Compared the public copy against the confirmed facts available in the repository and the implementation brief.
3. Recorded content gaps, duplication, unverified claims, navigation problems and SEO limitations.
4. Re-audited the rebuilt site with browser-level checks after implementation. Those results are in the [implementation report](./TECHSTUFF_IMPLEMENTATION_REPORT.md).

---

## 3. Baseline technical state

| Item | Baseline |
| --- | --- |
| Framework | React 19.3.1 + Vite 8.4.0 + TypeScript 7 |
| Routing | React Router 7, `BrowserRouter` SPA |
| Styling | Tailwind CSS v4 plus CSS custom properties |
| Home experience | React Three Fiber / Three.js, scroll-driven HUD, preloader, artifact drawer, index overlay, static WebGL fallback |
| Build | `tsc -b && vite build` passed |
| Lint | `oxlint` passed with warnings |
| Deployment | SPA rewrite via `public/_redirects` |
| Content storage | Mixed: `src/data/content.ts`, `divisions.ts`, `capabilities.ts`, `artifacts.ts`, inline page copy |

The visual and 3D architecture was sound. The problem was content structure, factual discipline and information architecture, not the rendering stack.

---

## 4. Baseline route and content inventory

### 4.1 Routes

| Route | Baseline purpose | Content condition |
| --- | --- | --- |
| `/` | Immersive 3D home | Strong visual experience; content organised around build/connect/equip artifact metaphor; no dedicated Products section |
| `/about` | Company story | Mission, vision, values present; factual panels repeated “owner verification pending” language |
| `/divisions` | Six division cards | Overlapped heavily with service content elsewhere |
| `/divisions/:slug` | Division detail | Repeated summaries from `divisions.ts`; no clear conversion path |
| `/projects` | Project portfolio | Honest empty state; no portfolio structure or work-type content |
| `/academy` | Training overview | Generic training copy; no course records, dates, fees, payment or registration path |
| `/shop` | Retail | Honest empty state; no product records or product status model |
| `/contact` | Contact | Email-only; no form; unverified email fallback exposed |
| `/faq` | Questions | Short list; did not explain division or Academy structure |
| `/privacy`, `/terms`, `/accessibility` | Legal/accessibility | Present but basic; needed review against current functionality |
| `*` | 404 | Present |

### 4.2 Division slugs

`software-development`, `networking-it-infrastructure`, `hardware-repair`, `technical-training`, `creative-design`, `retail`.

The division model mixed services, education and retail in one flat list. It did not match the intended corporate structure of **Services / Products / Academy**.

---

## 5. Findings

Severity is judged by public risk, not engineering effort.

### Critical

| ID | Finding | Evidence | Risk |
| --- | --- | --- | --- |
| C-01 | An unverified email address was exposed as the default contact | `src/data/content.ts` used `envEmail || 'hello@techstuff.io'`; `/contact` rendered it as the primary contact | Visitors could send enquiries to an address TechStuff does not control or has not confirmed |
| C-02 | Public pages mixed internal verification language with public copy | About panels printed “(owner verification pending)”; Projects pointed readers to `docs/CONTENT_GAPS.md` | Internal workflow leaked into the customer experience and weakened trust |

### High

| ID | Finding | Evidence | Risk |
| --- | --- | --- | --- |
| H-01 | Service content was duplicated across at least four sources | `data/content.ts` (`studio.serviceLines`), `data/divisions.ts`, `data/capabilities.ts`, `data/artifacts.ts`, plus `sections/Studio.tsx` | Copy drift; updating one page did not update the others |
| H-02 | No structured Academy course data | `/academy` said programmes, schedules and intake were pending | The Academy could not publish a real course, fee, deadline, payment method or registration link |
| H-03 | No product model | `/shop` was a single empty state; `retail` was a division with no products | Products could not be described, statused or linked individually |
| H-04 | No portfolio model | `/projects` was an empty state | Verified work had no route or schema to be added without redesign |
| H-05 | Homepage narrative stopped at services | Home showed artifacts, capabilities and contact, but no product or Academy pathway | The three-division story was not visible on the most important page |
| H-06 | Contact depended on email alone | `/contact` had no form and no verified phone channel | High-friction conversion, especially for mobile users |

### Medium

| ID | Finding | Evidence | Risk |
| --- | --- | --- | --- |
| M-01 | Route names described an earlier organisation model | `/divisions`, `/projects`, `/shop` | Navigation did not match the Services / Products / Academy structure |
| M-02 | Per-route SEO was incomplete | `PageShell` updated only `document.title` and `meta[name=description]`; no canonical, Open Graph or Twitter updates per route | Weak sharing previews and ambiguous canonical signals |
| M-03 | Global metadata was generic | `index.html` described “Engineering-driven technology” but not Sierra Leone, services, products or Academy | Lower relevance for local search and social sharing |
| M-04 | Sitemap reflected old routes | `public/sitemap.xml` listed divisions, projects and shop | Crawlers would be pointed at redirects and retired URLs |
| M-05 | No social preview image | No `og:image` asset or metadata | Shared links had no visual card |
| M-06 | Contact facts were inconsistent | About said “owner verification pending”; FAQ stated Freetown/2022/UNIMTECH; contact omitted a confirmed phone | Visitors received mixed confidence signals |
| M-07 | Academy page had no payment or registration disclosure | Only “contact us” | Interested learners could not act on a confirmed course |
| M-08 | Retail language implied availability | Division described “technology products and retail offerings” without stock or status | Risk of implying products were available when they were not |

### Low

| ID | Finding | Evidence | Risk |
| --- | --- | --- | --- |
| L-01 | Small mono labels and links are visually consistent but often below 24px in height | Header/footer navigation measured at 15–20px high on mobile | WCAG 2.5.8 target-size risk; spacing mitigates but does not fully resolve |
| L-02 | 3D home is intentionally non-standard | Custom cursor, scroll rig and artifact drawer | Users who prefer standard navigation need an obvious alternative; the `[ STANDARD SITE ]` link exists but is visually quiet |
| L-03 | Legal pages were generic | Privacy/Terms/Accessibility | Owner/legal review still required |

---

## 6. Content gaps at baseline

| Area | Missing or unverified content |
| --- | --- |
| Company | Confirmed legal/registration details, office address, official email, public domain, social profiles |
| Team | Roles, biographies, photographs and profile links for named founders; confirmation of team size |
| Services | Confirmed availability, delivery scope and pricing |
| Products | Status, confirmed features, pricing, launch dates, URLs, logos and cover images |
| Portfolio | Verified case studies, clients, outcomes and testimonials |
| Academy | Course schedule, venue, session times, batch seats, certificates/assessment, payment verification process |
| Partnerships | Specific partnership terms, eligibility and approval process |
| Trust | Certifications, awards, client logos, statistics — none were evidenced |

No invented clients, testimonials, prices, certification claims or performance statistics were added during this work.

---

## 7. What was preserved

- The React/Vite/TypeScript stack and SPA routing convention.
- The R3F 3D home experience, including preloader, HUD, index overlay, artifact drawer, camera rig, custom cursor and static fallback.
- The existing visual language: Syne display type, Space Mono labels, dark “frost” palette, panel and grid treatments.
- The existing deployment rewrite for SPA routes.
- Existing public service scope and the confirmed company origin/founding facts already in the repository.

---

## 8. Audit conclusion

The baseline site was visually distinctive but content-fragmented. The highest-risk issue was the unverified public email; the highest-leverage issue was the absence of a single content model for company facts, services, products and Academy courses.

The rebuild addresses those issues by:

- centralising editable content under `src/content/`;
- replacing the old division/shop/projects routes with Services, Products, Portfolio and Partnerships;
- adding honest public fallbacks instead of internal placeholder language;
- giving the Academy a fully editable course record, including confirmed fee, deadline, start date, payment method and registration URL;
- making forms hand off to WhatsApp or email unless a real endpoint is configured;
- adding per-route metadata, a new sitemap, robots handling and a branded social preview image.

Residual gaps are tracked in [TECHSTUFF_PLACEHOLDER_REGISTER.md](./TECHSTUFF_PLACEHOLDER_REGISTER.md).
