# Contact request portal

The public contact experience is a five-option portal rather than a single generic form. Each
option starts a guided journey with its own questions, validation, optional uploads, review step and
reference number.

| Option | Route | Reference prefix | Notification subject |
| --- | --- | --- | --- |
| Product enquiry | `/request-product` | `TS-PR` | Product-request email (existing desk) |
| Service request | `/request-service` | `TS-SR` | `[SERVICE REQUEST] …` |
| Academy enquiry | `/academy/enquiry` | `TS-AE` | `[ACADEMY ENQUIRY] …` |
| Partnership enquiry | `/partnerships/enquiry` | `TS-PN` | `[PARTNERSHIP] …` |
| WhatsApp chat | `https://wa.me/23274260405` | — | Direct channel, prefilled greeting |

The product journey keeps its existing database tables, admin desk and API. The three new journeys
share one generic system so a new question or journey mostly means editing configuration, not
writing another form.

## Source of truth

`shared/contact-requests.json` defines:

- attachment rules (`maxFiles`, `maxFileSizeBytes`, allowed extensions, accept string)
- currencies (`NLE`, `USD`)
- statuses (`new`, `in-review`, `awaiting-client`, `in-progress`, `resolved`, `closed`)
- every journey: steps, fields, option ids and labels, conditional `showIf` rules, upload/review
  flags, confirmation copy, aside copy, reference prefix and subject prefix

It is imported by the browser through `src/content/journeys.ts` and by the server through
`server/journeyConfig.mjs`. Labels, option ids, conditional visibility and validation therefore
cannot drift between client and server.

## Frontend architecture

| File | Responsibility |
| --- | --- |
| `src/pages/ContactPage.tsx` | Five-option portal, direct channels and WhatsApp greeting. |
| `src/pages/ServiceRequestPage.tsx` | Renders the `service` journey. |
| `src/pages/AcademyEnquiryPage.tsx` | Renders the `academy` journey. |
| `src/pages/PartnershipEnquiryPage.tsx` | Renders the `partnership` journey. |
| `src/components/journey/JourneyPage.tsx` | Wizard state, step transitions, drafts, uploads, submit, confirmation. |
| `src/components/journey/JourneyField.tsx` | Accessible text, textarea, select, card-radio and checkbox fields. |
| `src/components/journey/JourneyUploader.tsx` | Drag/drop, browse, previews, progress, retry and remove. |
| `src/components/journey/JourneyProgress.tsx` | Percentage-only completion bar (no step count). |
| `src/components/journey/JourneyReview.tsx` | Review summary with per-section edit links. |
| `src/content/journeys.ts` | Typed config access and label helpers. |
| `src/lib/journeyValidation.ts` | Client-side per-step and full validation. |
| `src/lib/journeyApi.ts` | Upload, delete and submit clients; file validation. |
| `src/lib/journeyDraft.ts` | Draft persistence in `localStorage`. |

Behaviour:

- Steps are advanced only after the current step validates. Conditional fields are validated only
  when visible, matching the server.
- The form shows a single percentage completion bar rather than a step count. It rises as required
  visible fields become valid and reaches 100% when the privacy agreement is checked on review.
- Errors are shown inline, summarised at the top of the step, and focus moves to the first invalid
  control.
- Uploads support drag/drop and browse, multiple files up to 5, 10 MB each, previews for images,
  per-file progress, retry and removal.
- Draft answers and the current step are saved under
  `techstuff:journey-draft:v1:<journey>` after interaction. Uploaded files are intentionally not
  persisted; the restore notice tells the visitor to re-attach anything needed.
- Leaving an interacted-but-unsubmitted journey triggers a confirmation through `beforeunload` and
  an internal-link click guard.
- The confirmation screen shows the reference number. If email delivery is `failed` or
  `not-configured`, it says so plainly and offers a clearly labelled `[ SEND A COPY BY EMAIL ]`
  `mailto:` fallback. Delivery is never faked.
- No frontend secrets are used. All email sending happens on the server.

## Backend architecture

| File | Responsibility |
| --- | --- |
| `server/app.mjs` | Public journey upload/delete/submit routes and admin enquiry routes. |
| `server/journeyConfig.mjs` | Loads the shared catalogue and exposes journey helpers. |
| `server/journeyValidation.mjs` | Server-side field, conditional, attachment and submission validation. |
| `server/journeyService.mjs` | Persistence, duplicate handling, list/detail/stats, notes, status history, cleanup. |
| `server/notifications.mjs` | Structured journey email and notification logging. |
| `server/migrations/002_contact_requests.sql` | Requests, attachments and notification log. |
| `server/migrations/003_contact_request_admin.sql` | Staff notes and status events. |

### Data model

`contact_requests` stores the mapped contact columns (`full_name`, `organization`, `email`, `phone`,
`contact_preference`, `location`, `subject`, `estimated_budget`, `currency`, `timeline`, `priority`,
`status`) plus the full answer set as `values_json`. Generic answers stay JSON so new questions do
not require a migration. `submission_key` is unique and makes submissions idempotent.

`contact_request_attachments` starts with `request_id = NULL` and a `draft_token`. A successful
submission verifies that every attachment id belongs to the same draft and journey, then sets
`request_id`. Orphans older than 24 hours are deleted by the hourly cleanup job.

`contact_request_notifications` records every email attempt (`sent`, `failed` or `skipped`) with the
recipient and template. `contact_request_notes` and `contact_request_status_events` hold the internal
review trail.

### Public API

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/contact-requests/attachments` | Upload one or more files with `draftToken` and `journey`. |
| `DELETE` | `/api/contact-requests/attachments/:id` | Remove a draft attachment using `X-Draft-Token` and `X-Journey`. |
| `POST` | `/api/contact-requests` | Validate and store `{ journey, values, submissionKey, formStartedAt, privacyConsent, website }`. |

`values` contains the journey answers plus `attachmentIds` and `draftToken`. A successful submission
returns `{ duplicate, request: { id, journey, referenceNumber, subject, status, createdAt },
emailDelivery }`, where `emailDelivery` is `sent`, `failed`, `not-configured` or `duplicate`.
Repeated `submissionKey` values return HTTP 200 with the original reference and
`emailDelivery: 'duplicate'`.

### Admin API

All routes require an authenticated staff session. Mutations also require a same-origin request.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/enquiries` | Paginated list with search, journey, status and date filters. |
| `GET` | `/api/admin/enquiries/stats` | Totals, last seven days, new count and counts by journey. |
| `GET` | `/api/admin/enquiries/:id` | Request, attachments, notes, status history and notifications. |
| `PATCH` | `/api/admin/enquiries/:id` | Change status and optionally add a status note. |
| `POST` | `/api/admin/enquiries/:id/notes` | Add an internal note. |
| `GET` | `/api/admin/enquiries/:requestId/attachments/:attachmentId` | Private download; `?inline=1` for images. |

The staff UI lives at `/admin/enquiries` and `/admin/enquiries/:id`, with an **Enquiries** link in the
admin header. It supports filtering, statistics, status changes, notes, attachments and the
notification log. Admin pages are `noindex`.

## Email delivery

Journey notifications use the existing Resend configuration:

- `RESEND_API_KEY`
- `NOTIFICATION_FROM_EMAIL`
- `JOURNEY_NOTIFICATION_EMAIL` (optional; defaults to `kynxjones@gmail.com`)

The recipient default is the monitored inbox. The address displayed on the public site is
`techstuff.support@gmail.com`, while `mailto:` links use `kynxjones@gmail.com`; both are configured
in `src/content/company.ts`.

The email includes the journey, reference number, mapped contact details, all answered fields,
attachment count and a link to `/admin/enquiries/:id`. When Resend is not configured, the attempt is
logged as `skipped` and the page offers the mailto fallback. When delivery fails, it is logged as
`failed` and the submission is still stored.

## Security and privacy

- Server-side validation mirrors the client and never trusts hidden or conditional fields.
- Submission requires `privacyConsent === true`, a valid `submissionKey`, a minimum form dwell time
  and an empty honeypot field.
- Uploads are checked by extension and magic bytes. Allowed: PDF, PNG/JPG/WEBP, Word, Excel, CSV and
  text. Maximum 5 files, 10 MB each. Files with no content are rejected.
- Files are stored privately with random names outside the public build. There is no public URL.
  Downloads require a staff session and the request id must match the attachment owner.
- Draft attachment deletion requires the matching draft token and journey.
- Rate limits cover uploads, submissions and admin login.
- Admin sessions are HttpOnly cookies. Admin pages are `noindex` and protected by `RequireAdmin`.
- Internal notes are staff-only and are never included in client emails.
- Failed notifications never block a stored request.

## Tests

`npm run test:api` runs both suites:

- `tests/api.test.mjs` — product request desk.
- `tests/journeys.test.mjs` — journey validation, references, duplicate protection, uploads,
  cross-journey attachment rejection, private downloads, deletion rules, admin list/stats/detail,
  status history and notes.

The suites use an ephemeral SQLite database, delete delivery environment variables so no real email
is sent, and close the server and temp directory afterwards.

## Limitations

- Single-instance only: SQLite and local uploads are not shared between processes.
- Rate limits are in memory and reset on restart.
- Draft answers live in the visitor's browser; uploaded files are not restored with a draft.
- DOCX/XLSX validation confirms the ZIP signature only. Files are always downloaded as attachments,
  never executed or rendered.
- Email delivery depends on a verified Resend sender. Without it, the team must use the admin desk
  and the visitor must use the mailto fallback.
- There is no multi-factor authentication or self-service password reset for staff.
