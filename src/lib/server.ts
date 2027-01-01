import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

/** Service-role client: bypasses row level security. Server only. */
export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server credentials are not configured");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

/** Send up to 100 emails in one Resend call. */
export async function sendEmails(emails: Email[]) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not configured");
  const from = process.env.EMAIL_FROM || "Bible Reading <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(emails.map((e) => ({ from, ...e }))),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Shared email frame. `body` is trusted HTML; escape anything user-supplied with `esc`. */
export function emailLayout(body: string, footer = "") {
  return `<!doctype html><html><body style="margin:0;background:#f6f1e7;padding:32px 16px;font-family:Georgia,'Times New Roman',serif;color:#2b2622">
<div style="max-width:480px;margin:0 auto;background:#fffdf8;border:1px solid #e6dcc8;border-radius:12px;padding:32px">
<div style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#7a1f2b;margin-bottom:20px">Bible Reading Plan</div>
${body}
</div>
<div style="max-width:480px;margin:16px auto 0;font:12px/1.5 Arial,sans-serif;color:#8a7f70;text-align:center">${footer}</div>
</body></html>`;
}
export { esc };

export const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#7a1f2b;color:#fff;text-decoration:none;font:600 15px Arial,sans-serif;padding:12px 22px;border-radius:8px">${esc(label)}</a>`;

export function siteOrigin(req: Request) {
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_ENV === "production" && prod) return `https://${prod}`;
  return new URL(req.url).origin;
}

function secret() {
  const s = process.env.CRON_SECRET;
  if (!s) throw new Error("CRON_SECRET is not configured");
  return s;
}

export const signUserId = (userId: string) =>
  createHmac("sha256", secret()).update(`unsubscribe:${userId}`).digest("hex");

export function verifyUserId(userId: string, sig: string) {
  const a = Buffer.from(signUserId(userId));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isCronRequest(req: Request) {
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secret()}`);
  return a.length === b.length && timingSafeEqual(a, b);
}
