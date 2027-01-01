# Next steps: Brainerd Snowplow

Start each Claude session with: "Read NEXT-STEPS.md and let's continue."

## Status
- [x] Intake questions answered (2026-12-10, in chat)
- [x] `CLAUDE.md`, `brand/BRAND.md` and `brand/tokens.css` filled in
- [x] Logos cropped and favicons made from the owner's files
- [x] First version built: home, get a quote, how it works, services, towns index, 10 town pages, for plow companies, privacy, terms, thanks, 404
- [x] Worker sends leads to Google Sheet, Slack and email (tested with stand-ins)
- [x] Domain DNS moved from Namecheap to Cloudflare; old DreamHost records deleted (2026-12-10)
- [x] Email Routing, Turnstile, Slack webhook, Apps Script deployed, Worker connected to GitHub `main`, five runtime secrets set
- [x] Site live at brainerdsnowplow.com; test lead arrived in Slack and email (2026-12-10)
- [ ] **Google Sheet not receiving leads yet.** Check the Worker's Observability log line `Google Sheet failed: ...` (table of causes in chat: bad token, access not "Anyone", wrong /exec URL)
- [ ] Push the Turnstile logging change (commit 601616b on `claude/trusting-curie-ivbgw0`) to `main` once the owner approves
- [ ] Check whether http:// redirects to https:// (Always Use HTTPS toggle couldn't be found in the dashboard)
- [ ] Owner: delete the unused build-time copies of the secrets (Settings > Build) if not done
- [ ] Owner: once happy with the new site, export anything wanted from the old WordPress and cancel DreamHost hosting
- [x] Real Turnstile site key on every form page
- [ ] Owner: decide the contact email for privacy/terms, and the legal name behind Brainerd Snowplow (TODO boxes on /privacy/ and /terms/)
- [ ] Owner: review privacy policy and terms (ideally with a lawyer)
- [ ] Owner: approve the promise "If no company covers your area, we'll let you know" (on thanks, FAQ, terms), or ask to remove it
- [ ] Submit the sitemap in Google Search Console, add DMARC record (setup guide step 8)
- [ ] Sign up the first plow companies

## Cost guide (/snow-plowing-cost/, added 2026-12-29)
- Copy from the owner's Claude Doc "Brainerd Snowplow: snow plowing cost guide". Prices are central Minnesota ranges, not Brainerd quotes: check them with a partner plow company.
- Each fall: update the price table, the year in the title tag, "Updated" date and dateModified in the JSON-LD.
- When /seasonal-vs-per-push-snow-plowing/ or /long-driveway-snow-plowing/ exist, add the links the Doc lists to the matching sections.

## Brainerd page rewrite and cabin page (added 2027-01-01)
- Copy from the owner's Claude Docs "snow plowing in Brainerd, MN page" and "lake cabin and seasonal home plowing page".
- Prices on both pages must match the cost guide. The Brainerd table reads the cost guide's rows; the cabin page's figures are typed in.
- The Brainerd snow rules were checked against city code on 2027-01-01. Re-check them each fall.
- The quote form has no message box, so both pages say to ask companies about extras when they get in touch. If a cabin option or a notes box is ever added to the form, update that wording (and the cost guide's "mention your driveway's length..." line).
- The long driveway page doesn't exist yet: the Brainerd page has no link to it.

## Open decisions
- Exclusive or shared leads. The consent text caps sharing at "up to three companies".
- Lead prices for per-lead and all-leads plans.
- Whether to add photos later (none for now).
- A vector (SVG) version of the logo, if the designer has one.

## Record
- Setup lessons: Worker secrets go in Settings > Variables and Secrets (runtime, type Secret), not Settings > Build; Text-type variables are wiped by each GitHub deploy.
- Domain: brainerdsnowplow.com, registered at Namecheap (renewal date: TODO)
- Cloudflare account: owner's
- Lead inbox: leads@brainerdsnowplow.com, forwarding to the owner's Gmail
- Analytics: Cloudflare Web Analytics (automatic setup, no code)
