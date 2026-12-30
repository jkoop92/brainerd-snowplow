# Brainerd Snowplow (brainerdsnowplow.com), built by 218 Web Design

## The site (filled in)

- **Business name:** Brainerd Snowplow
- **What it is:** a **lead-generation referral site**, not a plow company. People in the Brainerd lakes area request snow plowing; the owner passes (sells) each request to independent local plow companies. Plow companies pay per lead, or pay to take all leads in their towns.
- **Who owns it:** the repo owner. There is no separate client: the owner answers questions and approves changes.
- **Towns served (one page each under `/snow-plowing/<town>/`):** Brainerd, Baxter, Nisswa, Pequot Lakes, Crosslake, Breezy Point, Crosby, Pine River, Merrifield, Garrison.
- **Services:** residential driveways and commercial lots, one-time or seasonal. No sidewalks or roof raking for now.
- **Phone / email shown on the site:** none. The form is the only call to action (no phone number by choice). Privacy/terms contact email: TODO (owner to decide).
- **Domain:** brainerdsnowplow.com (registered at Namecheap, DNS moving to Cloudflare).
- **Main call to action:** "Get a quote", the quote form (on the home page, `/get-a-quote/` and every town page).
- **Leads go to:** a Google Sheet (log for billing), Slack, and email to the owner via leads@brainerdsnowplow.com. See `worker/index.js` and `docs/lead-pipeline-setup.md`.
- **Plow company buyers:** none signed yet (as of 2026-12-10). Exclusive or shared leads: not decided. `/for-plow-companies/` collects sign-ups.

## Lead-gen rules (on top of the hard rules below)

- **Always say it's a referral service.** Never write copy that implies Brainerd Snowplow plows, owns trucks, has crews or employs the companies. The footer and How it works say companies pay us for referrals: keep that.
- **The consent box stays** on every quote form, wording in step with the `CONSENT_VERSION` in `worker/index.js` and the privacy policy. It says "up to three" companies: if the owner picks a different cap, change all three places.
- **No claims about the companies** (vetted, insured, licensed, response times, prices) until the owner confirms them.
- **No invented stats** about leads, customers or volume, on either the customer pages or the plow-company page.
- Photos: none for now, by the owner's choice. The design uses type, colour, the drift shape in the hero and one snowflake in the closing band.
- Structured data is `Organization` (home) and `Service` (town pages), not `LocalBusiness`: there's no storefront or address, and Google's guidelines don't allow lead-gen sites to pose as a local business.

## The brand guide is the rulebook

Before designing or writing anything, read these files in `brand/`:

1. `brand/BRAND.md`: the client's voice, logo rules, colours, type and imagery. Follow it.
2. `brand/tokens.css`: every colour, font, spacing step, radius and shadow as CSS custom properties, plus type classes (`.h1`, `.h2`, `.h3`, `.eyebrow`, `.lead`, `.body`, `.small`, `.label`, `.numeral`). Link it on every page before any other stylesheet. Never hard-code a hex value, font size or spacing value in page CSS. Use `var(--token-name)`.
3. `brand/components/*.md` and `brand/components/reference.css`: Button, Badge, SectionHeading, Card, TextField and SiteHeader. Reuse these class names.

## Working with the owner

The owner set this site up themselves and is happy to do the Cloudflare, Google and Slack setup in `docs/lead-pipeline-setup.md`. Still write all the copy yourself, and ask for facts in plain questions.

## Hard rules

- **Never invent facts:** no made-up prices, hours, reviews, testimonials, client names, statistics, certifications or guarantees. If content is missing, leave a visible `TODO:` box (`<p class="todo small">`) and ask.
- **Use only the logo files** in `brand/logos/` (`logo-color.png`, `logo-white.png`; originals in `brand/logos/source/`). Never redraw, retype or recolour them. `source/White Background Logo.png` is a different, older-looking design: don't use it.
- **Copy:** plain-spoken, sentence case, no emoji, no exclamation marks. Name real towns. Follow any voice notes in `BRAND.md`.
- **Accent colour** (`--accent`, plow-light amber): at most one accent element per screen, usually the "Get a quote" button in the closing band.
- **WCAG AA on every page:** visible focus ring, 44px touch targets, labelled form fields, alt text on every image, one `<h1>` per page.
- **Every page ends** with the `--primary-deep` call-to-action band (one accent button, one on-deep button), then the light footer.
- **Footer tagline** keeps the referral disclosure ("free referral service… who pay us for referrals. We don't plow ourselves.").
- **The footer credit** "Website by 218 Web Design" stays unless the client asks to remove it.

## SEO on every page

- A unique `<title>` (about 60 characters) and meta description (140 to 160 characters) naming the service and town.
- A canonical tag and Open Graph tags with the real domain.
- Organization JSON-LD on the home page with the real name, URL and `areaServed` towns; Service JSON-LD on town pages (see lead-gen rules).
- Every public page is listed in `sitemap.xml`.

## Stack

- **Pages:** static HTML and CSS with minimal vanilla JS, no build step, hosted on Cloudflare from the client's own Cloudflare account. Shared styles live in `css/site.css`.
- **Forms:** the quote form posts to `/api/quote`, the plow-company form to `/api/partner`, both handled by `worker/index.js`. It checks Turnstile, then sends each submission to the Google Sheet, Slack and email at once. Allowed values for every choice field are listed in the Worker: change the form and the Worker together.
- **Secrets** (`TURNSTILE_SECRET_KEY`, `TO_EMAIL`, `SHEET_WEBHOOK_URL`, `SHEET_TOKEN`, `SLACK_WEBHOOK_URL`) live only in Cloudflare, never in the repo.
- **Cache busting:** every page links CSS and JS with `?v=YYYYMMDD`. When you change `css/`, `js/` or `brand/` CSS, bump that number on every page, or visitors keep the old styles for up to an hour.
- **Header, footer, closing band and the quote form** are copied into every page. A change to one of them goes on all pages (the quote form is on the home page, `/get-a-quote/` and all 10 town pages).

## Before calling a page done

- Check it at 375px, 768px and 1280px wide.
- The site is light-only (`data-theme="light"` on `<html>`, `color-scheme: light`).
- Re-read the copy against `BRAND.md` and the hard rules above.
