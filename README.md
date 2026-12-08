# TechStuff

Corporate website for TechStuff, a Sierra Leonean technology company working across services, products and technology education.

## Stack

- React 19 + TypeScript + Vite
- React Router
- Tailwind CSS v4
- Multi-page build for the corporate SPA and the OS MasterClass portal
- Playwright for browser QA

## Commands

```bash
npm install
npm run dev        # local development
npm run build      # type-check, production build, SEO post-processing
npm run preview    # serve dist/ on http://127.0.0.1:4173
npm run lint       # oxlint
```

Browser QA scripts expect `npm run preview` to be running on port 4173:

```bash
node scripts/qa-full.mjs         # routes, metadata, overflow, broken images, links
node scripts/qa-interactions.mjs # forms, mobile nav, redirects
node scripts/aria-check.mjs      # aria reference validation
node scripts/meta-length-check.mjs # title/description length review
node scripts/target-size-check.mjs # compact tap-target review
node scripts/make-og.mjs         # regenerate public/og-image.png
```

## Content model

All public copy and facts live in `src/content/`:

| File | Contents |
| --- | --- |
| `company.ts` | Company facts, contact channels, null placeholders |
| `home.ts` | Homepage messaging and calls to action |
| `about.ts` | Story, mission, vision, values, approach |
| `services.ts` | Service catalogue |
| `products.ts` | Product records and pipeline |
| `academy.ts` | Courses, fees, dates, batches, payment details |
| `team.ts` | Team members and confirmed roles |
| `portfolio.ts` | Case studies and work types |
| `partnerships.ts` | Partnership model and form options |
| `contact.ts` | Contact copy and enquiry subjects |
| `faq.ts` | Frequently asked questions |
| `navigation.ts` | Primary, legal and footer navigation |

Components read from these files. Course dates, fees, payment details, batch availability, venue and session times are configured in `academy.ts` and are never hardcoded in presentation components.

Unconfirmed facts are `null` and render deliberate public fallbacks such as “To be confirmed” or “Scope on request”. Do not put internal `[PLACEHOLDER]` tokens in public copy.

## Environment

Copy `.env.example` to `.env.local` and set only the values that are confirmed:

- `VITE_SITE_URL` — public origin used for canonical URLs and the sitemap/robots rewrite in `npm run build`
- `VITE_CONTACT_EMAIL` — official email, if available
- `VITE_CONTACT_ENDPOINT` — optional form backend accepting JSON POST requests

Without a form endpoint, forms open a prepared email or WhatsApp message and say explicitly that nothing was submitted. They never fake a successful submission.

## Deployment

The build has two entries:

- `dist/index.html` - the corporate React SPA
- `dist/os-masterclass/index.html` - the standalone OS MasterClass registration portal

Production is hosted on Render. Routing lives in `render.yaml` (or the same rules in **Settings > Redirects/Rewrites**): `/os-masterclass` and `/0s-masterclass` redirect to `/os-masterclass/`, and the catch-all is a **Rewrite** to `/index.html` so client-side routes keep their URL. `public/_redirects` mirrors these rules for Netlify/Cloudflare-style hosts.

After setting `VITE_SITE_URL`, run `npm run build`; the post-build step writes absolute sitemap and robots URLs.

## Reports

- `TECHSTUFF_CONTENT_AUDIT.md`
- `TECHSTUFF_CONTENT_STRATEGY.md`
- `TECHSTUFF_PLACEHOLDER_REGISTER.md`
- `TECHSTUFF_IMPLEMENTATION_REPORT.md`
