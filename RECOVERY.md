# Prophetic Intercession website — hosting & recovery guide

No passwords or keys are stored here. Ask the site administrator for account access.

## Where everything lives
| Part | Where |
|---|---|
| Website source code | GitHub repository `Chinexvick/Prophetic-intersession-` (folder `v5/` is the live site) |
| Hosting | Vercel project `prophetic-intercession` (serves the `v5` folder) |
| Domain | `propheticintercession.org`, DNS managed in Cloudflare, pointed at Vercel |
| YouTube auto-update | `v5/api/youtube.js` (runs on Vercel, reads the YouTube channel feed, no key needed) |
| Page generator | `tools/build_v5.py` rebuilds every page of `v5/` |

## If the site goes down
1. Open the Vercel project `prophetic-intercession` → **Deployments**.
2. Choose the last deployment marked **Ready** → **Promote to Production** (or **Instant Rollback**).
3. If the domain does not load, check in Cloudflare that the DNS records for `propheticintercession.org` match what Vercel shows under the project's **Domains** page, and that the domain has not expired.

## If the hosting account is lost
1. Create a new Vercel project from the GitHub repository above.
2. Set **Root Directory** to `v5`, framework **Other**, no build command.
3. Add the domain `propheticintercession.org` and update DNS in Cloudflare to the records Vercel shows.

## Backups
The full site and its history are in the GitHub repository. Download a copy at any time with **Code → Download ZIP**. Keep a second copy of the ministry logo and photos (in `v5/assets/img`) in cloud storage.

## Admin dashboard (Cloudflare Pages project `prophetic-intercession-admin`, D1 database `prophetic-intercession`; code shared in `cf-shared/`, run `python3 tools/sync_cf.py` after editing it)
- Address: `propheticintercession.org/admin`. The super admin signs in with her email; the first time, an emailed 6-digit code lets her create her own password. She adds other admins/staff under **Team & access** and ticks what each may use.
- Code: `v5/admin/` (screens) and `v5/api/` (server). The data lives in a Postgres database called `prophetic_intercession` on Neon (role `prophetic_app`). The table definitions are in `db/schema.sql`.
- Settings (Vercel project → Settings → Environment Variables; **values are never stored in GitHub**):
  - `DATABASE_URL` – connection string for the `prophetic_intercession` database (Neon console → Connection details; use the `prophetic_app` role)
  - `RESEND_API_KEY` – the email service key used to send sign-in codes and invitations (resend.com → API Keys). `MAIL_FROM` is optional.
  - `PI_SALT` – any long random text (used when hashing visitor IPs for spam limits)
  - `PI_DEBUG_CODES` – **never set this on the live site** (test sites only)
- If she is locked out and email is down: run `update staff set password_hash = null, status = 'invited' where email = '...'` in the Neon SQL editor, then she repeats the first-time sign-in.
- Back up the data: Neon console → Branches → create a branch/snapshot, or export with `pg_dump`.

## Making changes
Page text and menus: `tools/build_v5.py`. Blog posts: `v5/assets/js/blog.js`. Events/programs: `v5/assets/js/events.js`. Giving details: `v5/assets/js/content.js`. After editing, run `python3 tools/build_v5.py` and deploy.

## Contacts to fill in
- Site administrator: ______  - Domain registrar login holder: ______  - Cloudflare account holder: ______

_Last reviewed: 2026-12-15._

