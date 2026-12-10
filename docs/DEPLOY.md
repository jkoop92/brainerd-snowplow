# Putting a client site live on Cloudflare

Do all of this in the **client's** Cloudflare account (you're an Administrator there). Replace `example.com` with their domain.

The site is plain HTML files plus one small Worker (`worker/index.js`) that sends the contact form to your inbox.
Cloudflare serves both from this GitHub repo. Every time `main` changes, the site updates by itself.

Cloudflare renames dashboard menus from time to time, so the names below might be slightly different.

## 1. Account and domain

1. The client signs up at cloudflare.com (the free plan is enough; send them your Cloudflare sign-up guide) and invites you under **Manage Account > Members** as Administrator.
2. Either buy the domain under **Domain Registration**, or add a domain you already own with **Add a domain** and switch its nameservers to the two Cloudflare gives you.

## 2. Email Routing (where form messages go)

1. Open your domain, then **Email > Email Routing**, and turn it on. Let Cloudflare add the DNS records it asks for.
2. Under **Destination addresses**, add the inbox you want messages sent to (Gmail is fine) and click the link in the verification email.
3. Under **Routing rules > Custom addresses**, create `info@example.com` (or whatever public address the client wants) and send it to that inbox. This is the public address shown on the site.
4. Set `FROM_EMAIL` (e.g. `website@example.com`, no mailbox needed) and `SITE_NAME` in `wrangler.jsonc`. The inbox it sends *to* is the `TO_EMAIL` secret in step 4, so it never goes in the repo.

## 3. Turnstile (spam protection)

1. In the Cloudflare dashboard, open **Turnstile > Add widget**. Name it "[Business name] contact form" and add your domain.
2. Put the **site key** in `contact/index.html`, replacing the test key `1x00000000000000000000AA`.
3. Keep the **secret key** for step 4. Never put it in this repo.

## 4. Connect the repo

1. Go to **Workers & Pages > Create > Import a repository**, connect GitHub and pick `your-github/client-site-repo`.
2. Leave the build command empty. The deploy command is `npx wrangler deploy`.
3. After the first deploy, open the Worker's **Settings > Variables and secrets** and add two **secrets** (type "Secret", not "Text"):
   - `TURNSTILE_SECRET_KEY`: the Turnstile secret key.
   - `TO_EMAIL`: the inbox you verified in Email Routing.
4. Under the Worker's **Domains** tab, choose **Add Domain**, enter the root domain (`example.com`) on **Production**. Delete any old parked-page A/CNAME records from the previous registrar first.
5. **www redirect:** in DNS, add an `AAAA` record named `www` with address `100::`, set to **Proxied**. Then, under **Rules > Overview**, deploy the **Redirect from WWW to root** template, with **Preserve query string** ticked.
6. Switch off the `workers.dev` Production URL on the **Domains** tab, so the site has a single address.
7. Under **SSL/TLS > Edge Certificates**, turn on **Always Use HTTPS**.

## 5. After the domain is live

- Add DMARC: a `_dmarc` TXT record with `v=DMARC1; p=none;`
- In Google Search Console, add a **Domain** property and verify it. Then submit the **full** sitemap address (`https://example.com/sitemap.xml`); a Domain property won't accept just `sitemap.xml`.
- Set up or update your Google Business Profile with the same name, phone number and website you use on the site.
- Send a test message through the contact form and confirm it arrives.

## Testing locally (optional)

```bash
npx wrangler dev
```

Put the line below in a file called `.dev.vars` (it's ignored by git). It uses Cloudflare's always-pass test key:

```
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
TO_EMAIL=you@example.com
```
