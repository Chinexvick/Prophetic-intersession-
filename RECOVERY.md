# Prophetic Intercession website — hosting & recovery guide

No passwords or keys are stored here. Ask the site administrator for account access.

## Where everything lives
Everything runs on one Cloudflare account (the same one that holds the domain).
| Part | Where |
|---|---|
| Website source code | GitHub repository `Chinexvick/Prophetic-intersession-` (folder `v5/` is the public site, `admin-app/` is the dashboard) |
| Public site | Cloudflare Pages project `prophetic-intercession` (root directory `v5`) at `propheticintercession.org` |
| Admin dashboard | Cloudflare Pages project `prophetic-intercession-admin` (root directory `admin-app`) at `admin.propheticintercession.org` |
| Database | Cloudflare D1 database `prophetic-intercession` (used by both projects) |
| Email | Resend, sending domain `propheticintercession.org` (records live in Cloudflare DNS) |
| YouTube auto-update | `cf-shared/handlers/youtube.js` (reads the YouTube channel feed, no key needed) |
| Page generator | `tools/build_v5.py` rebuilds every page of `v5/` |

Both Pages projects build from the GitHub branch automatically on every push.
Shared server code lives in `cf-shared/`; after editing it run `python3 tools/sync_cf.py` and commit.

## If the site goes down
1. Cloudflare dashboard → Workers & Pages → the project → **Deployments**. Open the last good deployment → **Rollback to this deployment**.
2. If the domain does not load, check Cloudflare DNS for `propheticintercession.org` (apex and `www` point at `prophetic-intercession.pages.dev`, `admin` at `prophetic-intercession-admin.pages.dev`) and that the domain has not expired.

## If the hosting account is lost
Create two Pages projects from the GitHub repository: root `v5` and root `admin-app`, build command `sh build.sh`, output `dist`. Create a D1 database, run `cf-shared/schema.sql` on it and put its id in both `wrangler.toml` files. Add the settings below, then re-attach the domains.

## Backups
The full site and its history are in the GitHub repository. Download a copy at any time with **Code → Download ZIP**. Keep a second copy of the ministry logo and photos (in `v5/assets/img`) in cloud storage.

## Admin dashboard
- Address: `admin.propheticintercession.org`. The super admin signs in with her email; the first time, an emailed 6-digit code lets her create her own password. She adds other admins/staff under **Team & access** and ticks what each may use.
- Code: `admin-app/admin/` (screens) and `cf-shared/handlers/` (server). Tables: `cf-shared/schema.sql`.
- Settings (Cloudflare → the Pages project → Settings → Variables and Secrets; **values are never stored in GitHub**):
  - `RESEND_API_KEY` – the email key used to send sign-in codes, invitations and alerts (resend.com → API Keys). `MAIL_FROM` is optional.
  - `PI_SALT` – any long random text (used when hashing visitor IPs for spam limits)
  - `ADMIN_URL` – `https://admin.propheticintercession.org` (the link put in emails)
  - `PI_DEBUG_CODES` – **never set this on the live site** (test sites only)
- If she is locked out and email is down: Cloudflare → Storage & Databases → D1 → `prophetic-intercession` → Console, run `update staff set password_hash = null, status = 'invited' where email = '...'`, then she repeats the first-time sign-in.
- Back up the data: D1 → the database → Time Travel (restore to any point in the last 30 days), or `wrangler d1 export prophetic-intercession --remote --output backup.sql`.

## Making changes
Page text and menus: `tools/build_v5.py`. Blog posts: `v5/assets/js/blog.js`. Events/programs: `v5/assets/js/events.js`. Giving details: `v5/assets/js/content.js`. After editing, run `python3 tools/build_v5.py` and deploy.

## Contacts to fill in
- Site administrator: ______  - Domain registrar login holder: ______  - Cloudflare account holder: ______

_Last reviewed: 2026-12-15._

