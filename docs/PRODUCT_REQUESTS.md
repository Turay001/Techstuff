# Product request desk

The public **Request a Product** flow lets a visitor describe something they need, optionally
upload reference files, and submit it to the TechStuff team. Staff review requests in a private
request desk, record sourcing and quotation details, change status, and keep internal notes.

It is deliberately self-contained: one Node process serves the built React app, the JSON API,
the SQLite database and private uploads. No external database, auth provider or storage service
is required.

## Public flow

`/request-product` is a five-step form:

1. **Your need** — multi-category selection, description, optional brand/model/specifications,
   quantity, condition and optional category-specific questions.
2. **References** — up to five files (10 MB each), drag-and-drop, upload progress, per-file retry
   and removal. Optional AI document review can suggest details, but **never** applies them
   without confirmation.
3. **Budget** — estimated budget in NLe (default) or USD, delivery timeline, preferred brand and
   additional requirements.
4. **Contact** — name, organisation, email, Sierra Leone/international phone, WhatsApp, location
   and preferred contact method.
5. **Review** — editable summary, privacy consent and an idempotent submission.

A successful submission returns a generated reference such as `TS-PR-20261208-A1B2C3`. If the same
`submissionKey` is retried, the API returns the original request with `duplicate: true` instead of
creating another record. If the API is unreachable, the page keeps the entered data and offers
WhatsApp/email contact. It never claims a request was stored when it was not.

## Admin request desk

- `/admin/login` — staff sign-in.
- `/admin/requests` — search, status/category/date filters, pagination, quick statistic filters.
- `/admin/requests/:id` — full request, private attachments, status history, internal notes,
  sourcing details, quotation amount/currency/notes, notification log and contact actions.

Admin pages are `noindex`, are not linked from the public site and are protected by an HttpOnly
session cookie (`ts_request_session`, 12 hours, `SameSite=Lax`). The API enforces auth on every
admin route; hiding the UI is not the security boundary.

## Architecture

| Path | Purpose |
| --- | --- |
| `shared/product-request.json` | Single source of truth for categories, statuses, currencies and upload limits. Imported by both the frontend and server. |
| `server/app.mjs` | Express routes, security headers, rate limits, uploads, admin auth, static build serving and SPA fallback. |
| `server/service.mjs` | Request, attachment, note, status and statistics operations; maps DB rows to camelCase API objects. |
| `server/migrations/001_product_requests.sql` | SQLite schema. Migrations run automatically on start. |
| `server/uploads.mjs` | Extension + magic-byte inspection, private file storage, checksums. |
| `server/notifications.mjs` | Optional Resend email, Twilio SMS and webhook delivery with a notification log. |
| `server/ai.mjs` | Optional OpenAI Responses API extraction. Isolated from upload/submission. |
| `src/pages/RequestProductPage.tsx` | Public multi-step form. |
| `src/pages/Admin*.tsx` | Login, list and detail screens. |
| `src/lib/productRequestApi.ts` | Public API client, XHR upload progress, AI extraction. |
| `src/lib/adminApi.ts` | Admin API client and types. |
| `tests/api.test.mjs` | `node:test` suite using an ephemeral DB/server. |

The API defaults to port `8787`. Vite proxies `/api` to `http://127.0.0.1:8787`, so the public form
works in development without CORS.

## Local setup

```bash
npm install
cp .env.example .env.local
# Set APP_ORIGIN=http://localhost:5173 for the Vite dev server.
# Set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD, or create an account below.

npm run admin:create -- admin@example.com "TechStuff Admin"
# Prompts are not implemented; set ADMIN_PASSWORD instead:
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD="a-long-password" npm run admin:create
```

Run the API and Vite in separate terminals:

```bash
npm run dev:api   # http://127.0.0.1:8787
npm run dev       # http://localhost:5173
```

To exercise the production shape locally:

```bash
npm run build
npm start         # serves dist and /api on http://localhost:8787
```

Use `APP_ORIGIN=http://localhost:8787` for that mode.

### Admin accounts

- `npm run admin:create -- <email> <name>` uses `ADMIN_PASSWORD` from the environment. Passing the
  password as a third argument also works but leaves it in shell history.
- On first start, `ADMIN_EMAIL` + `ADMIN_PASSWORD` create an admin **only when no admin exists**.
  `ADMIN_ROLE` accepts `admin` (default) or `staff`.
- Passwords must be at least 10 characters.
- Both roles currently have full request-desk access; the role is stored and displayed so a future
  permission split can be added without a schema change.
- There is no password-reset UI yet. Create a new account or update the hash through the CLI.

## Production deployment

The repository includes a Render Blueprint for a **Node web service** with a persistent disk:

- Build: `npm ci && npm run build`
- Start: `npm start`
- Health check: `/api/health`
- Disk mount: `/var/data`
- `DATA_DIR=/var/data`
- `APP_ORIGIN=https://techstuff.tech` (must match the browser origin used by staff)
- `TRUST_PROXY=1` when Render terminates TLS

The SQLite database and private uploads live under `DATA_DIR`. The disk is required; without it,
requests and files are lost on every deploy.

Legacy redirects and the SPA fallback are handled by Express, so the old Render static `routes`
block is no longer used. If the service is managed from the Render Dashboard instead of
`render.yaml`, remove any static publish settings and use the Node start command above.

`public/_redirects` mirrors the routing for Netlify/Cloudflare Pages-style hosts, but the product
request desk requires the Node process for `/api` and private attachments. A purely static host
cannot run this feature.

### Required production variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATA_DIR` | Yes | Persistent directory for SQLite + uploads. |
| `APP_ORIGIN` | Yes | Same-origin enforcement and notification links. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First run | Bootstrap the first admin when none exists. |
| `VITE_SITE_URL` | Yes | Canonical URLs and generated sitemap. |
| `JOURNEY_NOTIFICATION_EMAIL` | Optional | Structured service/Academy/partnership recipient (default `kynxjones@gmail.com`). |
| `RESEND_API_KEY` / `NOTIFICATION_FROM_EMAIL` | Optional | Email delivery for product and journey notifications. |
| `TRUST_PROXY` | Behind a proxy | Use forwarded client IPs for rate limiting. |

Optional delivery: `ADMIN_NOTIFICATION_EMAILS`, `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`,
`TWILIO_*`, `NOTIFICATION_WEBHOOK_URL`. Optional AI: `OPENAI_API_KEY`, `OPENAI_MODEL`.

Service, Academy and partnership journeys are documented in
[`CONTACT_REQUESTS.md`](CONTACT_REQUESTS.md). They share the same SQLite disk, Resend provider,
private upload rules and admin authentication as the product desk.

Never commit real secrets. `render.yaml` marks secret values as `sync: false`.

## Security and privacy

- Server-side validation mirrors and extends client validation; browsers can be bypassed.
- Uploads are validated by extension **and** magic bytes. Allowed: PDF, PNG/JPG/WEBP, Word, Excel,
  CSV, TXT. Five files maximum, 10 MB each.
- Files are stored outside the public build directory with random names. There is no public file
  URL. Downloads require an authenticated staff session, and request IDs are checked against the
  attachment owner.
- Rate limits cover uploads, submissions, AI extraction and admin login.
- Anti-spam: hidden honeypot field, minimum form dwell time, idempotent submission keys and
  server-side duplicate detection.
- Content Security Policy, `X-Content-Type-Options`, `X-Frame-Options`, referrer policy and HSTS in
  production are set by Express.
- Admin mutations check the `Origin` header against `APP_ORIGIN`.
- Internal notes are staff-only and are never part of a public response or client email.
- Notifications are best effort. Failures are written to the `notifications` table and never block
  a stored request.
- AI review is optional. When unconfigured, oversized or unsupported, the upload stays attached and
  the visitor continues manually. Suggestions are shown as an editable proposal, never as fact.

## Known limitations

- Single-instance only until SQLite and local uploads are replaced with a shared database and object
  storage.
- No multi-factor authentication or self-service password reset.
- DOCX/XLSX validation confirms the ZIP container signature; files are always downloaded as
  attachments, never executed or rendered by the site.
- Rate limits are per process and in memory, so a restart clears them. Render's proxy IP handling
  depends on `TRUST_PROXY=1`.
- Notification delivery and AI review are best effort; neither is required for a request to be
  stored and visible in the desk.

## API summary

Public:

- `POST /api/product-requests` — submit a request.
- `POST /api/product-requests/attachments` — upload files with a draft token.
- `DELETE /api/product-requests/attachments/:id` — remove a draft file.
- `POST /api/product-requests/extract` — optional document review.

Admin (cookie session required):

- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`
- `GET /api/admin/requests`, `GET /api/admin/stats`, `GET /api/admin/requests/:id`
- `PATCH /api/admin/requests/:id`
- `POST /api/admin/requests/:id/notes`
- `GET /api/admin/requests/:requestId/attachments/:attachmentId` (`?inline=1` for images)

## Tests

```bash
npm run test:api   # ephemeral database, no real email/SMS/webhook/AI calls
npm run lint
npm run build
```

The API suite covers no-attachment and multi-attachment requests, validation, honeypot/dwell-time
spam checks, duplicate submission keys, submission/login rate limiting, admin auth and same-origin
rejection, search/filter/stats, status/quotation/note updates, private attachment access,
unsupported/mismatched/oversized uploads, the five-file limit, and AI-unavailable fallback.

### End-to-end and accessibility QA

The browser suites run against the built app, so they exercise the real CSP, cookies, SQLite
storage and private downloads. Build, start the server with a QA data directory, then run them.

```bash
npm run build
DATA_DIR=./data ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD="a-long-password" \
  APP_ORIGIN=http://127.0.0.1:8787 npm start

# In another terminal (Windows PowerShell shown in the QA script comments):
QA_BASE_URL=http://127.0.0.1:8787 \
QA_ADMIN_EMAIL=admin@example.com QA_ADMIN_PASSWORD="a-long-password" \
  node scripts/qa-product-requests.mjs

QA_BASE_URL=http://127.0.0.1:8787 \
QA_ADMIN_EMAIL=admin@example.com QA_ADMIN_PASSWORD="a-long-password" \
  node scripts/qa-accessibility.mjs
```

`qa-product-requests.mjs` submits a request with an attachment, confirms the AI-unavailable
fallback, signs in to the desk, searches for the request, downloads the private attachment, updates
status/sourcing/quotation, adds an internal note, checks the notification log, and verifies desktop
and mobile layouts. `qa-accessibility.mjs` runs axe-core WCAG 2.1 A/AA checks on the public form and
the sign-in, list and detail screens. Reports and screenshots are written to
`docs/screenshots/product-requests/` (ignored by git).

## Backups and operations

- Back up the whole `DATA_DIR` together: `techstuff.sqlite` (plus any `-wal`/`-shm` files) and the
  `uploads/` directory. Restoring only one of them leaves attachment rows without files or files
  without requests.
- Orphaned draft uploads and expired admin sessions are pruned hourly. Submitted files are never
  pruned automatically.
- Check `/api/health` after deploys and keep an eye on the notification log in a request detail
  page when email/SMS delivery matters.
- Rate limits are in-memory per process: uploads 40/15 min, submissions 8/15 min, AI extraction
  15/hour and admin login 12/15 min (per client IP). They reset on restart.

## Operational limits

- `node:sqlite` requires a recent Node 22 LTS (22.13+) or newer. The Render Blueprint pins Node 24.
- The service is designed for a single instance. SQLite and the local disk are not shared between
  multiple instances. If scaling out, move to a shared database and object storage first.
- Rate limiting is in-memory per process and resets on deploy.
- Notification delivery is best effort; the request desk remains the source of truth.
