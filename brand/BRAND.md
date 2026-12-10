# Brand guide: TODO Business Name

Fill this in from the intake questionnaire before building. Keep it short: these are the rules Claude follows on every page.

## The business in one line

TODO: what they do, for whom, and where. For example: "Residential and commercial plumbing for Brainerd, Baxter and Nisswa."

## Voice

- Point of view: TODO ("we" for a team, or the business name). Address the reader as "you".
- Tone: TODO (e.g. friendly and direct, calm and professional).
- Words they use or avoid: TODO
- Always: plain words, short sentences, sentence case, real town names. No emoji, no exclamation marks, no invented claims.

## Logo

- Files: `brand/logos/logo-color.svg` (and `logo-white.svg` if there is one).
- Use the colour logo on light backgrounds and the white logo on `--primary` / `--primary-deep`.
- Never redraw, recolour, stretch or add effects.

## Colour

Set the values in `brand/tokens.css`. Keep the token names.

| Token | Role | Client value |
|---|---|---|
| `--primary` | Main brand colour: links, buttons via `--brand` | TODO |
| `--primary-deep` | Darker shade: closing CTA band, photo overlays | TODO |
| `--accent` | One highlight per screen, usually the call button | TODO |
| `--surface` / `--surface-alt` | Page backgrounds | usually white / off-white |
| `--ink` / `--ink-muted` | Text | near-black / grey |

Every text-and-background pair must pass WCAG AA (4.5:1). Check new colours with WebAIM's contrast checker.

## Type

- Headings: TODO (default Arvo; swap the `@font-face` rules and `--font-display` in `tokens.css` if the client has a brand font).
- Body: TODO (default Figtree; `--font-sans`).
- Self-host fonts as `.woff2` in `brand/fonts/`. Only use fonts the client is licensed for (Google Fonts are free to self-host).

## Imagery

- Real photos only: the client's own work, trucks, crew, shop and local places. No stock photos.
- Text over a photo sits on a `--primary-deep` overlay at about 70% opacity.

## Main call to action

TODO: e.g. "Call now" (accent button, `tel:` link) plus "Get a quote" (form).
