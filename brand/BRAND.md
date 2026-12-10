# Brand guide: Brainerd Snowplow

These are the rules Claude follows on every page.

## The business in one line

A free referral service that connects homeowners and businesses in Brainerd, Baxter and the surrounding lakes area with independent local snow plowing companies. It does not plow.

## Voice

- Point of view: "we" for Brainerd Snowplow. Address the reader as "you".
- Tone: plain, local and practical, like a neighbour who knows who to call. Calm, never pushy.
- Words to use: plow, plowing, driveway, lot, snow removal, local company, request, quote, seasonal contract, one-time plow.
- Words to avoid: "our crews", "our trucks", "we'll plow", "guaranteed", "best", "#1", "top-rated", "vetted" (until it's true), "lead" on customer pages (use "request").
- Always: plain words, short sentences, sentence case, real town names. No emoji, no exclamation marks, no invented claims.

## Logo

- Files: `brand/logos/logo-color.png` (blue, on white or light backgrounds) and `brand/logos/logo-white.png` (white, on `--primary` or `--primary-deep`). Both are cropped, transparent, 541x144 (shown at 56px tall on desktop, 40px on phones).
- Originals from the owner: `brand/logos/source/`. Not served on the site.
- `source/White Background Logo.png` is a different design (navy, other truck, swoosh). Don't use it.
- Favicons and the share image are made from the originals: `/favicon.ico`, `/icon-512.png`, `/apple-touch-icon.png`, `/img/og.png`.
- Never redraw, recolour, stretch or add effects.

## Colour

Values live in `brand/tokens.css`.

| Token | Role | Value |
|---|---|---|
| `--primary` | Logo blue, deepened slightly for AA text contrast: links, buttons | `#0466c8` |
| `--primary-deep` | Winter navy: closing CTA band | `#0b2a4f` |
| `--accent` | Plow-light amber: one per screen, the closing "Get a quote" button | `#ffb703` (text `#0b1a2e`) |
| `--brand-soft` | Ice blue: hero background, selected choices, icon tiles | `#e6f0fb` |
| `--surface` / `--surface-alt` | Page backgrounds | `#ffffff` / `#f3f7fc` |
| `--ink` / `--ink-muted` | Text | `#0b1a2e` / `#4a5568` |

All text pairs pass WCAG AA (contrast ratios noted in `tokens.css`).

## Type

- Headings: Barlow Condensed 600/700 (SIL Open Font License), picked to sit with the condensed lettering in the logo.
- Body: Figtree.
- Both self-hosted as `.woff2` in `brand/fonts/`.

## Imagery

- No photos for now (owner's choice). Use type, colour, the snow-drift shape under the hero and the single snowflake in the closing band.
- If photos are added later: real local photos only, no stock, and never trucks or crews presented as Brainerd Snowplow's own.

## Main call to action

"Get a quote": the quote form. No phone number.
