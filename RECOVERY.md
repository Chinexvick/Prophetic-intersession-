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

## Making changes
Page text and menus: `tools/build_v5.py`. Blog posts: `v5/assets/js/blog.js`. Events/programs: `v5/assets/js/events.js`. Giving details: `v5/assets/js/content.js`. After editing, run `python3 tools/build_v5.py` and deploy.

## Contacts to fill in
- Site administrator: ______  - Domain registrar login holder: ______  - Cloudflare account holder: ______

_Last reviewed: 2026-12-15._

_Auto-deploy test 2._
