# Brainerd Snowplow: putting it live

Everything to get brainerdsnowplow.com live on Cloudflare and leads flowing into the Google Sheet, Slack and email.
Do the steps in order. Cloudflare and Slack rename menus now and then, so a name may differ slightly.

None of the values you create here (keys, webhook URLs, passwords) go in this repo. They go in Cloudflare as **secrets**.

## 1. Move the domain's DNS from Namecheap to Cloudflare (about 10 minutes, then a wait)

1. Sign up or log in at dash.cloudflare.com (the free plan is enough).
2. Choose **Add a domain**, enter `brainerdsnowplow.com`, choose the **Free** plan.
3. Cloudflare scans the existing DNS records. Delete any parking-page records (A or CNAME records pointing at Namecheap parking). Keep any MX records only if you already receive email at this domain.
4. Cloudflare shows two nameservers, like `xxx.ns.cloudflare.com`. Keep this tab open.
5. In Namecheap: **Domain List**, then **Manage** next to brainerdsnowplow.com.
6. Under **Nameservers**, change **Namecheap BasicDNS** to **Custom DNS**, paste the two Cloudflare nameservers, and click the green tick.
7. If Namecheap has **DNSSEC** turned on for the domain (Advanced DNS tab), turn it off first, or the switch can fail.
8. Back in Cloudflare, click **Check nameservers**. It can take from a few minutes to a day. Cloudflare emails you when the domain is active.

The domain stays registered (and renewed) at Namecheap. Only the DNS moves. You can transfer the registration to Cloudflare later if you want one bill.

## 2. Email Routing: leads@brainerdsnowplow.com

1. In Cloudflare, open brainerdsnowplow.com, then **Email > Email Routing**, and turn it on. Let Cloudflare add the DNS records it asks for.
2. Under **Destination addresses**, add your Gmail address and click the link in the verification email Google receives.
3. Under **Routing rules**, create a custom address `leads@brainerdsnowplow.com` that sends to your Gmail.
4. The website sends lead emails **from** `leads@brainerdsnowplow.com` (set in `wrangler.jsonc`) **to** your Gmail (the `TO_EMAIL` secret in step 6). In Gmail you can filter on "from:leads@brainerdsnowplow.com" to label them.

## 3. Turnstile (spam protection on the forms)

1. In Cloudflare, open **Turnstile**, then **Add widget**. Name it "Brainerd Snowplow forms", add the hostname `brainerdsnowplow.com`, mode **Managed**.
2. Copy the **site key**. Send it to Claude (it's public, it goes in the pages) to replace the test key `1x00000000000000000000AA` on every page with a form.
3. Keep the **secret key** for step 6.

## 4. Google Sheet lead log

1. In Google Drive, create a blank Google Sheet called "Brainerd Snowplow leads".
2. **File > Settings**: set the time zone to **(GMT-06:00) Central Time**. Save.
3. **Extensions > Apps Script**. Delete what's there and paste the whole of `docs/google-sheet-apps-script.js` from this repo.
4. Make up a long random password (for example from a password manager, 30+ characters). Replace `PASTE-THE-SAME-LONG-RANDOM-PASSWORD-AS-SHEET_TOKEN` with it. Save.
5. **Deploy > New deployment**. Click the gear, choose **Web app**. Execute as **Me**, Who has access **Anyone**. Click **Deploy** and allow the permissions it asks for (Google warns the app is unverified because you wrote it: **Advanced > Go to project**).
6. Copy the **Web app URL** (ends in `/exec`). Keep it and the password for step 6.

The "Leads" and "Companies" tabs create themselves when the first row arrives. The last columns (Status, Sent to, Price, Billed, Notes) are for you to fill in as you sell each lead.

If you ever edit the script, use **Deploy > Manage deployments > Edit > New version**, so the URL stays the same.

## 5. Slack notifications

1. Pick or create the channel for leads, for example `#leads`.
2. Go to api.slack.com/apps, **Create New App > From scratch**, name it "Brainerd Snowplow", pick your workspace.
3. **Incoming Webhooks**: turn it on, **Add New Webhook to Workspace**, choose the channel, **Allow**.
4. Copy the webhook URL (starts `https://hooks.slack.com/services/`). Keep it for step 6.

## 6. Connect the repo and add the secrets

1. In Cloudflare: **Workers & Pages > Create > Import a repository**. Connect GitHub and pick `jkoop92/brainerd-snowplow`, branch `main`.
2. Leave the build command empty. The deploy command is `npx wrangler deploy`. The Worker name must be `brainerd-snowplow`.
3. After the first deploy, open the Worker's **Settings > Variables and secrets** and add these as type **Secret**:

   | Name | Value |
   |---|---|
   | `TURNSTILE_SECRET_KEY` | Turnstile secret key (step 3) |
   | `TO_EMAIL` | your Gmail address, verified in step 2 |
   | `SHEET_WEBHOOK_URL` | Apps Script web app URL (step 4) |
   | `SHEET_TOKEN` | the long password you put in the Apps Script (step 4) |
   | `SLACK_WEBHOOK_URL` | Slack webhook URL (step 5) |

4. On the Worker's **Domains** tab, **Add Domain** `brainerdsnowplow.com` on Production.
5. **www redirect:** in DNS add an `AAAA` record named `www`, address `100::`, **Proxied**. Then under **Rules**, deploy the **Redirect from WWW to root** template with **Preserve query string** ticked.
6. On the **Domains** tab, turn off the `workers.dev` URL so the site has one address.
7. **SSL/TLS > Edge Certificates**: turn on **Always Use HTTPS**.

A lead counts as received if it reaches at least one of the Sheet, Slack or email. If one is broken, the others still get it, and the error shows under the Worker's **Logs**. If all three fail, the visitor sees an error and the full lead is written to the Logs so it isn't lost.

## 7. Analytics

In Cloudflare, open **Analytics & Logs > Web Analytics**, add the site `brainerdsnowplow.com`, and choose **automatic setup** (Cloudflare adds the script for you, nothing to change in the pages). No cookie banner is needed.

## 8. Test before telling anyone

1. Send a quote request from a town page (use your own details). Check it appears in the Sheet, Slack and your Gmail, with the same Lead ID in all three.
2. Send a plow-company sign-up from /for-plow-companies/ and check the Companies tab.
3. In Google Search Console, add a **Domain** property for brainerdsnowplow.com, verify it, and submit `https://brainerdsnowplow.com/sitemap.xml`.
4. Add a `_dmarc` TXT record: `v=DMARC1; p=none;`

## Testing locally (optional)

```bash
npx wrangler dev
```

with a `.dev.vars` file (ignored by git) holding Cloudflare's always-pass test secret:

```
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
TO_EMAIL=you@example.com
```
