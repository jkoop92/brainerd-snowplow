# Next steps: Brainerd Snowplow

Start each Claude session with: "Read NEXT-STEPS.md and let's continue."

## Status
- [x] Intake questions answered (2026-12-10, in chat)
- [x] `CLAUDE.md`, `brand/BRAND.md` and `brand/tokens.css` filled in
- [x] Logos cropped and favicons made from the owner's files
- [x] First version built: home, get a quote, how it works, services, towns index, 10 town pages, for plow companies, privacy, terms, thanks, 404
- [x] Worker sends leads to Google Sheet, Slack and email (tested with stand-ins)
- [ ] Owner: domain DNS moved from Namecheap to Cloudflare (`docs/lead-pipeline-setup.md` step 1)
- [ ] Owner: Email Routing, Turnstile, Google Sheet script, Slack webhook, secrets (steps 2 to 6)
- [ ] Replace the Turnstile test site key on every form page with the real one
- [ ] Owner: decide the contact email for privacy/terms, and the legal name behind Brainerd Snowplow (TODO boxes on /privacy/ and /terms/)
- [ ] Owner: review privacy policy and terms (ideally with a lawyer)
- [ ] Owner: approve the promise "If no company covers your area, we'll let you know" (on thanks, FAQ, terms), or ask to remove it
- [ ] Launch test from the checklist in step 8, then submit the sitemap in Search Console
- [ ] Sign up the first plow companies

## Open decisions
- Exclusive or shared leads. The consent text caps sharing at "up to three companies".
- Lead prices for per-lead and all-leads plans.
- Whether to add photos later (none for now).
- A vector (SVG) version of the logo, if the designer has one.

## Record
- Domain: brainerdsnowplow.com, registered at Namecheap (renewal date: TODO)
- Cloudflare account: owner's
- Lead inbox: leads@brainerdsnowplow.com, forwarding to the owner's Gmail
- Analytics: Cloudflare Web Analytics (automatic setup, no code)
