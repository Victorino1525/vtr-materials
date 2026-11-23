# VTR NDT — App Spec

Business website + admin dashboard for Victor Technical Resources LLC (VTR NDT), www.VTRNDT.com.

## Public site (no account)
Routes: `/` home (approved refinery hero, 7 service icons, credibility band, featured services, industries, company info, CTA), `/services`, `/services/:slug` (pmi-xrf, libs, oes, hardness, ferrite, pt, traceability), `/about`, `/industries` (8 sections, anchors), `/contact`, `/quote`, `/demo`, `/confirmation?type=quote|demo|contact&ref=`, `/privacy`. No Visual Testing (VT) advertised.
- Quote: multipart POST `/api/quotes` (`data` JSON + `files[]`), ref `VTR-Q-YYMMDD-XXXXX`.
- Demo: multipart POST `/api/demos`, ref `VTR-D-…`, status pending until admin approves.
- Contact: JSON POST `/api/contact`, ref `VTR-M-…`.
- Spam: honeypot `website` field (400) + per-IP rate limit 8/10 min per form (429).
- Files: max 5 × 10 MB; pdf, png, jpg, jpeg, webp, heic, doc(x), xls(x), csv, txt, dwg, dxf; signature checked; stored in MongoDB GridFS bucket `attachments`; download only via admin route.

## Admin (`/admin`) — Emergent-managed Clerk, Google sign-in
Roles in `db.users` (admin|member). First admin = verified email in `ADMIN_EMAIL` (Victor@VTRNDT.com). Members get "Access restricted".
Tabs: Overview (totals, new, pending demos, unread msgs, recent), Quote Requests (filter service/status/date/search, status new→reviewing→quoted→approved→closed, private notes, attachment download, delete), Demo Requests (approve/decline/propose date+time+message → customer email), Contact Messages (search, mark read/resolved, delete), Team (role changes).
APIs: `/api/me`, `/api/admin/*`, `/api/users`, `/api/users/{id}/role` — all require Clerk bearer token.

## Email (Emergent managed Resend)
`lib/email.py` + `lib/notify.py`. Alerts → `BUSINESS_EMAIL`; customer ack for quote/demo; demo status emails. Status stored on each record (`sent|not_configured|paused|failed`) and shown honestly in confirmation page + admin.

## Config (backend/.env)
BUSINESS_EMAIL, PUBLIC_EMAIL, BUSINESS_PHONE (empty → placeholder), PUBLIC_WEBSITE, SITE_URL (email links), EMAIL_FROM_NAME, EMAIL_REPLY_TO, EMERGENT_EMAIL_KEY, ADMIN_EMAIL, CLERK_* (managed).
Content: `frontend/src/content/{site,services,industries}.ts`; service slugs mirrored in `backend/lib/catalog.py`.

## Phase 2 features
- Business phone `(409) 651-5084` (BUSINESS_PHONE env + site.ts default) → click-to-call in header, mobile menu, footer, contact.
- Finished reports: admin uploads on a quote (`POST /api/admin/quotes/{id}/reports`, multipart `file` + optional `message`, max 25 MB) → customer emailed private link `/report/{token}` (token stored as sha256 `reports.token_hash`, 30-day expiry). Public `GET /api/reports/{token}` (info) and `/download`; 404 invalid, 410 expired/revoked. Revoke: `POST /api/admin/quotes/{id}/reports/{report_id}/revoke`. Download count tracked.
- CSV export (respects current filters): `GET /api/admin/quotes/export.csv`, `GET /api/admin/demos/export.csv` (formula-injection safe, UTF-8 BOM).
- Calendar: approving a demo sets `ics_token`; customer + Victor emails include "Add to calendar" link `/api/calendar/{token}.ics` (America/Chicago window start, 1 h). Admin can also download `/api/admin/demos/{id}/invite.ics`.

## Phase 3 features
- Customer status page `/status` (footer link + "Track this request" on confirmation). `POST /api/status/lookup {reference, email}` (email case-insensitive; generic 404 on mismatch; 15/10 min per IP) → status, dates, services, demo times, report list (no notes/files/contact data). `POST /api/status/report-link {reference, email, report_id}` emails a fresh link ONLY to the email on file (3/hour per IP; 409 if VTR disabled the link).
- Admin "Resend" / "Send fresh link" on each report → `POST /api/admin/quotes/{id}/reports/{report_id}/resend`: new token (old link dies), new 30-day expiry, re-enables, emails customer. `lib/reports.py` holds shared logic; `send_count`, `last_sent_at` tracked.
- Morning follow-up: `.emergent/crons.yml` `stale-quote-summary` at `0 7 * * 1-5` America/Chicago → `POST /api/cron/stale-quotes` (Bearer WEBHOOK_CRON_SECRET, idempotent via `cron_runs.run_id`, 202 ack, background job). Emails BUSINESS_EMAIL a list of quotes with status `new` older than 2 days; no email when none.

## Data model
quotes / demos / messages: string `id`, unique `reference`, ISO-string `created_at`/`updated_at`, `status`, `notifications{business,customer}`, `notes[]` (quotes/demos), `attachments[]`.
