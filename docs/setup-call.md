# Setup call (about 20 minutes)

**The client owns every account, but 218 Web Design does all the work.** On a phone or video call, or in person, you create the accounts using the client's email address. The client only:
- clicks the verification emails
- approves sign-ins on their phone
- pays for their domain with their own card

They never touch a dashboard.

## Before the call
- Know their domain situation from the quick form: they have one (and where it's registered), or they need one.
- Have this checklist open, and ideally a password manager vault ready for the client.
- Tell the client: "Have your phone and email open, and a credit or debit card for the domain (about $10 to $15 a year). That's all you need."

## On the call

**1. Cloudflare account (domain, hosting, email forwarding)**
- [ ] Sign up at cloudflare.com with the **client's email**, and create a strong password. Save it in their vault, or let them type it.
- [ ] Client clicks the verification email.
- [ ] Turn on two-factor sign-in with the **client's phone** (authenticator app or passkey). Their phone and email are the recovery options, never yours.
- [ ] **Manage Account > Members > Invite** your 218 Web Design email as **Administrator**. You'll work from your own login from now on.

**2. Domain**
- [ ] **New domain:** search and buy it under **Domain Registration** with the client's card, with auto-renew on.
- [ ] **Existing domain:** add it to Cloudflare. Then either log in to the old registrar *with the client* to change the nameservers, or ask them to forward you the registrar login email so you can do it later.

**3. Email forwarding (default)**
- [ ] **Email > Email Routing:** turn it on, then add the client's current inbox as a destination. **The client clicks the verification email.**
- [ ] Create `info@theirdomain.com`, forwarding to that inbox.
- [ ] Only if they asked for real mailboxes: set up Google Workspace instead (client's card, client as owner, you as admin).

**4. Google (if they don't have these already)**
- [ ] Google Business Profile: create or claim it with the client's Google account, then add 218 Web Design as **Manager**. If Google asks for a verification video or code, guide them through it on the call or book a short follow-up.
- [ ] Search Console comes later, at launch. You'll add it from your Administrator access, with the client as owner.

## After the call
- [ ] Record everything in the client repo's `NEXT-STEPS.md` (client record section): domain, Cloudflare account email, email setup, Google access.
- [ ] Send a short recap text: "All set up. You own everything, and I can do the rest from here. Next you'll get a preview link to look at."

## If a call isn't possible
Send one short email with 2 links to click (the Cloudflare verification, and the Email Routing verification). Do the rest yourself after they forward you the confirmation. Never ask a client to paste DNS records or find settings.
