# Launch checklist

Copy this into the client's `NEXT-STEPS.md` and tick it off. `docs/DEPLOY.md` has the click-by-click Cloudflare steps.

## Content and code
- [ ] No `TODO` left anywhere: search the repo for `TODO` and `example.com`.
- [ ] Real phone (as a `tel:` link), email, towns and logo on every page.
- [ ] Every page has a unique title and description, one `<h1>`, and alt text on images.
- [ ] Home page JSON-LD has the real name, phone, email, URL and towns.
- [ ] `sitemap.xml` lists every public page; `robots.txt` points to it.
- [ ] Favicon (`favicon.ico`, `apple-touch-icon.png`) and a 1200x630 share image (`img/og.jpg`).
- [ ] Checked at 375, 768 and 1280px wide.
- [ ] Lighthouse: aim for 90+ in every category, mobile and desktop.

## Cloudflare (in the client's account)
- [ ] Domain active on Cloudflare (registered there, or nameservers moved).
- [ ] Old parked-page DNS records removed (A/CNAME from the old registrar).
- [ ] Worker deployed from the GitHub repo; project name matches `wrangler.jsonc`.
- [ ] Custom domain attached; the `workers.dev` address switched off.
- [ ] www redirect: proxied `AAAA www 100::` record, plus the "Redirect from WWW to root" rule (301, preserve query string).
- [ ] **SSL/TLS > Edge Certificates > Always Use HTTPS** is on.

## Email and form
- [ ] Email Routing on (or Workspace/365 MX records, not both). Destination inbox verified.
- [ ] Turnstile widget created for the domain; site key in `contact/index.html`.
- [ ] Worker secrets set: `TURNSTILE_SECRET_KEY` and `TO_EMAIL`. Vars set: `FROM_EMAIL` and `SITE_NAME`.
- [ ] Live test message sent and received. Reply goes to the sender.
- [ ] DMARC record: `_dmarc` TXT `v=DMARC1; p=none;`

## Google
- [ ] Search Console: Domain property verified; full sitemap URL submitted; home page indexing requested.
- [ ] Google Business Profile: name, phone, website and service areas match the site exactly.
- [ ] 218 Web Design added as Manager (GBP) and Full user (Search Console).

## Handoff to the client
- [ ] Launch email and 1-page cheat sheet sent (`docs/welcome-email.md`).
- [ ] Optional: a 5-minute call or short screen recording showing a test form message arriving in their inbox.
- [ ] Ask for a Google review, and a testimonial for the 218 Web Design site, once they're happy.
