# Handover checklist (when a client leaves)

Because the client already owns their accounts (see `account-ownership.md`), handover is mostly removing your access and giving them the code.

## Before you start
- [ ] Confirm in writing what's ending: hosting, updates, SEO, or everything. Confirm the end date.
- [ ] Settle any open invoices per the agreement.
- [ ] Ask who takes over (the client, or a new developer) and get their GitHub username if they want the code.

## Code
- [ ] **Transfer the GitHub repo** to the client's (or new developer's) GitHub account: **Settings > General > Danger Zone > Transfer ownership**. GitHub keeps redirects from the old address.
  - If they don't use GitHub, send a zip of the repo (**Code > Download ZIP**) instead.
- [ ] Make sure no secrets are in the repo. There shouldn't be: secrets live in Cloudflare.

## If the site stays on the client's Cloudflare (most cases)
- [ ] The Worker keeps running in their account. Nothing to move.
- [ ] **Disconnect the Worker's Git integration** from your GitHub, or reconnect it to the transferred repo, so future deploys come from the right place.
- [ ] Remove yourself: **Cloudflare > Manage Account > Members**.

## If they're moving to another host entirely
- [ ] Give them the repo (above). It's plain HTML and CSS, so any static host can serve it.
- [ ] Explain that the contact form runs on a Cloudflare Worker. A new host needs its own form handler.
- [ ] Don't delete anything in Cloudflare until their new site is live and DNS points to it.

## Other accounts
- [ ] Google Business Profile: remove yourself as Manager, after confirming they're the Primary owner.
- [ ] Search Console: remove yourself as a user, after confirming they're the Owner.
- [ ] Google Workspace or Microsoft 365: remove your admin account, after confirming they have a super admin login.
- [ ] Password manager: delete or hand over the client vault.

## Handover sheet (send to the client)
- [ ] **Their accounts:** Cloudflare, domain registrar, Google, and email.
- [ ] **Domain:** where it's registered and when it renews, with auto-renew confirmed on.
- [ ] **How the site deploys:** a push to GitHub `main` publishes it, via Cloudflare Workers Builds.
- [ ] **How the contact form works:** Turnstile, then the Worker, then Email Routing to their inbox. Name the secrets, never the values.
- [ ] **DNS records that matter:** website, email (MX/SPF/DKIM/DMARC) and the www redirect.
- [ ] Thank them, and ask for a review if the relationship ended well.
