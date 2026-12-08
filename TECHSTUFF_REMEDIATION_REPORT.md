# TechStuff Audit Remediation Report

**Date:** 8 December 2026  
**Branch:** `fix/audit-remediation` (based on `main` at `80487e1`, merged into `main` for production)  
**Status:** Remediation implemented, committed, pushed and locally verified. Production deployment and the Render host routing change are tracked in section 9.1.  
**Scope:** Conversion readiness, editorial credibility, performance, WCAG 2.2 AA, responsive behaviour, SEO and production routing for the TechStuff website and the OS MasterClass registration portal.

---

## 1. Summary

The branch now passes the local remediation gates:

- **Accessibility:** 0 axe violations (0 serious, 0 critical) across all 29 audited routes, including the portal. All forms expose `required` / `aria-required`, announced error summaries and focus-to-first-error.
- **Responsive:** 29 routes × 7 widths (320–1920 px) produced 0 horizontal-scroll failures and 0 load failures. Primary navigation and the 44 px CTA are reachable at 375 px on all 28 site routes; the standalone portal uses its own utility navigation.
- **Performance (local, throttled):** homepage LCP **1.44 s**, portal LCP **1.48 s** on Slow 4G with CPU 4× throttling (repeated runs: 1.32–1.44 s and 1.48–1.64 s). Initial JS is **89.7 KB gzip** (home) and **86.8 KB gzip** (portal); initial totals are **99.0 KB** and **96.8 KB**, both under their budgets.
- **SEO:** every indexable route has one canonical, one `<h1>`, one managed JSON-LD `@graph`, a title ≤ 60 characters and a description of 120–160 characters. The sitemap contains 21 complete indexable pages and no `noindex` leaks.
- **Honesty:** internal language (“to be confirmed”, “awaiting confirmation”, “owner review”, “TBD”, mojibake and empty parentheses) was removed from public copy. Missing owner facts are omitted or rendered as neutral public copy instead of invented data.
- **Standard-theme homepage:** `/` now uses the same sticky header, `page-bg` main, hero, section stack and footer as every other page. The WebGL scene, navigation HUD, index overlay, artifact drawer, custom cursor and preloader were removed, along with their dependencies.
- **Behaviour preserved:** theme persistence, standard header/mobile menu, native FAQ disclosures, WhatsApp handoff, form validation, portal draft persistence and step gating, Step 7 gating, QR payment content, print styles, honeypot and SPA routing all still work.

Verification gaps are listed in section 12; the main ones are that production 404 behaviour is host-level and cannot be proven with `vite preview`, and no visual screenshot review was performed.

---

## 2. Environment and method

| Item | Value |
| --- | --- |
| Build | `npm run build` — passes (`tsc -b && vite build`) |
| Lint | `npm run lint` — exit 0; 0 errors, 49 warnings (47 in `os-masterclass/main.jsx`, 1 in `SiteHeader.tsx`, 1 in `scripts/test-portal.mjs`) |
| Preview | `vite preview` on `http://localhost:4173` |
| Browsers | Playwright Chromium |
| Accessibility | axe-core 4.14.1, WCAG 2.x tags |
| Performance | Lighthouse-style emulation: 390 × 844, Slow 4G (1.6 Mbps down / 0.75 Mbps up, 150 ms RTT), CPU 4× |
| Responsive | Chromium viewports: 320, 375, 430, 768, 1024, 1366, 1920 px |
| No visual review | Evidence is DOM, computed style, axe and metric based |

The measurement scripts are in `scripts/` (`perf.mjs`, `audit-routes.mjs`, `behavior-test.mjs`, `responsive-test.mjs`, `test-portal.mjs`).

---

## 3. Performance: before and after

### 3.1 Initial payload (gzip)

| Surface | Before | After | Change |
| --- | --- | --- | --- |
| Homepage JS | 163.78 KB (previous build report) | **89.7 KB** (`main` 21.8 + `jsx-runtime` 67.9) | **−45%** |
| Homepage CSS | 8.33 KB | **9.3 KB** | +1.0 KB |
| Homepage initial total | ≈ 172.1 KB | **99.0 KB** | **−42%** |
| Portal JS | Babel-in-browser + CDN Tailwind + full Lucide | **86.8 KB** (`portal` 18.8 + `jsx-runtime` 67.9) | Precompiled |
| Portal CSS | CDN-generated at runtime | **10.0 KB** | Precompiled |
| Portal initial total | n/a | **96.8 KB** | — |
| Deferred 3D Experience | 295.31 KB (deferred chunk) | **Removed** | Chunk and dependencies eliminated |

Budget compliance: homepage initial JS **89.7 KB ≤ 250 KB**; portal initial JS **86.8 KB ≤ 200 KB**. No Tailwind CDN, no in-browser Babel, and no third-party requests on the homepage.

### 3.2 Runtime metrics (final local run)

| Metric | Homepage | Portal | Target |
| --- | --- | --- | --- |
| LCP | **1.44 s** | **1.48 s** | ≤ 2.5 s |
| FCP | 1.44 s | 0.81 s | — |
| CLS | **0.084** | **0.028** | ≤ 0.1 |
| DOMContentLoaded | 1.12 s | 1.23 s | — |
| Script count | 11 | 3 | — |
| Third-party requests | 0 | `script.google.com` (configured Apps Script) | — |

Repeated runs measured homepage LCP **1.32–1.44 s** and portal LCP **1.48–1.64 s**. The homepage CLS is under the 0.1 “good” threshold; the shift comes from lazy-loaded below-fold sections. The portal contacts its configured Apps Script backend; no other third-party origin is requested.

### 3.3 What changed

- Removed the immersive 3D/HUD home experience: the WebGL scene, navigation HUD, index overlay, artifact drawer, custom cursor, preloader, scroll rig and quality/audio/reduced-motion UI store. `/` now renders the standard sticky header, page hero, lazy-loaded sections and footer.
- Removed the now-unused `three`, `@react-three/*`, `gsap`, `lenis`, `zustand` and `@types/three` dependencies. This eliminated the ~295 KB gzip deferred `Experience` chunk and the associated runtime work.
- Split homepage sections into lazy chunks (`HomeSections`) with the hero in the initial route chunk.
- Replaced the 358 KB full Lucide bundle with a generated **37-icon, 14 KB** subset (`scripts/build-lucide-subset.mjs`). The upstream bundle now lives in `scripts/vendor/` and is not deployed.
- Self-hosted only the used Latin WOFF2 faces: Syne 700, Space Mono 400 and 700 (`public/fonts/`), with preloads; removed `@fontsource/*` dependencies and the unused Syne 800 face.
- Portal is compiled by Vite (multi-page entry `os-masterclass/index.html` → `dist/os-masterclass/`) instead of using a CDN Tailwind runtime and in-browser JSX.
- Reduced motion is still respected through CSS; no WebGL capability detection or static fallback is needed because no 3D scene is loaded.

---

## 4. Accessibility (axe-core, per route)

**0 violations / 0 serious / 0 critical on all 29 routes.** Each route also has exactly one `<main>`, one `<header>`, one `<footer>` (portal is standalone), one `<h1>`, and a working skip link.

| Route | HTTP | Title chars | Desc chars | axe | Serious/Critical |
| --- | --- | --- | --- | --- | --- |
| `/` | 200 | 55 | 153 | 0 | 0 |
| `/about` | 200 | 49 | 142 | 0 | 0 |
| `/services` | 200 | 31 | 146 | 0 | 0 |
| `/services/software-web-development` | 200 | 38 | 157 | 0 | 0 |
| `/services/ai-automation` | 200 | 27 | 152 | 0 | 0 |
| `/services/it-support-computer-services` | 200 | 42 | 145 | 0 | 0 |
| `/services/networking-infrastructure` | 200 | 39 | 147 | 0 | 0 |
| `/services/creative-digital-services` | 200 | 39 | 153 | 0 | 0 |
| `/services/technology-consulting` | 200 | 33 | 159 | 0 | 0 |
| `/products` | 200 | 43 | 143 | 0 | 0 |
| `/products/celebr` | 200 | 18 | 158 | 0 | 0 |
| `/products/school-management-system` | 200 | 36 | 155 | 0 | 0 |
| `/academy` | 200 | 49 | 159 | 0 | 0 |
| `/academy/os-installation-masterclass` | 200 | 49 | 140 | 0 | 0 |
| `/academy/ai-literacy` | 200 | 33 | 151 | 0 | 0 |
| `/academy/ai-workflow-automation-masterclass` | 200 | 46 | 151 | 0 | 0 |
| `/academy/web-development-training` | 200 | 36 | 142 | 0 | 0 |
| `/academy/computer-maintenance` | 200 | 32 | 131 | 0 | 0 |
| `/academy/networking` | 200 | 22 | 135 | 0 | 0 |
| `/academy/digital-skills-essentials` | 200 | 37 | 156 | 0 | 0 |
| `/portfolio` | 200 | 37 | 120 | 0 | 0 |
| `/partnerships` | 200 | 53 | 128 | 0 | 0 |
| `/contact` | 200 | 33 | 148 | 0 | 0 |
| `/faq` | 200 | 29 | 144 | 0 | 0 |
| `/privacy` | 200 | 19 | 133 | 0 | 0 |
| `/terms` | 200 | 17 | 129 | 0 | 0 |
| `/accessibility` | 200 | 25 | 123 | 0 | 0 |
| `/this-route-does-not-exist` | 200* | 26 | 51 | 0 | 0 |
| `/os-masterclass/` | 200 | 52 | 153 | 0 | 0 |

\* The unknown route is served with `noindex, nofollow`; the real HTTP 404 comes from `_redirects` on the host (see section 9).

### 4.1 Contrast

The light-theme text contrast failure is resolved: body copy now clears 4.5:1 against the near-opaque reading surface instead of measuring ≈1.12:1 (body) / 3.01:1 (muted) over the previous 3D canvas. The 131 colour-contrast nodes from the baseline audit are no longer reported. Form error text measures **7.48:1** in the light theme.

### 4.2 Targets, focus and announcements

- Mobile menu button: **67 × 44 px**; primary CTA: **343 × 47 px**; form controls and primary buttons are ≥ 44 px.
- Dense controls meet the 24 × 24 px minimum where they are not primary controls.
- Focus is visible (`:focus-visible` outline) and the skip link receives a 2 px outline at the top of the viewport.
- Form errors use `role="alert"`, `aria-invalid`, `aria-required`, `aria-describedby`, and submit moves focus to the first invalid field (`#fullName`).
- The mobile menu closes on Escape; the removed Index overlay no longer exists.
- FAQ uses native `<details>/<summary>`.

---

## 5. Responsive results

| Check | Result |
| --- | --- |
| Viewports | 320, 375, 430, 768, 1024, 1366, 1920 px |
| Routes | 29 |
| Route × viewport combinations | 203 |
| Horizontal document scroll | **0 failures** (`documentElement.scrollWidth ≤ clientWidth` everywhere; `body` also guards with `overflow-x: hidden`) |
| Page load failures | 0 |
| Primary nav at 375 px | All 7 primary links + CTA reachable on all 28 site routes |
| CTA containment at 375 px | Fits (`right ≤ 375`), 44 px minimum height |
| Escape closes mobile menu | Pass on every site route |

The portal has its own utility navigation and is not expected to use the site header, so the site-nav check skips `/os-masterclass/`. In the final run the script reported **0 nav failures**, **0 overflow failures** and **0 load failures**.

---

## 6. Functional evidence (DOM / behaviour)

### 6.1 Theme

`techstuff-theme` persists across toggle, reload and client-side navigation. `document.documentElement.dataset.theme` matched after reload and after navigating to `/about`.

### 6.2 Standard home layout

- Header exists and computes to `position: sticky`; `main#main-content` carries the shared `page-bg` treatment; the footer renders outside `<main>`.
- Homepage renders **0 `<canvas>` elements**, no preloader, and no `[SOUND]` or `[INDEX]` controls.
- The hero `<h1>` is present and the page exposes the six standard section anchors: `core`, `identity`, `divisions`, `directory`, `offerings`, `contact`.
- At both 1366 px and 375 px the header sits at the top with the main content starting below it; the page scrolls normally with no fixed 3D layer.

### 6.3 Contact form

| Check | Result |
| --- | --- |
| Focus after invalid submit | `#fullName` |
| `aria-invalid` | `true` |
| `aria-required` | `true` |
| `aria-describedby` | `fullName-error` |
| Error summary | `role="alert"` |
| Error colour / background | `rgb(161,18,18)` on `rgb(244,247,250)` = **7.48:1** |

The summary announces: “Full name is required. Email is required. Message is required.”

### 6.4 FAQ

Closed by default; clicking the first `<summary>` opens the native disclosure and the answer becomes visible.

### 6.5 Structured data lifecycle

One managed JSON-LD script exists at a time. Navigating `/about → /faq → /` replaced the graph each time (no accumulation), and the FAQ graph includes `FAQPage` + `BreadcrumbList` while the homepage graph has `Organization` + `WebSite` and no breadcrumb.

### 6.6 Reduced motion

With `prefers-reduced-motion: reduce`, the homepage still renders the standard hero and sections with **0 `<canvas>` elements** and **no preloader**. No WebGL fallback notice is needed because the 3D scene no longer exists.

### 6.7 Portal

| Check | Result |
| --- | --- |
| Console / page errors | 0 |
| Steps | 7, gated in order |
| Empty submit | Only step 1 enabled; errors listed; focus/announcement works |
| Step progression | Steps enable 1→7 as each step validates |
| Draft persistence | Name/email/phone restored after reload; step and `maxVisited` restored |
| Receipt preview | Present |
| Passport preview | Present |
| Step 7 submit | Enabled (`Submit Payment for Verification`) |
| Print styles | `.no-print` hidden in print emulation |
| Clean schedule label | “5 days per week - 10 days over 2 weeks” |
| Internal phrase visible | No (`to be confirmed` not shown) |
| Live submit | Intentionally **not** exercised (production Apps Script configured) |

The portal now sends the clean session label (`5 days per week - 10 days over 2 weeks`) to the deployed Apps Script. The backend accepts both the clean label and the legacy `(time to be confirmed)` value, so drafts saved before this change still validate. The new deployment was health-checked on 2026-12-08: `status: ok`, version 5, `configIssues: []`, 17 confirmed of 100 places.

---

## 7. Content honesty and public language

Removed or replaced internal-facing language across Academy, products, FAQ, team, about, portfolio, legal, contact, footer and partnerships:

- “to be confirmed”, “awaiting confirmation”, “owner review”, “TBD”, mojibake and empty `()`.
- Missing contact rows are **removed**, not filled with invented emails or addresses.
- Roles and biographies for Mohamed S. Bah and Morice Conteh are omitted rather than invented.
- Service and product claims use neutral public copy; no clients, testimonials, certifications, statistics, prices or launch dates were added.
- Legal pages state only what is known and do not claim registration details.

Public facts kept: WhatsApp `+232 74 260 405`, Freetown, Sierra Leone; founded 2022 at UNIMTECH; nine listed team members; course fee `NLe 650`; deadline `2026-12-15`; start `2027-01-02`; Orange Money `+232 74 260 405`; account holder `Alimamy Turay`.

---

## 8. SEO, metadata and indexability

- **Titles:** all indexable routes ≤ 60 characters (longest 55).
- **Descriptions:** every indexable route 120–160 characters. The only shorter description is the `noindex` 404 route.
- **Canonical:** exactly one per route.
- **Headings:** exactly one `<h1>` per route.
- **Structured data:** one managed `@graph` per route with per-route cleanup. The standalone portal intentionally has none and is `noindex, follow`.
- **Manifest:** valid `manifest.webmanifest` with name, scope, display, theme and an SVG icon.
- **404:** branded static `public/404.html` with title “Page not found | TechStuff”, `noindex`, recovery links and 44 px targets.
- **Sitemap:** 21 entries; all resolve 200; no `noindex` route leaked. Planned Academy courses, the portal and unknown routes are excluded.
- **Robots:** allows crawling and points to `https://techstuff.tech/sitemap.xml`.
- **Planned courses:** `noindex` while `status === 'planned'`.

Sitemap entries: `/`, `/about`, `/services`, six service detail pages, `/products`, two product pages, `/academy`, the OS MasterClass course, `/portfolio`, `/partnerships`, `/contact`, `/faq`, `/privacy`, `/terms`, `/accessibility`.

---

## 9. Production routing configuration

`public/_redirects` (Netlify-compatible) uses explicit rewrites for every known SPA route, permanent redirects for legacy paths, a redirect for the portal stub, and a real 404 fallback:

```text
/ /index.html 200
/about /index.html 200
/services /index.html 200
/services/software-web-development /index.html 200
/services/ai-automation /index.html 200
/services/it-support-computer-services /index.html 200
/services/networking-infrastructure /index.html 200
/services/creative-digital-services /index.html 200
/services/technology-consulting /index.html 200
/products /index.html 200
/products/celebr /index.html 200
/products/school-management-system /index.html 200
/academy /index.html 200
/academy/os-installation-masterclass /index.html 200
/academy/ai-literacy /index.html 200
/academy/ai-workflow-automation-masterclass /index.html 200
/academy/web-development-training /index.html 200
/academy/computer-maintenance /index.html 200
/academy/networking /index.html 200
/academy/digital-skills-essentials /index.html 200
/portfolio /index.html 200
/partnerships /index.html 200
/contact /index.html 200
/faq /index.html 200
/privacy /index.html 200
/terms /index.html 200
/accessibility /index.html 200

/divisions /services 301
/divisions/* /services 301
/projects /portfolio 301
/shop /products 301
/os-masterclass /os-masterclass/ 301

/* /404.html 404
```

Notes:

- Unknown paths return the static 404 page with an HTTP 404 status **when the host supports `_redirects` semantics**. `vite preview` serves unknown paths as 200, so this must be confirmed on the real host.
- If the production host is not Netlify, the equivalent rewrite/404 rules must be translated (e.g. Vercel `vercel.json`, Cloudflare Pages `_redirects`, Nginx `try_files`).
- `public/os-masterclass.html` remains a redirect stub; the canonical portal lives at `/os-masterclass/`.

### 9.1 Live host finding (2026-12-08)

Production is a **Render static site**. Render serves `rndr-id` response headers and does **not** read `public/_redirects`; it serves that file as a static asset. The deployed copy still contains the old one-line rule `/* /index.html 200`, which confirms production had not received commit `9413858`.

Live behaviour:

| Request | Live result |
| --- | --- |
| `/os-masterclass/` | **200** - the built portal directory is a real resource |
| `/os-masterclass` | **301** to `/index.html` - no exact resource, so the host catch-all runs |
| `/0s-masterclass` (zero) | **301** to `/index.html` - not a valid path |
| `/academy`, `/services`, `/contact` | **301** to `/index.html` - the catch-all is a *Redirect*, not a *Rewrite*, so the SPA receives `/index.html` instead of the requested route |
| `/this-page-should-not-exist-xyz` | **301** to `/index.html` instead of a 404 |

The host catch-all is therefore misconfigured as a permanent redirect. It must be a **Rewrite** so the browser keeps the original path and React Router can render it. The portal also needs a specific redirect from `/os-masterclass` (no slash) to `/os-masterclass/`.

`render.yaml` now records the correct Render routes (specific redirects first, SPA catch-all last, catch-all type `rewrite`). Apply it through a Render Blueprint, or enter the same rules manually under **Settings > Redirects/Rewrites**. Until that host change is made, `/os-masterclass/` works but `/os-masterclass` and `/0s-masterclass` will keep landing on the not-found page.

After commit `d3657ab` was pushed to `main`, Render rebuilt the site (new live asset `main-iABZq70z.js`, and the live `/_redirects` now matches the new file). Live re-check on the new build:

| Request | Result |
| --- | --- |
| `/` | **200** - standard theme confirmed: sticky header, `main.page-bg`, 0 `<canvas>` elements, 0 console errors |
| `/os-masterclass/` | **200** - portal title and `<h1>` load correctly |
| `/os-masterclass` | **301** to `/index.html` - still the old dashboard Redirect |
| `/0s-masterclass` | **301** to `/index.html` - still the old dashboard Redirect |
| `/academy` | **301** to `/index.html`, then the SPA shows `<h1>Page not found</h1>` |

The deployment is current; the remaining defect is exclusively the Render Dashboard catch-all rule. Changing that rule to **Rewrite** is required before deep links and the no-slash portal URL can work.

---

## 10. Files changed

### 10.1 Application and content

- `index.html`, `src/main.tsx`, `src/index.css`, `src/styles/tokens.css`, `src/App.tsx`, `vite.config.ts`
- `src/pages/`: `HomePage`, `AboutPage`, `AcademyPage`, `AccessibilityPage`, `ContactPage`, `CourseDetailPage`, `FaqPage`, `PartnershipsPage`, `PrivacyPage`, `ProductDetailPage`, `ProductsPage`, `ServiceDetailPage`, `ServicesPage`, `TermsPage`
- `src/components/`: layout (`SiteHeader`, `SiteFooter`, `SiteLayout`, `PageShell`), sections (`Hero`, `Manifesto`, `Artifacts`, `Capabilities`, `HomeProducts`, `Contact`, `HomeSections`), forms (`ContactForm`, `PartnershipForm`, `FormField`, `fieldStyles`, new `FormErrorSummary`)
- `src/content/`: `about`, `academy`, `company`, `faq`, `home`, `portfolio`, `products`, `services`, `team`
- Removed: `src/components/canvas/`, `src/components/hud/`, `src/components/fallback/`, `src/hooks/useScrollRig|useQualityTier|useReducedMotion|useAudio`, `src/data/store|camera`, `src/lib/scroll`
- The previous `src/lib/scroll.ts` helpers were removed with the 3D experience; `src/lib/enquiry.ts`, `src/lib/seo.ts` and `src/components/seo/` (managed JSON-LD) remain

### 10.2 Portal

- `os-masterclass/index.html`, `os-masterclass/main.jsx`, `os-masterclass/portal.css` (new multi-page Vite entry)
- `public/os-masterclass/fonts/` (Inter, Space Grotesk, JetBrains Mono + licences)
- `public/os-masterclass/vendor/lucide-subset.js`, `public/os-masterclass/vendor/qrcode.min.js`
- `TECHSTUFF_OS_MASTERCLASS/Code.gs` (accepts both session labels; new deployment live)

### 10.3 Public assets, routing and build

- New: `public/404.html`, `public/manifest.webmanifest`, `public/fonts/`
- `public/_redirects`, `public/sitemap.xml`, `index.html` font preloads
- `scripts/generate-seo.mjs`, `package.json`, `package-lock.json` (removed `@fontsource/*`, `three`, `@react-three/*`, `gsap`, `lenis`, `zustand`, `@types/three`)
- Removed `public/os-masterclass/QR_CHECKIN_SETUP.md` from the deployed tree (the internal setup guide remains in `TECHSTUFF_OS_MASTERCLASS/`), and moved the 358 KB upstream Lucide bundle out of `public/` into `scripts/vendor/` so it is no longer shipped.

### 10.4 Verification scripts

- New/updated: `scripts/perf.mjs`, `scripts/audit-routes.mjs`, `scripts/behavior-test.mjs`, `scripts/responsive-test.mjs`, `scripts/test-portal.mjs`, `scripts/build-lucide-subset.mjs`, `scripts/check-portal-label.mjs`, `scripts/qa-full.mjs`
- `behavior-test.mjs` now asserts the standard home layout (sticky header, `page-bg`, footer, no canvas/preloader/`[SOUND]`/`[INDEX]`); `responsive-test.mjs` skips the standalone portal in the site-nav check; `qa-full.mjs` asserts the homepage has no canvas
- `scripts/vendor/lucide.min.js` (source for subset generation, not deployed)

---

## 11. Required owner facts (not invented)

These remain unavailable and are either omitted or stated neutrally in public copy:

1. Official public email address.
2. Office address (or confirmation that the company is remote-only).
3. Confirmed team-size statement.
4. Roles and short biographies for Mohamed S. Bah and Morice Conteh.
5. Legal registration number, status and final policy text for Privacy, Terms and Accessibility.
6. Product launch status, pricing, feature maturity and approved assets/links.
7. Academy venue, exact session times and seat availability.
8. Written approval for any client names, testimonials, certifications or statistics.
9. Verified social profile URLs.
10. Production domain confirmation (`VITE_SITE_URL`) and the real production host.

Until these are supplied, missing values should stay omitted/neutral rather than replaced with placeholders.

---

## 12. Unmet criteria and verification gaps

| Item | Status | Why |
| --- | --- | --- |
| Live HTTP 404 for unknown routes | **Pending host change** | The live render of unknown routes is currently a 301 to `/index.html`; the Render catch-all must be changed from Redirect to Rewrite. |
| Production host rewrite config | **Pending dashboard/Blueprint change** | Host identified as Render. `render.yaml` now records the correct rules; they must be applied in the Dashboard or by syncing the Blueprint. |
| Real-world LCP | **Lab estimate only** | Measured locally with throttled Chromium, not field data. |
| Visual/screenshot review | **Not performed** | No screenshot inspection was available; verification used DOM, computed styles, axe and metrics. |
| Portal live submission | **Not exercised** | Production Apps Script is configured; submitting would create a real registration. |
| Clean-label-only portal submissions | **Done** | New Apps Script deployment is live; the frontend sends the clean label and the backend accepts legacy drafts. |
| Fontsource removal | **Done** | Dependencies removed; fonts are self-hosted. |

No axe serious/critical violations remain, so no unmet accessibility criterion was found by automated testing. Manual screen-reader and keyboard-only testing on real devices is still recommended before launch.

---

## 13. Recommended follow-ups

1. Apply the Render routes in `render.yaml` (or the same rules under **Settings > Redirects/Rewrites**), changing the catch-all from **Redirect** to **Rewrite** and keeping `/os-masterclass` → `/os-masterclass/` above it.
2. Confirm `VITE_SITE_URL` and `VITE_CONTACT_EMAIL` are set in the Render environment (they are also declared in `render.yaml`); rebuild; confirm absolute sitemap/robots URLs.
3. After the deploy, verify: `/os-masterclass/` returns 200, `/os-masterclass` and `/0s-masterclass` redirect to `/os-masterclass/`, deep links return 200 without changing the URL, and legacy redirects are 301.
4. Confirm a real registration end-to-end with the new Apps Script deployment (the health check passed; a live submit was intentionally not created during remediation).
5. Supply the owner facts in section 11 and update the content files; remove the corresponding rows from `TECHSTUFF_PLACEHOLDER_REGISTER.md`.
6. Run a manual screen-reader pass (NVDA/VoiceOver) on `/`, `/contact`, `/academy` and `/os-masterclass/`.
7. Keep an eye on homepage CLS (**0.084**, still within the 0.1 “good” threshold) if more above-fold content is added; the current shift comes from lazy-loaded below-fold sections.
8. Consider deleting the legacy `public/os-masterclass.html` stub once host routing is confirmed; the real portal is built at `/os-masterclass/`.

---

## 14. Reproduce the verification

```bash
npm install
npm run build
npm run preview          # serves http://localhost:4173

# In another terminal:
node scripts/perf.mjs            > perf-report.json
node scripts/audit-routes.mjs    > audit-report.json
node scripts/behavior-test.mjs   > behavior-report.json
node scripts/responsive-test.mjs > responsive-report.json
node scripts/test-portal.mjs     > portal-test.json
```

All scripts default to `BASE_URL=http://localhost:4173`. The portal test does not submit a live registration.
