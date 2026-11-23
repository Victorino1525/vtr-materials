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

## Data model
quotes / demos / messages: string `id`, unique `reference`, ISO-string `created_at`/`updated_at`, `status`, `notifications{business,customer}`, `notes[]` (quotes/demos), `attachments[]`.
