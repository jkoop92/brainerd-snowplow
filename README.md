# 218 Web Design: client site template

This is the starting point for every client website from 218 Web Design.

**Guiding rule: make it effortless for non-technical clients.** Their whole job is a short form, 2 short calls, texting photos, clicking a couple of links, and replying to a preview in plain words. 218 Web Design does everything else, while the client still owns every account. It's the same setup as 218webdesign.com:
- plain HTML and CSS with no build step
- hosted on Cloudflare
- a small Worker for the contact form
- brand rules in `brand/`
- a `CLAUDE.md` so any Claude session can work on the site

## Starting a new client

1. **Proposal and agreement.** After the free mockup, send the proposal (`docs/proposal-template.md`). Once accepted, send the service agreement (`docs/service-agreement-template.md`, attorney-reviewed) and the deposit invoice.
2. **Intake.** Send the 8-question quick form, then hold the 20-minute kickoff call (`docs/intake-questionnaire.md`). The client texts or emails photos; you write all the copy.
3. **Accounts.** Hold the 20-minute setup call (`docs/setup-call.md`). You create the accounts with the client's email while they click verification links. See `docs/account-ownership.md` for who owns what.
4. **Repo.** If you didn't already create it for the free mockup, click **Use this template** on GitHub and create the client's repo, e.g. `lakeside-plumbing-site`. Keep it private.
5. **Set up the copy.** In the new repo:
   - Fill in `brand/BRAND.md` and the colours in `brand/tokens.css`.
   - Swap the logo in `brand/logos/`.
   - Replace every `TODO(setup)`. Search for it.
   - Replace every `example.com` with the client's domain.
   - Fill in the client details at the top of `CLAUDE.md`.
6. **Build.** Start a Claude session on the client repo and say: "Read CLAUDE.md and brand/, then propose a sitemap and home page outline. Don't write code yet."
7. **Launch.** Work through `docs/launch-checklist.md`. `docs/DEPLOY.md` has the Cloudflare steps.
8. **Welcome.** Send the launch email and 1-page cheat sheet in `docs/welcome-email.md`.
9. **If they ever leave,** follow `docs/handover-checklist.md`.

## What's in here

| Path | What it is |
|---|---|
| `CLAUDE.md` | Rules for building and editing this client's site. Fill in the client section first. |
| `brand/` | Tokens (colours, fonts, spacing), component rules, fonts and logos. `BRAND.md` is filled in per client. |
| `css/site.css`, `js/site.js` | Shared styles (header, footer, sections, cards, form) and behaviour (mobile menu, form validation). |
| `index.html`, `services/`, `about/`, `contact/`, `thanks/`, `404.html` | Starter pages with `TODO` boxes. Add or remove pages as needed. |
| `worker/index.js`, `wrangler.jsonc` | The contact form: Turnstile spam check, then an email via Cloudflare Email Routing. |
| `_headers`, `.assetsignore`, `robots.txt`, `sitemap.xml` | Caching, files kept private, and search engine files. |
| `docs/` | Proposal and service agreement templates, plus intake, account ownership, launch, handover, welcome email and deploy steps. Not served publicly. |

## Making this a GitHub template

In this repo on GitHub, go to **Settings > General** and tick **Template repository**. A **Use this template** button then appears on the repo page.
