# TechStuff

Corporate website for TechStuff, a Sierra Leonean technology company working across services, products and technology education.

## Stack

- React 19 + TypeScript + Vite
- React Router
- Tailwind CSS v4
- Multi-page build for the corporate SPA and the OS MasterClass portal
- Node/Express API with SQLite (`node:sqlite`) and private disk uploads for the request desk
- Playwright for browser QA

## Commands

```bash
npm install
npm run dev        # Vite dev server (proxies /api to :8787)
npm run dev:api    # request desk API on http://127.0.0.1:8787
npm run build      # type-check, production build, SEO post-processing
npm start          # serve dist + /api from the Node server
npm run preview    # serve dist/ on http://127.0.0.1:4173 (static preview only)
npm run lint       # oxlint
npm run test:api   # product + journey request API tests (ephemeral DB/server)
npm run admin:create -- <email> <name>  # create a staff account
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
| `productRequest.ts` | Product request form copy, labels and category-specific questions |
| `journeys.ts` | Typed service, Academy and partnership journey config and label helpers |

`shared/product-request.json` is the shared catalogue for product categories, conditions,
timelines, contact methods, statuses, currencies and upload limits. It is imported by both the
frontend and the API so labels and validation cannot drift apart.

`shared/contact-requests.json` is the equivalent single source of truth for the service, Academy
and partnership journeys: steps, conditional fields, upload limits, currencies and statuses. The
wizard, client validation, server validation, email subjects and admin labels all read from it.

Components read from these files. Course dates, fees, payment details, batch availability, venue and session times are configured in `academy.ts` and are never hardcoded in presentation components.

Unconfirmed facts are `null` and render deliberate public fallbacks such as “To be confirmed” or “Scope on request”. Do not put internal `[PLACEHOLDER]` tokens in public copy.

## Contact request portal

`/contact` is a five-option portal — product, service, Academy, partnership and WhatsApp — rather
than a generic form. Each route runs a guided journey with conditional questions, optional private
uploads, a review step, draft preservation and a reference number:

- `/request-product` — product sourcing request (existing desk)
- `/request-service` — technical service request
- `/academy/enquiry` — Academy programme enquiry
- `/partnerships/enquiry` — formal partnership proposal

Structured team emails are sent to the monitored inbox (default `kynxjones@gmail.com`) with subjects
such as `[SERVICE REQUEST] Website Development — TS-SR-…`. If email delivery is not configured or
fails, the confirmation page says so and offers a clearly labelled `mailto:` fallback; delivery is
never faked. See [`docs/CONTACT_REQUESTS.md`](docs/CONTACT_REQUESTS.md) for the full architecture,
data model, API, security notes and operational limits.

## Product request desk

The public `/request-product` flow and the private `/admin` request desk are documented in
[`docs/PRODUCT_REQUESTS.md`](docs/PRODUCT_REQUESTS.md). In short:

- Requests are stored in SQLite under `DATA_DIR` (`./data` locally, `/var/data` on Render).
- Uploads are validated by extension and magic bytes, stored privately and only downloadable by
  signed-in staff.
- Admin pages are `noindex` and protected by an HttpOnly session cookie.
- Notifications (Resend/Twilio/webhook) and AI document review are optional. Neither can block a
  request, and both leave a log when unavailable.
- Submissions are idempotent through a client-generated `submissionKey`.

Run `npm run dev:api` and `npm run dev` together locally, and set
`APP_ORIGIN=http://localhost:5173` in `.env.local`.

## Environment

Copy `.env.example` to `.env.local` and set only the values that are confirmed:

- `VITE_SITE_URL` — public origin used for canonical URLs and the sitemap/robots rewrite in `npm run build`
- `DATA_DIR` — SQLite database and private uploads (`./data` locally)
- `APP_ORIGIN` — browser origin used for admin same-origin checks and notification links
- `ADMIN_EMAIL` / `ADMIN_NAME` / `ADMIN_PASSWORD` / `ADMIN_ROLE` — first-run admin bootstrap, or use `npm run admin:create`
- `JOURNEY_NOTIFICATION_EMAIL` — structured enquiry recipient (defaults to `kynxjones@gmail.com`)
- `RESEND_API_KEY` / `NOTIFICATION_FROM_EMAIL` — optional email delivery for product and journey notifications
- `VITE_*` values are public and inlined into the bundle. Backend secrets are never inlined.

The support address and monitored inbox (`kynxjones@gmail.com`, the current temporal TechStuff inbox)
are configured in `src/content/company.ts`. There is no `VITE_CONTACT_EMAIL` or
`VITE_CONTACT_ENDPOINT` step: every journey has its own backend and never fakes a successful
submission.

## Deployment

The build has two entries:

- `dist/index.html` - the corporate React SPA
- `dist/os-masterclass/index.html` - the standalone OS MasterClass registration portal

Production is hosted on Render as a **Node web service**, not a static site. `render.yaml` builds
with `npm ci && npm run build`, starts with `npm start`, checks `/api/health`, and mounts a
persistent disk at `/var/data` (`DATA_DIR=/var/data`). The Express app serves `dist/`, handles the
legacy redirects and provides the SPA fallback, so the old static Render `routes` block is no
longer used.

Set `APP_ORIGIN` to the public origin staff use (for example `https://techstuff.tech`) and
`TRUST_PROXY=1` behind Render's proxy. The disk is required; SQLite and uploads are lost on deploy
without it. This setup assumes a single instance. See
[`docs/PRODUCT_REQUESTS.md`](docs/PRODUCT_REQUESTS.md) for the full deployment, security and
operations notes.

`public/_redirects` mirrors the routing for Netlify/Cloudflare Pages-style hosts, but a static host
cannot run `/api` or private attachment downloads.

After setting `VITE_SITE_URL`, run `npm run build`; the post-build step writes absolute sitemap and
robots URLs.

## Reports

- `TECHSTUFF_CONTENT_AUDIT.md`
- `TECHSTUFF_CONTENT_STRATEGY.md`
- `TECHSTUFF_PLACEHOLDER_REGISTER.md`
- `TECHSTUFF_IMPLEMENTATION_REPORT.md`
