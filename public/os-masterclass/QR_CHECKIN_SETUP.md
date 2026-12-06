# QR check-in setup and redeploy

This repository is **private**. No deployment has been created automatically. The
changes below are source-ready only until you explicitly authorize a deployment.

## 1. Add two Script Properties

In the Apps Script editor: **Project Settings > Script Properties > Add script property**.

| Property | Value | Notes |
| --- | --- | --- |
| `QR_SIGNING_SECRET` | A long random string, at least 16 characters (32+ recommended) | Used by `Utilities.computeHmacSha256Signature` to sign every Registration ID. Never put it in `Code.gs`, either HTML file, or this repo. |
| `ADMIN_PIN` | 4–12 digits | Required only on the check-in card to mark attendance. It is posted in the form body, never in the scan URL. |

Example generation (run locally, not in source control):
`openssl rand -hex 32`

Existing properties `SPREADSHEET_ID`, `RECEIPT_FOLDER_ID`, `ADMIN_NOTIFY_EMAIL` and
`WHATSAPP_GROUP_LINK` are unchanged. The health check lists missing values as
`configIssues`; it does not reveal their contents.

## 2. Authorize and initialize the new sheet

1. Paste the complete `Code.gs` into the Apps Script editor.
2. Run `setupSpreadsheet()` once. It preserves all existing rows, verifies the
   original 38 headers and creates the new **Attendance** sheet with headers
   `Timestamp | Registration ID | Full Name | Day | Action`.
3. Run `authorizeOnce()`. Approve Sheets, Drive and Gmail access. The log should
   end with `Configuration check: OK` and `Attendance sheet ready: Attendance`.

## 3. Publish the updated pages

`os-masterclass-registration.html` and `index.html` must remain byte-for-byte
identical. Publish the sanitized `index.html` to the public site repository.

The pass loads **pinned** `qrcode-generator` 1.4.4 from cdnjs, generates the code
locally at error-correction level **H**, draws a **4-module white quiet zone**,
uses dark `#0d1526` modules on white, and exports a PNG via canvas. The QR encodes
only:

```
{WEB_APP_URL}?action=checkin&id=TS-OS-2026-XXXX&sig=<64-hex HMAC>
```

New IDs use `TS-OS-2026-XXXX`. Legacy `TS2026-XXXX` passes remain scannable and
are verified with the same secret; do not reissue the legacy prefix.

## 4. Redeploy the Web App

**Deploy > Manage deployments > pencil > Version: New version > Deploy.**

- Execute as: **Me**
- Who has access: **Anyone**
- The existing `/exec` URL normally stays the same. If it changes, update
  `GOOGLE_SCRIPT_URL` in **both** HTML files and republish the public site.

Health check at the `/exec` URL should report:

- `status: ok`
- `version: 5`
- `codeDigits: 6`
- `configIssues: []`
- `registration.idPrefix: "TS-OS-2026"`
- no `spreadsheetId` or private values in the response

Verified on 2026-11-27 after the operator's manual deployment: `status: ok`,
`version: 5`, `configIssues: []`, `registration.idPrefix: "TS-OS-2026"`,
`registration.open: true`. No automatic deployment was performed by this repo.

## 5. What the check-in card does

`action=checkin` validates the HMAC before touching participant data. Only
`VERIFIED` rows produce the green card. PENDING/REJECTED/invalid codes produce a
red card without a name, phone number, email address, receipt link, passport
photo, or admin PIN.

The green card shows name, Registration ID, cohort, skill level, tracks, laptop
or lab workstation, Orange Money status, verification timestamp, Week 1/Week 2
chips with chosen tracks highlighted, and a Day 1–10 attendance log with progress
bar. The admin form selects the day and requires `ADMIN_PIN`; one check-in per
calendar day is allowed, and a repeat shows `Already checked in at HH:MM` without
creating a second row.

Rate limits: 10 repeated invalid scans of the same signature and 5 wrong PIN
attempts pause that key for 15 minutes. Apps Script Web Apps do not expose a
client IP to `doGet`, so scan limits are keyed by signature.

## 6. Email QR

The confirmation email embeds a hosted QR image from `api.qrserver.com` with
`ecc=H`, `qzone=4`, dark-on-white colours and the same signed URL. That service
receives the signed URL only — no personal details. If an email client blocks
external images, the email also includes a plain check-in link with the same
signed URL and prints the Registration ID under the QR.

## 7. Verification already run

A mock harness exercised the raw `Code.gs` with Apps Script APIs stubbed:
**55/55 checks passed**, covering a valid scan, tampered signature, edited ID,
pending row, invalid-scan rate limiting, wrong PIN, successful attendance write
and duplicate check-in. See
`reports/OS_MASTERCLASS_QR_CHECKIN_MOCK_REPORT.md`. This was a logic mock only;
no live deployment or live participant data was used.

## Product note

The programme is **10 days over 2 weeks (5 days per week)** in both the backend
and the page. The check-in card shows Week 1/Week 2 chips matching the two-week
curriculum. Keep `CONFIG.DURATION_DAYS`, `CONFIG.DURATION_WEEKS`,
`CONFIG.WEEKS` and `WEEKS` in sync when the duration changes again.
