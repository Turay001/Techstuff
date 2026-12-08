# TechStuff Placeholder Register

**Prepared:** 3 December 2026  
**Rule:** Unconfirmed information is stored as `null` or an empty collection and rendered with a deliberate public fallback. Internal `[PLACEHOLDER]` tokens must never appear in public copy.

**Verification:** `Select-String` across `src/`, `index.html` and `public/` finds no public placeholder tokens. The only `[PLACEHOLDER]` text is a code comment in `src/content/company.ts` that explains the policy.

---

## 1. Confirmed information currently published

| Item | Value | Source |
| --- | --- | --- |
| Company name | TechStuff | `src/content/company.ts` |
| Tagline | Smart Tools. Real Impact. | `src/content/company.ts` |
| Founding year | 2022 | `src/content/company.ts` |
| Origin | University of Management and Technology (UNIMTECH), Sierra Leone | `src/content/company.ts` |
| Base | Freetown, Sierra Leone | `src/content/company.ts` |
| WhatsApp | +232 74 260 405 | `src/content/company.ts` |
| Academy course | TechStuff OS Installation MasterClass | `src/content/academy.ts` |
| Academy fee | NLe 650 | `src/content/academy.ts` |
| Registration deadline | 15 December 2026 | `src/content/academy.ts` |
| Start date | 2 January 2027 | `src/content/academy.ts` |
| Duration | 10 training days over two weeks | `src/content/academy.ts` |
| Maximum participants | 100 | `src/content/academy.ts` |
| Format | In-person training | `src/content/academy.ts` |
| Payment | Orange Money only · +232 74 260 405 · Alimamy Turay | `src/content/academy.ts` |
| Registration URL | `/os-masterclass/` (live on `techstuff.tech`) | `src/content/academy.ts` |
| Product names | Celebr; School Management System | `src/content/products.ts` |
| Founder names | Alimamy Turay, Osman Jalloh, Alusine J. Will, Mohamed S. Bah, Morice Conteh | `src/content/team.ts` |

The WhatsApp number and `https://techstuff.tech/os-masterclass/` returned HTTP 200 during QA on 8 December 2026.

---

## 2. Outstanding placeholders

Priority key: **P0** = launch blocker, **P1** = needed for a credible launch, **P2** = valuable but not blocking.

| ID | Item | Current public fallback | Where it appears | Source file | Owner action | Priority |
| --- | --- | --- | --- | --- | --- | --- |
| P-01 | Public domain / website URL | “Website domain: to be confirmed” | Footer, Contact | `src/content/company.ts` (`website`) | Confirm domain and set `VITE_SITE_URL` | P0 |
| P-02 | Official email | “Official email to be confirmed”; forms use WhatsApp | Contact, footer, partnerships, form handoff | `src/content/company.ts` (`email`) | Confirm address and set `VITE_CONTACT_EMAIL` | P0 |
| P-03 | Office address | “Office address to be confirmed” | Contact; Organisation facts note | `src/content/company.ts` (`location.address`) | Supply full address or confirm remote-only operation | P1 |
| P-04 | Company registration number and legal status | “Registration number and legal status are pending confirmation and are not published.” | About; legal note | `src/content/company.ts` (`registration`) | Supply registration details after legal review | P1 |
| P-05 | Team roles, biographies, photographs, profile links | “Founding team member — role to be confirmed”; “Biography to be confirmed.”; initials used instead of photos | About → Team | `src/content/team.ts` | Provide role, short bio, photo and optional links for each founder | P1 |
| P-06 | Team size confirmation | “9 people” plus “Team size has been supplied as 9 and is awaiting final confirmation.” | About | `src/content/team.ts` (`size`, `sizeNote`) | Confirm current headcount | P1 |
| P-07 | Service availability and pricing | “Scope on request”; “confirmed on enquiry” | Services list, service detail | `src/content/services.ts` | Confirm which services are currently available and whether any pricing can be published | P1 |
| P-08 | Product status | “Status to be confirmed” | Products list, product detail | `src/content/products.ts` | Confirm concept / development / beta / live / paused for each product | P1 |
| P-09 | Product features and maturity | “Conceptual platform features” / “Potential product capabilities” | Celebr, School Management System | `src/content/products.ts` | Confirm which features exist and which remain conceptual | P1 |
| P-10 | Product pricing and launch dates | “Pricing to be confirmed”; “Launch date to be confirmed” | Product detail | `src/content/products.ts` | Supply only if approved for publication | P2 |
| P-11 | Product URLs, logos and cover images | No external product links or imagery | Product detail | `src/content/products.ts` | Supply assets and approved links | P2 |
| P-12 | Portfolio case studies | “Case studies are being documented.” | Portfolio | `src/content/portfolio.ts` | Supply verified client, scope, approach, outcome and approval to publish | P1 |
| P-13 | Clients, testimonials, certifications, statistics | Not published | Portfolio and throughout | — | Supply written evidence and permission, or leave unpublished | P2 |
| P-14 | Academy venue | “To be confirmed” | Academy course facts and batches | `src/content/academy.ts` (`venue`) | Confirm training venue before registration closes | P0 |
| P-15 | Academy session times | “To be confirmed” | Academy course facts and batches | `src/content/academy.ts` (`sessionTimes`) | Confirm morning/afternoon times | P0 |
| P-16 | Batch seat availability | “availability to be confirmed” | Academy batch cards | `src/content/academy.ts` (`batches[].seats`) | Confirm seats per batch | P1 |
| P-17 | Academy certificates / assessment | “Certificate and learning-opportunity details will be published when the Academy confirms its assessment and certification process.” | Academy | `src/content/academy.ts` (`certificates`) | Confirm certificate or assessment policy | P1 |
| P-18 | Other Academy programmes | “Details to be confirmed” | Academy programme collection | `src/content/academy.ts` | Confirm schedule, fee and status for AI, web development, maintenance and networking courses | P2 |
| P-19 | Partnership terms and eligibility | Generic opportunity descriptions and three-step process | Partnerships | `src/content/partnerships.ts` | Confirm categories, eligibility and approval process | P2 |
| P-20 | Social media profiles | Section hidden when `company.social` is empty | Footer/Contact | `src/content/company.ts` (`social`) | Supply verified profile URLs | P2 |
| P-21 | Form backend endpoint | Forms open a prepared WhatsApp/email message and state nothing was submitted | Contact, Partnerships | `src/lib/enquiry.ts` (`VITE_CONTACT_ENDPOINT`) | Supply an endpoint that accepts JSON POST, or approve the handoff permanently | P1 |
| P-22 | Privacy, Terms and Accessibility review | Pages state that owner/legal review is required | Legal pages | `src/pages/*.tsx` | Legal/owner review before launch | P0 |
| P-23 | Absolute social metadata | Runtime metadata uses the current origin; static `index.html` uses relative image paths | All routes / shared links | `index.html`, `src/lib/seo.ts` | Set `VITE_SITE_URL`; consider pre-rendering for crawlers that do not execute JavaScript | P1 |
| P-24 | Sitemap/robots absolute URLs | Relative until `VITE_SITE_URL` is set | `public/sitemap.xml`, `public/robots.txt`, post-build step | `scripts/generate-seo.mjs` | Set `VITE_SITE_URL` in `.env.production` | P0 |

---

## 3. How each fallback is rendered

| Fallback | Used for | Example |
| --- | --- | --- |
| “To be confirmed” | Course venue, session times, dates, fees | `<PendingValue value={null}>To be confirmed</PendingValue>` |
| “Scope on request” | Service availability and pricing | Service status badge |
| “Status to be confirmed” | Product status | Product status badge |
| “Case studies are being documented.” | Empty portfolio | Portfolio empty state |
| “Official email to be confirmed” | Missing email | Contact/footer |
| “Website domain to be confirmed” | Missing public domain | Footer |
| “Office address to be confirmed” | Missing address | Contact |
| “Registration closed” | Course not open | Academy CTA |

`PendingValue` renders the fallback only when the configured value is empty, so replacing `null` with real data automatically removes the public fallback.

---

## 4. Activation checklist

### Before launch (P0)

- [ ] Set `VITE_SITE_URL` in `.env.production`; rebuild; confirm `dist/sitemap.xml` and `dist/robots.txt` contain absolute URLs.
- [ ] Set `VITE_CONTACT_EMAIL` or confirm WhatsApp-only contact.
- [ ] Confirm Academy venue and session times, or state clearly that they will be communicated after registration.
- [ ] Complete legal/owner review of Privacy, Terms and Accessibility.

### For a credible launch (P1)

- [ ] Supply team roles and short biographies.
- [ ] Confirm service availability.
- [ ] Confirm product status and feature maturity.
- [ ] Approve at least one portfolio case study or keep the honest empty state.
- [ ] Connect a form endpoint or formally approve the WhatsApp handoff.
- [ ] Confirm office address and registration details.

### Later improvements (P2)

- [ ] Product pricing, launch dates and assets.
- [ ] Batch seat counts.
- [ ] Certificate/assessment policy.
- [ ] Additional Academy schedules.
- [ ] Partnership terms.
- [ ] Social profiles.
- [ ] Client logos/testimonials with written approval.
- [ ] Certification and statistics only with evidence.

---

## 5. Guardrails

1. Do not replace a fallback with invented data.
2. Do not expose internal tokens such as `[PLACEHOLDER]`, `TODO` or `TBD` in public copy.
3. Do not publish a price, date, venue or availability claim that is not in the content layer.
4. Do not claim a form was submitted unless the configured endpoint returned success.
5. Do not add client names, testimonials, statistics or certifications without written approval.
6. When a fact is confirmed, update the content file **and** remove the row from this register.
