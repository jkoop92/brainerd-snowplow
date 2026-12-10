# Account ownership

**Rule: the client owns every account. 218 Web Design is added as a team member, and does all the setup work.** Accounts are created on the short setup call (`setup-call.md`) with the client's email; the client only clicks verification links and approves on their phone. This makes handover a matter of removing access, and keeps the "you own everything" promise without making the client do anything technical.

## Who owns what

| Account | Client's role | 218 Web Design's role | How to get access |
|---|---|---|---|
| **Cloudflare** (domain, DNS, hosting, email forwarding) | Super Administrator (account owner) | Administrator | Created on the setup call with the client's email; you invite yourself under **Manage Account > Members** |
| **Domain registration** | Owner | (via Cloudflare access) | Register in, or transfer to, the client's Cloudflare account. Never in yours. |
| **GitHub repo** (site code) | Owner at handover | Owner while building | Build in your account; transfer to the client if they leave (see handover checklist) |
| **Google Business Profile** | Primary owner | Manager | Created or claimed on the setup call; add yourself as Manager |
| **Google Search Console** | Owner | Full user | Added at launch with the client's Google account as owner |
| **Google Workspace / Microsoft 365** (if used) | Super admin, client's payment card | Admin | Client adds you as an admin in the Admin console |
| **Turnstile widget** | (inside their Cloudflare) | (via Cloudflare access) | Create it in the client's Cloudflare account |

## Ground rules

- **Invites, not passwords.** Every service above supports adding members. Use that instead of logging in as the client.
- **Two-factor and recovery belong to the client.** Their phone and their email are the recovery options, not yours.
- **The client's card pays third parties** (domain, Workspace). 218 Web Design invoices separately for its own work and hosting.
- **If you must hold a password,** keep it in a password manager (Bitwarden or 1Password) in a vault per client. Never in texts, email or the repo.
- **Secrets** (Turnstile secret key, destination inbox) are stored as Worker secrets in the client's Cloudflare account, never in the repo.

## Record per client

Keep a short record in the client's repo (`NEXT-STEPS.md`) or your notes:
- **Domain:** where it's registered, and its renewal date
- **Cloudflare account email:** whose account it is
- **Email setup:** Email Routing forwarding, or Workspace or Microsoft 365
- **Google Business Profile and Search Console:** access confirmed (yes or no)
- **Hosting plan:** start date
