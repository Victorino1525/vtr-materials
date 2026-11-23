# VTR NDT Website — Owner Guide

## 1. Updating content
| What | Where |
|---|---|
| Business phone (shows click-to-call everywhere) | Manage → Secrets / `backend/.env`: `BUSINESS_PHONE=(409) 555-0100` — or `frontend/src/content/site.ts` → `phone` |
| Public email / website text | `PUBLIC_EMAIL`, `PUBLIC_WEBSITE` env, or `site.ts` |
| Where alerts are delivered | `BUSINESS_EMAIL` (currently Victor@VTRNDT.com) |
| Service text, capabilities, photos | `frontend/src/content/services.ts` (add a service here **and** its slug in `backend/lib/catalog.py`) |
| Industries | `frontend/src/content/industries.ts` |
| Images | `frontend/public/img/` (hero = `hero.webp`, logo = `vtr-logo.png`) |
| Homepage / About wording | `frontend/src/content/site.ts` (`APPROVED_DESCRIPTION`, `COMPANY_INTRO`) |

## 2. Daily admin tasks
- **Send a finished report:** Quote Requests → open the request → "Finished reports" → choose file → Upload & email link. The customer gets a private link that works for 30 days. Use "Disable link" to turn it off early.
- **Spreadsheet export:** set the filters you want on Quote Requests or Demo Requests → "Export CSV (current filters)". The file opens in Excel or Google Sheets.
- **Calendar:** when you approve a demo, both you and the customer get an email with an "Add to calendar" button (works in Google, Outlook and Apple Calendar). You can also download the invite from the demo's detail panel.
- **Resend a report link:** in "Finished reports", click "Resend" (or "Send fresh link" once a link has expired or been disabled). The customer gets a new 30-day link and the old one stops working.
- **Morning follow-up email:** at 7:00 AM Central, Monday–Friday, you get a list of quote requests still marked "New" after more than 2 days. No email is sent on days when nothing is waiting. Change a request's status to stop it appearing.
- **Customer self-service:** customers can check their request at `/status` (footer link "Check Request Status") using their reference number and email. They can also have an expired report link re-sent to the email on file.

## 3. Admin access
Go to `/admin` → "Continue with Google" using **Victor@VTRNDT.com** (must be a Google account on that address). That email becomes admin automatically. Promote other staff on the dashboard's **Team** tab after they sign in once. To add another first admin on the live site: Manage → Secrets → `ADMIN_EMAIL` (comma-separated) → republish.

## 4. Connecting VTRNDT.com through Cloudflare
1. Deploy the app in Emergent (Deploy button) and open **Custom Domain** → add `www.vtrndt.com` (and `vtrndt.com`).
2. Emergent shows the DNS records to create. In Cloudflare → DNS, add them exactly (typically a CNAME for `www` and the apex record/flattened CNAME).
3. Set those records to **DNS only (grey cloud)** until Emergent shows the domain as verified and SSL is issued; then you may enable proxy (orange cloud) with SSL mode **Full (strict)**.
4. Add a Cloudflare redirect rule `vtrndt.com/*` → `https://www.vtrndt.com/$1` (301) so one canonical domain is used.
5. After going live, set `SITE_URL=https://www.vtrndt.com` in Manage → Secrets (Live) so admin links in emails point to your domain, then republish.
6. Submit `https://www.vtrndt.com/sitemap.xml` in Google Search Console.

## 5. Deployment checklist
- [x] Database, file storage (private, in database), forms, admin dashboard — working
- [x] Transactional email (Emergent managed) — working in preview
- [x] Admin sign-in (Emergent managed Google sign-in) — production keys are applied automatically on deploy
- [x] **Business phone number** — (409) 651-5084 is live (change via `BUSINESS_PHONE`)
- [ ] **SITE_URL** → `https://www.vtrndt.com` after the domain is connected (report links and "Add to calendar" links use it)
- [ ] Optional: `EMAIL_REPLY_TO` if replies should go to a different inbox (currently Victor@VTRNDT.com)
- [ ] Optional: calendar integration for confirmed demos (not connected — demos are confirmed manually)
- [ ] Victor signs in to `/admin` on the live site once with Google (Victor@VTRNDT.com)
- [ ] Domain + SSL via Cloudflare (section 4)
- Note: on preview the sign-in uses a development instance; live users sign in separately after publish.
