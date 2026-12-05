/* =========================================================
   POST /api/contact — Vercel serverless function (Node 18+).

   Validates the inquiry, blocks bots (honeypot) and floods
   (rate limit), then emails it to you through Resend.

   Environment variables (Vercel → Project → Settings → Environment Variables):
     RESEND_API_KEY      required — from resend.com (free tier is enough)
     CONTACT_TO_EMAIL    required — where inquiries arrive, e.g. sanjayjaks71@gmail.com
     CONTACT_FROM_EMAIL  optional — a sender on a domain verified in Resend.
                         Defaults to Resend's test sender "onboarding@resend.dev",
                         which can only deliver to the Resend account's own email.
     CONTACT_DRY_RUN     optional — "1" skips sending (for local testing only)

   Keys stay on the server. Nothing secret is ever sent to the browser.
   ========================================================= */

const LIMIT = 5;                 // messages
const WINDOW_MS = 10 * 60 * 1000; // per 10 minutes, per IP
const hits = new Map();          // best effort: resets when the function instance is recycled

const SERVICES = ["AI video", "Commercial ads", "Editing", "Design", "Web development", "Automation"];

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const escapeHtml = s => s.replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

function rateLimited(ip){
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return list.length > LIMIT;
}

async function readBody(req){
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  let raw = "";
  for await (const chunk of req){ raw += chunk; if (raw.length > 20000) throw new Error("too large"); }
  return JSON.parse(raw || "{}");
}

module.exports = async function handler(req, res){
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const send = (code, obj) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(obj)); };

  if (req.method !== "POST"){ res.setHeader("Allow", "POST"); return send(405, {ok: false, error: "Method not allowed"}); }

  let body;
  try { body = await readBody(req); } catch { return send(400, {ok: false, error: "Invalid request"}); }

  // Honeypot: real people never see or fill this field. Pretend success so bots learn nothing.
  if (clean(body.company_website, 200)) return send(200, {ok: true});

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return send(429, {ok: false, error: "Too many requests"});

  const data = {
    name: clean(body.name, 100),
    email: clean(body.email, 160),
    service: SERVICES.includes(clean(body.service, 40)) ? clean(body.service, 40) : "Other",
    budget: clean(body.budget, 40),
    timeline: clean(body.timeline, 40),
    message: clean(body.message, 4000)
  };
  const fields = {};
  if (data.name.length < 2) fields.name = "Please add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) fields.email = "Please add a valid email address.";
  if (data.message.length < 10) fields.message = "Tell me a little about the project — at least a sentence.";
  if (Object.keys(fields).length) return send(422, {ok: false, error: "Validation failed", fields});

  if (process.env.CONTACT_DRY_RUN === "1"){
    console.log("[contact] dry run", {...data, message: data.message.slice(0, 80)});
    return send(200, {ok: true, dryRun: true});
  }

  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to){
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return send(503, {ok: false, error: "Contact service not configured"});
  }

  const rows = [["Name", data.name], ["Email", data.email], ["Service", data.service], ["Budget", data.budget || "—"], ["Timeline", data.timeline || "—"]];
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">
    <h2 style="margin:0 0 12px">New portfolio inquiry</h2>
    <table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666">${k}</td><td style="padding:4px 0"><b>${escapeHtml(v)}</b></td></tr>`).join("")}</table>
    <p style="white-space:pre-wrap;margin:16px 0 0;padding:14px;background:#f4f2ee;border-radius:8px">${escapeHtml(data.message)}</p>
  </div>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${data.message}`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {"Authorization": `Bearer ${key}`, "Content-Type": "application/json"},
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: data.email,
        subject: `${data.service} inquiry from ${data.name}`,
        html, text
      })
    });
    if (!r.ok){
      console.error("[contact] Resend error", r.status, await r.text().catch(() => ""));
      return send(502, {ok: false, error: "Email service error"});
    }
    return send(200, {ok: true});
  } catch (e){
    console.error("[contact] send failed", e);
    return send(502, {ok: false, error: "Email service unreachable"});
  }
};
