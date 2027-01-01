import {
  adminClient, button, emailLayout, esc, isCronRequest, sendEmails, signUserId, siteOrigin,
  type Email,
} from "@/lib/server";
import { localToday, PLAN_BY_KEY } from "@/lib/plan";

export const maxDuration = 60;

/** Daily (Vercel Cron): email today's reading to everyone who asked for reminders. */
export async function GET(req: Request) {
  if (!isCronRequest(req)) return new Response("Unauthorized", { status: 401 });
  const admin = adminClient();
  const origin = siteOrigin(req);

  const { data: profiles, error } = await admin
    .from("profiles")
    .select("id, display_name, timezone")
    .eq("reminders_enabled", true);
  if (error) throw error;
  if (!profiles.length) return Response.json({ sent: 0 });

  const addresses = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    for (const u of data.users) if (u.email) addresses.set(u.id, u.email);
    if (data.users.length < 1000) break;
  }

  const { year } = localToday("UTC");
  const { data: rows, error: progressError } = await admin
    .from("reading_progress")
    .select("user_id, plan_year, day_key")
    .in("plan_year", [year - 1, year, year + 1])
    .in("user_id", profiles.map((p) => p.id))
    .limit(100_000);
  if (progressError) throw progressError;
  const done = new Set(rows.map((r) => `${r.user_id}:${r.plan_year}:${r.day_key}`));

  const emails: Email[] = [];
  for (const p of profiles) {
    const to = addresses.get(p.id);
    const today = localToday(p.timezone);
    const reading = PLAN_BY_KEY.get(today.key);
    if (!to || !reading || done.has(`${p.id}:${today.year}:${today.key}`)) continue;
    const unsubscribe = `${origin}/api/unsubscribe?u=${p.id}&sig=${signUserId(p.id)}`;
    const date = `${reading.monthName} ${reading.day}`;
    emails.push({
      to,
      subject: `Today's reading: ${reading.passage}`,
      text: `${date}\n\nToday's reading is ${reading.passage}.\n\nRead: ${reading.url}\nMark it done: ${origin}\n\nStop these reminders: ${unsubscribe}`,
      html: emailLayout(
        `<p style="margin:0 0 6px;font:13px Arial,sans-serif;color:#8a7f70">${esc(date)}${p.display_name ? ` &middot; ${esc(p.display_name)}` : ""}</p>
<p style="margin:0 0 24px;font-size:28px;line-height:1.25">${esc(reading.passage)}</p>
<p style="margin:0 0 16px">${button(origin, "Open today's reading")}</p>
<p style="margin:0;font:14px Arial,sans-serif"><a href="${esc(reading.url)}" style="color:#7a1f2b">Read the passage online</a></p>`,
        `<a href="${esc(unsubscribe)}" style="color:#8a7f70">Stop daily reminders</a>`,
      ),
      headers: {
        "List-Unsubscribe": `<${unsubscribe}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
  }

  for (let i = 0; i < emails.length; i += 100) await sendEmails(emails.slice(i, i + 100));
  return Response.json({ sent: emails.length });
}
