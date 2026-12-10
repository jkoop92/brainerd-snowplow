// Brainerd Snowplow form handler (Cloudflare Worker).
// Every page is a static file. This Worker only runs for /api/* (see wrangler.jsonc).
//
//   POST /api/quote    a homeowner or business asking for snow removal (a lead)
//   POST /api/partner  a plow company asking to receive leads
//
// Each submission is checked (honeypot, Turnstile, field rules), given an ID, then sent to
// three places at once: a Google Sheet (the log you bill from), Slack, and email.
// It counts as received if at least one of the three worked, so a lead is never lost
// because one service is down. Failures are logged (Workers > Logs).
//
// Set in Cloudflare (never in this repo):
//   TURNSTILE_SECRET_KEY  secret   Turnstile widget secret key
//   TO_EMAIL              secret   verified Email Routing destination that receives notifications
//   SHEET_WEBHOOK_URL     secret   Google Apps Script web app URL (docs/google-sheet-apps-script.js)
//   SHEET_TOKEN           secret   shared password, the same value as TOKEN in the Apps Script
//   SLACK_WEBHOOK_URL     secret   Slack incoming webhook URL
//   FROM_EMAIL, SITE_NAME vars     in wrangler.jsonc
//   CONTACT_EMAIL         binding  send_email binding in wrangler.jsonc

import { EmailMessage } from "cloudflare:email";

const EMAIL_RE = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]+$/;

// Shown next to the consent box on every form. Stored with each lead as proof of consent.
// If you change the wording on the pages, change it here too and bump the version.
const CONSENT_VERSION = "2026-12-10";

const TOWNS = [
  "Brainerd", "Baxter", "Nisswa", "Pequot Lakes", "Crosslake", "Breezy Point",
  "Crosby", "Pine River", "Merrifield", "Garrison", "Another nearby town",
];

// Allowed values for choice fields. Anything else is refused.
const QUOTE_FORM = {
  redirect: "/thanks/",
  errorPage: "/get-a-quote/",
  fields: {
    name: { max: 100, required: true },
    phone: { max: 40, required: true, phone: true },
    email: { max: 200, required: true, email: true },
    address: { max: 200, required: true },
    town: { required: true, oneOf: TOWNS },
    property: { required: true, oneOf: ["Residential", "Commercial"] },
    service: { required: true, oneOf: ["One-time", "Seasonal", "Not sure yet"] },
    size: {
      required: true,
      oneOf: [
        "Single driveway", "Double driveway", "Long or rural driveway",
        "Small lot", "Medium lot", "Large lot", "Not sure",
      ],
    },
    timing: { required: true, oneOf: ["As soon as possible", "This week", "Planning for the season"] },
    contact_by: { required: true, oneOf: ["Call", "Text", "Email"] },
    consent: { required: true, oneOf: ["yes"] },
    page: { max: 200 },
  },
};

const PARTNER_FORM = {
  redirect: "/for-plow-companies/thanks/",
  errorPage: "/for-plow-companies/",
  fields: {
    company: { max: 150, required: true },
    name: { max: 100, required: true },
    phone: { max: 40, required: true, phone: true },
    email: { max: 200, required: true, email: true },
    towns: { required: true, many: TOWNS },
    work: { required: true, many: ["Residential", "Commercial"] },
    plan: { required: true, oneOf: ["Pay per lead", "All leads in my towns", "Not sure yet"] },
    notes: { max: 2000 },
    page: { max: 200 },
  },
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const form = url.pathname === "/api/quote" ? QUOTE_FORM : url.pathname === "/api/partner" ? PARTNER_FORM : null;
    if (form) {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      }
      return handleForm(request, env, form, url.pathname === "/api/quote" ? "lead" : "partner");
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleForm(request, env, spec, kind) {
  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  const reply = (ok, error, status) => {
    if (wantsJson) return Response.json(ok ? { ok: true } : { ok: false, error }, { status: status || 200 });
    const target = ok ? spec.redirect : `${spec.errorPage}?error=${encodeURIComponent(error)}#quote-form`;
    return new Response(null, { status: 303, headers: { Location: new URL(target, request.url).toString() } });
  };

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(false, "missing", 400);
  }

  // Honeypot: real people never see or fill this field. Pretend it worked.
  if (String(form.get("website") ?? "").trim()) return reply(true);

  const { data, error } = readFields(form, spec.fields);
  if (error) return reply(false, error, 400);

  const human = await verifyTurnstile(
    String(form.get("cf-turnstile-response") ?? ""),
    env.TURNSTILE_SECRET_KEY,
    request.headers.get("CF-Connecting-IP"),
  );
  if (!human) return reply(false, "turnstile", 403);

  const record = {
    kind,
    id: makeId(kind),
    received: new Date().toISOString(),
    ...data,
    ip: request.headers.get("CF-Connecting-IP") || "",
  };
  if (kind === "lead") record.consent = `Yes (wording version ${CONSENT_VERSION})`;

  const results = await Promise.allSettled([
    sendToSheet(env, record),
    sendToSlack(env, record),
    sendEmail(env, record),
  ]);
  const names = ["Google Sheet", "Slack", "email"];
  let delivered = 0;
  results.forEach((r, i) => {
    if (r.status === "fulfilled" && r.value === true) delivered++;
    else if (r.status === "rejected") console.error(`${record.id}: ${names[i]} failed:`, r.reason && r.reason.message);
    else console.error(`${record.id}: ${names[i]} is not set up`);
  });
  if (!delivered) {
    // Last resort: the record is in the Worker logs, so it can be recovered by hand.
    console.error(`${record.id}: NOT DELIVERED ANYWHERE`, JSON.stringify(record));
    return reply(false, "send", 502);
  }
  return reply(true);
}

// Reads and checks every field. Returns { data } or { error: "missing" | "too_long" }.
export function readFields(form, fields) {
  const data = {};
  for (const [key, rule] of Object.entries(fields)) {
    if (rule.many) {
      const values = form.getAll(key).map((v) => String(v).trim()).filter(Boolean);
      if (values.some((v) => !rule.many.includes(v))) return { error: "missing" };
      if (rule.required && !values.length) return { error: "missing" };
      data[key] = values.join(", ");
      continue;
    }
    const value = String(form.get(key) ?? "").trim();
    if (rule.max && value.length > rule.max) return { error: "too_long" };
    if (rule.required && !value) return { error: "missing" };
    if (value && rule.oneOf && !rule.oneOf.includes(value)) return { error: "missing" };
    if (value && rule.email && !EMAIL_RE.test(value)) return { error: "missing" };
    if (value && rule.phone && value.replace(/\D/g, "").length < 10) return { error: "missing" };
    data[key] = value;
  }
  return { data };
}

function makeId(kind) {
  const d = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }).replace(/-/g, "");
  const rand = crypto.getRandomValues(new Uint8Array(3));
  const tail = Array.from(rand, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 4).toUpperCase();
  return `${kind === "lead" ? "L" : "P"}-${d}-${tail}`;
}

async function verifyTurnstile(token, secret, ip) {
  if (!secret) {
    console.error("Turnstile: TURNSTILE_SECRET_KEY is not set on this Worker");
    return false;
  }
  if (!token) {
    console.error("Turnstile: the form arrived without a token (sent before the check finished, or the widget didn't load)");
    return false;
  }
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const out = await res.json();
    if (out.success !== true) {
      // Codes: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
      // invalid-input-secret = wrong secret key; timeout-or-duplicate = token expired or used twice;
      // invalid-input-response = bad token. Also logs which hostname the token was made on.
      console.error("Turnstile rejected:", JSON.stringify({
        codes: out["error-codes"], hostname: out.hostname, secretLength: String(secret).length,
        secretTrimmed: String(secret).trim() === String(secret),
      }));
    }
    return out.success === true;
  } catch (err) {
    console.error("Turnstile check failed:", err && err.message);
    return false;
  }
}

// ---------- Google Sheet ----------

async function sendToSheet(env, record) {
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_TOKEN) return false;
  const res = await fetch(env.SHEET_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: env.SHEET_TOKEN, record }),
    redirect: "follow",
  });
  const text = await res.text();
  if (!res.ok || !text.includes('"ok":true')) throw new Error(`Sheet replied ${res.status}: ${text.slice(0, 200)}`);
  return true;
}

// ---------- Slack ----------

async function sendToSlack(env, record) {
  if (!env.SLACK_WEBHOOK_URL) return false;
  const res = await fetch(env.SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: slackText(record) }),
  });
  if (!res.ok) throw new Error(`Slack replied ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return true;
}

const slackSafe = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function slackText(r) {
  const s = slackSafe;
  if (r.kind === "lead") {
    return [
      `*New lead ${s(r.id)}: ${s(r.town)}, ${s(r.property).toLowerCase()}, ${s(r.service).toLowerCase()}*`,
      `${s(r.name)} · ${s(r.phone)} · ${s(r.email)}`,
      `${s(r.address)}, ${s(r.town)}`,
      `Size: ${s(r.size)} · When: ${s(r.timing)} · Prefers: ${s(r.contact_by)}`,
    ].join("\n");
  }
  return [
    `*New plow company ${s(r.id)}: ${s(r.company)}*`,
    `${s(r.name)} · ${s(r.phone)} · ${s(r.email)}`,
    `Towns: ${s(r.towns)}`,
    `Work: ${s(r.work)} · Interested in: ${s(r.plan)}`,
    r.notes ? `Notes: ${s(r.notes)}` : "",
  ].filter(Boolean).join("\n");
}

// ---------- Email ----------

async function sendEmail(env, record) {
  if (!env.TO_EMAIL || !env.FROM_EMAIL || !env.CONTACT_EMAIL) return false;
  const raw = buildEmail(env.FROM_EMAIL, env.TO_EMAIL, record, env.SITE_NAME || "Brainerd Snowplow");
  await env.CONTACT_EMAIL.send(new EmailMessage(env.FROM_EMAIL, env.TO_EMAIL, raw));
  return true;
}

const LEAD_LINES = [
  ["Lead ID", "id"], ["Received", "received"], ["Name", "name"], ["Phone", "phone"], ["Email", "email"],
  ["Address", "address"], ["Town", "town"], ["Property", "property"], ["Service", "service"],
  ["Size", "size"], ["How soon", "timing"], ["Prefers", "contact_by"], ["Consent", "consent"], ["Page", "page"],
];
const PARTNER_LINES = [
  ["ID", "id"], ["Received", "received"], ["Company", "company"], ["Contact", "name"], ["Phone", "phone"],
  ["Email", "email"], ["Towns", "towns"], ["Work", "work"], ["Interested in", "plan"], ["Notes", "notes"], ["Page", "page"],
];

// Plain-text email, built by hand so there's no npm dependency.
export function buildEmail(from, to, r, siteName) {
  const oneLine = (s) => String(s ?? "").replace(/[\r\n]+/g, " ").trim();
  const subject = r.kind === "lead"
    ? `New lead ${r.id}: ${r.town}, ${r.property.toLowerCase()}, ${r.service.toLowerCase()}`
    : `New plow company ${r.id}: ${r.company}`;
  const shown = { ...r, received: centralTime(r.received) };
  const lines = (r.kind === "lead" ? LEAD_LINES : PARTNER_LINES).map(([label, key]) => `${label}: ${oneLine(shown[key]) || "-"}`);
  const text = [...lines, "", `Sent from ${siteName}. This is also in the Google Sheet and Slack.`].join("\r\n");
  const domain = String(from).split("@")[1] || "localhost";
  return [
    `From: "${oneLine(siteName)}" <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${oneLine(r.email)}>`,
    `Subject: ${encodeWord(oneLine(subject))}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="utf-8"',
    "Content-Transfer-Encoding: base64",
    "",
    base64(text).replace(/.{1,76}/g, "$&\r\n").trimEnd(),
    "",
  ].join("\r\n");
}

function centralTime(iso) {
  return new Date(iso).toLocaleString("en-US", { timeZone: "America/Chicago", dateStyle: "medium", timeStyle: "short" }) + " Central";
}

function encodeWord(s) {
  return /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${base64(s)}?=`;
}

function base64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
