# Client website, built by 218 Web Design

## The client (fill this in first)

- **Business name:** TODO
- **What they do:** TODO
- **Towns served:** TODO
- **Phone / email shown on the site:** TODO
- **Domain:** TODO (replace every `example.com` in the repo)
- **Main call to action:** TODO (e.g. call, get a quote, book online)
- **Who approves changes:** TODO

## The brand guide is the rulebook

Before designing or writing anything, read these files in `brand/`:

1. `brand/BRAND.md`: the client's voice, logo rules, colours, type and imagery. Follow it.
2. `brand/tokens.css`: every colour, font, spacing step, radius and shadow as CSS custom properties, plus type classes (`.h1`, `.h2`, `.h3`, `.eyebrow`, `.lead`, `.body`, `.small`, `.label`, `.numeral`). Link it on every page before any other stylesheet. Never hard-code a hex value, font size or spacing value in page CSS. Use `var(--token-name)`.
3. `brand/components/*.md` and `brand/components/reference.css`: Button, Badge, SectionHeading, Card, TextField and SiteHeader. Reuse these class names.

## Working with the client

The client is non-technical and hired 218 Web Design for ease. Never ask them to log in to dashboards, paste DNS records, use GitHub or write copy. Ask for facts in plain questions (by text, call or email), write the copy yourself, and send previews for plain-words feedback.

## Hard rules

- **Never invent facts:** no made-up prices, hours, reviews, testimonials, client names, statistics, certifications or guarantees. If content is missing, leave a visible `TODO:` box (`<p class="todo small">`) and ask.
- **Use only the client's logo files** in `brand/logos/`. Never redraw, retype or recolour them.
- **Copy:** plain-spoken, sentence case, no emoji, no exclamation marks. Name real towns. Follow any voice notes in `BRAND.md`.
- **Accent colour** (`--accent`): at most one accent element per screen, usually the phone-call button.
- **WCAG AA on every page:** visible focus ring, 44px touch targets, labelled form fields, alt text on every image, one `<h1>` per page.
- **Every page ends** with the `--primary-deep` call-to-action band (one accent button, one on-deep button), then the light footer.
- **The footer credit** "Website by 218 Web Design" stays unless the client asks to remove it.

## SEO on every page

- A unique `<title>` (about 60 characters) and meta description (140 to 160 characters) naming the service and town.
- A canonical tag and Open Graph tags with the real domain.
- LocalBusiness JSON-LD on the home page with the real name, phone, email, URL and `areaServed` towns.
- Every public page is listed in `sitemap.xml`.

## Stack

- **Pages:** static HTML and CSS with minimal vanilla JS, no build step, hosted on Cloudflare from the client's own Cloudflare account. Shared styles live in `css/site.css`.
- **Contact form:** posts to the Worker in `worker/index.js`. It checks Turnstile and emails the client through Cloudflare Email Routing.
- **Secrets** (`TURNSTILE_SECRET_KEY`, `TO_EMAIL`) live only in Cloudflare, never in the repo.
- **Header, footer and closing band** are copied into every page. A change to one of them goes on all pages.

## Before calling a page done

- Check it at 375px, 768px and 1280px wide.
- The site is light-only (`data-theme="light"` on `<html>`, `color-scheme: light`).
- Re-read the copy against `BRAND.md` and the hard rules above.
