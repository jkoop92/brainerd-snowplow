// Contact form handler (Cloudflare Worker).
// Every page is a static file. This Worker only runs for /api/* (see wrangler.jsonc)
// and emails form submissions to the business inbox through Cloudflare Email Routing.
//
// Needs, set in Cloudflare (never in this repo):
//   TURNSTILE_SECRET_KEY  secret    the Turnstile widget's secret key
//   TO_EMAIL              secret    the verified inbox that receives messages
//   FROM_EMAIL, SITE_NAME vars      in wrangler.jsonc
//   CONTACT_EMAIL         binding   send_email binding in wrangler.jsonc

import { EmailMessage } from "cloudflare:email";

const LIMITS = { name: 100, email: 200, phone: 40, message: 5000 };
const EMAIL_RE = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]+$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      }
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  const reply = (ok, error, status) => {
    if (wantsJson) return Response.json(ok ? { ok: true } : { ok: false, error }, { status: status || 200 });
    const target = ok ? "/thanks/" : `/contact/?error=${encodeURIComponent(error)}#contact-form`;
    return new Response(null, { status: 303, headers: { Location: new URL(target, request.url).toString() } });
  };

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(false, "missing", 400);
  }
  const get = (key) => String(form.get(key) ?? "").trim();

  // Honeypot: real people never see or fill this field. Pretend it worked.
  if (get("website")) return reply(true);

  const data = {
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    message: get("message"),
  };
  for (const [key, max] of Object.entries(LIMITS)) {
    if (data[key].length > max) return reply(false, "too_long", 400);
  }
  if (!data.name || !data.message || !EMAIL_RE.test(data.email)) {
    return reply(false, "missing", 400);
  }

  const human = await verifyTurnstile(
    get("cf-turnstile-response"),
    env.TURNSTILE_SECRET_KEY,
    request.headers.get("CF-Connecting-IP"),
  );
  if (!human) return reply(false, "turnstile", 403);

  if (!env.TO_EMAIL) {
    console.error("TO_EMAIL secret is not set");
    return reply(false, "send", 500);
  }
  try {
    const raw = buildEmail(env.FROM_EMAIL, env.TO_EMAIL, data, env.SITE_NAME || "your website");
    await env.CONTACT_EMAIL.send(new EmailMessage(env.FROM_EMAIL, env.TO_EMAIL, raw));
  } catch (err) {
    console.error("Contact email failed:", err && err.message);
    return reply(false, "send", 502);
  }
  return reply(true);
}

async function verifyTurnstile(token, secret, ip) {
  if (!token || !secret) {
    if (!secret) console.error("TURNSTILE_SECRET_KEY is not set");
    return false;
  }
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const out = await res.json();
    return out.success === true;
  } catch (err) {
    console.error("Turnstile check failed:", err && err.message);
    return false;
  }
}

// Plain-text email, built by hand so there's no npm dependency.
export function buildEmail(from, to, data, siteName) {
  const oneLine = (s) => String(s).replace(/[\r\n]+/g, " ").trim();
  const subject = `Website message from ${oneLine(data.name)}`;
  const text = [
    `Name: ${oneLine(data.name)}`,
    `Email: ${oneLine(data.email)}`,
    `Phone: ${oneLine(data.phone) || "(not given)"}`,
    "",
    "Message:",
    data.message,
    "",
    `Sent from the contact form on ${siteName}. Reply to this email to answer.`,
  ].join("\r\n");
  const domain = String(from).split("@")[1] || "localhost";
  return [
    `From: "${oneLine(siteName)}" <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${oneLine(data.email)}>`,
    `Subject: ${encodeWord(subject)}`,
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

function encodeWord(s) {
  return /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${base64(s)}?=`;
}

function base64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
