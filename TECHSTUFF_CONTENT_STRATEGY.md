# TechStuff Content Strategy

**Prepared:** 3 December 2026  
**Applies to:** TechStuff Services, TechStuff Products and TechStuff Academy  
**Companion documents:** [Content audit](./TECHSTUFF_CONTENT_AUDIT.md) · [Placeholder register](./TECHSTUFF_PLACEHOLDER_REGISTER.md) · [Implementation report](./TECHSTUFF_IMPLEMENTATION_REPORT.md)

---

## 1. Strategic position

**TechStuff is a Sierra Leonean technology company that builds practical digital solutions, delivers technology services and develops technical capability.**

The website should read as one company with three connected offers, not three unrelated businesses:

| Division | Role in the story | Primary conversion |
| --- | --- | --- |
| **TechStuff Services** | Solve concrete technology problems for organisations | Start a project / discuss a scope |
| **TechStuff Products** | Turn recurring problems into reusable digital products | Discuss a product / register early interest |
| **TechStuff Academy** | Build practical capability in people and teams | Register for an open course / ask about enrolment |

The unifying idea is **“technology built for real problems.”** It is concrete, defensible and does not depend on unverified claims.

---

## 2. Audiences and jobs to be done

### A. Businesses and institutions

*Job:* “I have an operational problem and need a competent team to build, fix or advise.”

Needs:
- Clear service categories and deliverables.
- Evidence of a practical, problem-first approach.
- A low-friction way to start a conversation.
- Confidence that pricing and scope will be agreed honestly.

Primary paths: Home → Services → Service detail → Contact.

### B. Product evaluators and early adopters

*Job:* “I want to know whether Celebr or the School Management System solves my need and whether it is available.”

Needs:
- Honest product status.
- Separation of confirmed features from concept features.
- A way to discuss the product without a fake “buy” flow.

Primary paths: Home → Products → Product detail → Contact.

### C. Learners and training sponsors

*Job:* “I want a practical course with a clear fee, date, payment method and registration path.”

Needs:
- Course status, duration, fee, deadline, start date, format, venue and session times.
- Payment method and support contact.
- Explicit statement of what is confirmed and what is still pending.
- A registration link that works.

Primary paths: Home → Academy → Registration / WhatsApp.

### D. Partners, sponsors and institutions

*Job:* “I want to explore a collaboration that fits my organisation’s goals.”

Needs:
- Clear partnership categories.
- A realistic process with no implied commitment.
- Direct contact and a structured enquiry form.

Primary paths: Home → Partnerships → Partnership enquiry.

---

## 3. Messaging hierarchy

Every page should answer these questions in order:

1. **What is this?** — a plain-language page title and one-sentence intro.
2. **Who is it for?** — the audience stated without jargon.
3. **What is delivered?** — concrete services, products or course outcomes.
4. **How does TechStuff work?** — the practical, problem-first approach.
5. **What is confirmed?** — only verified facts; everything else is explicitly pending.
6. **What should I do next?** — one primary action, with a secondary low-commitment path.

### Voice

- Direct, calm and specific.
- Plain English first; technical terms only when they add meaning.
- No hype, no superlatives without evidence, no invented urgency.
- Sentence case for body copy; monospaced uppercase reserved for labels and interface metadata.
- “We” for the company, “you” for the reader.

### Claims policy

| Claim type | Rule |
| --- | --- |
| Company facts | Publish only when supplied by the owner or already evidenced in the repository |
| Clients, testimonials, logos | Never publish without written approval |
| Prices | Publish only when confirmed; otherwise use “Scope on request” |
| Statistics, certifications, awards | Do not publish without evidence |
| Product features | Label concept/potential features clearly |
| Course facts | Publish from the editable course record only |
| Availability | Use explicit status language, not implied availability |

---

## 4. Information architecture

### Primary navigation

`About · Services · Products · Academy · Portfolio · Partnerships · Contact`

Rationale:
- Services, Products and Academy are first-class divisions.
- Portfolio holds verified work without pretending the company has a separate “projects” brand.
- Partnerships has a dedicated route because it has a distinct audience and form.
- Contact remains one click from every page.

### Route map

| Route | Purpose |
| --- | --- |
| `/` | Brand narrative, three divisions, selected services/products, Academy pathway, contact |
| `/about` | Story, mission, vision, values, approach, founding team, organisation facts |
| `/services` | Service catalogue and engagement approach |
| `/services/:slug` | One service: scope, deliverables, technologies, outcomes, audience, status |
| `/products` | Product collection and pipeline |
| `/products/:slug` | One product: status, description, features, pricing/launch placeholders |
| `/academy` | Training areas, featured course, payment, batches, other programmes |
| `/portfolio` | Verified case studies and work types |
| `/partnerships` | Partnership categories, process and enquiry form |
| `/contact` | Direct channels and enquiry form |
| `/faq` | Cross-division questions |
| `/privacy`, `/terms`, `/accessibility` | Legal and accessibility information |

Legacy URLs `/divisions`, `/divisions/:slug`, `/projects` and `/shop` redirect to their closest new equivalents so existing links do not break.

---

## 5. Page briefs

### Home

**Job:** establish what TechStuff is, show the three divisions and route visitors to the right next step.

Content order:
1. Hero: company name, positioning line, Sierra Leone location, primary CTA.
2. Manifesto: the practical problem-solving promise.
3. Divisions: Services / Products / Academy, each with a direct link.
4. Offerings: selected service capabilities.
5. Products: Celebr and School Management System with honest status.
6. Academy: training pathway and current course prompt.
7. Contact: WhatsApp and enquiry CTA.

Avoid: a wall of abstract capability language; product claims that imply availability.

### About

**Job:** make the company credible and human without inventing history.

Include: origin (2022, UNIMTECH), location (Freetown), mission, vision, values, approach, founding team names, honest note that roles/biographies are pending.

Avoid: “world-class”, “leading”, invented client counts, invented awards.

### Services

**Job:** help a visitor recognise their problem and choose a relevant service.

Each service record should include: name, summary, description, deliverables, technologies, outcomes, audience, status and status note.

Pricing: “Scope on request” until real pricing is approved.

### Products

**Job:** show product direction without overstating readiness.

Each product record should include: name, category, short/full description, status, features label, features, pricing, launch date, URLs, logo/cover image and CTA text.

Concept features must be labelled as conceptual or potential.

### Academy

**Job:** convert an interested learner into a registration or a support conversation.

Required course fields: status, registration open flag, description, duration, fee, registration deadline, start date, maximum participants, format, venue, session times, topics, batches, registration URL, payment details, support phone, notes.

Current confirmed course data is stored only in `src/content/academy.ts`.

Avoid: implying a venue, session time or seat count that has not been confirmed.

### Portfolio

**Job:** publish verified work only.

Until case studies are approved, show a deliberate empty state that explains the standard. Work types can describe the categories of work TechStuff takes on.

### Partnerships

**Job:** make collaboration legible and low-pressure.

Show opportunity types, a three-step process (“start a conversation”, “explore fit”, “agree next steps”) and a structured enquiry form.

Avoid: implying an existing partner roster or guaranteed outcomes.

### Contact

**Job:** remove friction.

Provide WhatsApp, email (when confirmed), location, office address status and a form. The form must never claim a message was sent unless a backend confirmed it.

### FAQ

**Job:** answer cross-division questions that would otherwise become support messages.

Prioritise: what TechStuff does, where it is based, how to start, product availability, Academy enrolment, service pricing, partnerships and portfolio evidence.

---

## 6. Conversion strategy

### Primary channel

WhatsApp `+232 74 260 405` is the verified, lowest-friction channel and is used consistently in the header/footer, contact page and form fallback.

### Form behaviour

| Configuration | Behaviour | Public wording |
| --- | --- | --- |
| `VITE_CONTACT_ENDPOINT` set | JSON POST to the endpoint | “Submitted successfully” only after an OK response |
| No endpoint, email set | Opens a prepared `mailto:` message | “Nothing is submitted until you send it” |
| No endpoint, no email | Opens WhatsApp with a prepared message | “Nothing is submitted until you press send” |

This avoids a fake success state and keeps the site honest before a backend exists.

### Academy conversion

- Open course: primary CTA goes to the configured registration URL.
- Closed/planned course: CTA routes to contact or WhatsApp.
- Payment details are visible only when supplied.
- Registration is explicitly “confirmed only after payment verification”.

### Secondary paths

- Services → Portfolio → Contact.
- Products → Contact.
- Academy → WhatsApp / Contact.
- Partnerships → Partnership form.

---

## 7. SEO strategy

### Search intent themes

- Software and web development in Sierra Leone / Freetown.
- AI and workflow automation for businesses.
- IT support, computer repair and networking.
- Technology consulting and digital transformation.
- Computer/OS training and practical technology courses.
- School management systems and celebration/event marketplaces.

### On-page rules

- One `<h1>` per page.
- Route-specific title and description.
- Canonical URL per route when a public origin is configured.
- Open Graph and Twitter metadata per route.
- Descriptive internal links; no “click here”.
- Structured data for the organisation in `index.html`.
- Sitemap contains only indexable public routes; 404 is `noindex, nofollow`.

### Domain dependency

`VITE_SITE_URL` must be set before launch. The build then rewrites sitemap and robots URLs to absolute values. Until then, local builds intentionally keep relative URLs rather than inventing a domain.

### Content that should not be indexed

- 404 page.
- Any future internal preview or draft route.

---

## 8. Editorial governance

### Source of truth

All public content lives in `src/content/`. Presentation components should not contain company facts, prices, dates or course details.

### Change workflow

1. Owner supplies or confirms the fact.
2. Editor updates the relevant content file.
3. Editor removes the corresponding item from the placeholder register.
4. Run `npm run build` and the browser QA scripts.
5. Review the affected page at desktop, tablet and mobile widths.

### Review cadence

| Content | Suggested review |
| --- | --- |
| Academy course dates, fees, batches | Before every intake and immediately after any change |
| Product status and features | Quarterly, or when a product milestone changes |
| Service availability and scope | Quarterly |
| Team roles and biographies | When a person joins, leaves or changes role |
| Contact details and domain | Before launch and whenever they change |
| Legal pages | At launch and at least annually |

### Ownership

| Area | Owner |
| --- | --- |
| Company facts, registration, contact | TechStuff leadership |
| Services and pricing | Service lead |
| Products | Product lead |
| Academy courses and payment | Academy lead |
| Portfolio approvals | Leadership + client approval |
| Legal/accessibility | Owner with legal review |

---

## 9. Launch readiness checklist

- [ ] Confirm public domain and set `VITE_SITE_URL`.
- [ ] Confirm official email and set `VITE_CONTACT_EMAIL`.
- [ ] Connect `VITE_CONTACT_ENDPOINT` or approve the WhatsApp/email handoff.
- [ ] Confirm office address and registration details.
- [ ] Approve team roles, biographies and photographs.
- [ ] Confirm Academy venue, session times and batch seat counts.
- [ ] Confirm product status and whether any features are live.
- [ ] Approve at least one portfolio case study, or keep the honest empty state.
- [ ] Legal review of privacy, terms and accessibility pages.
- [ ] Re-run build, lint and browser QA after content changes.
