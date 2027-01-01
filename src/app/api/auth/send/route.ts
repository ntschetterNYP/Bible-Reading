import { adminClient, button, emailLayout, sendEmails, siteOrigin } from "@/lib/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Emails a one-time sign-in code (and link). Creates the account on first use. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL_RE.test(email) || email.length > 254) return fail("Enter a valid email address.", 400);

  try {
    const admin = adminClient();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || null;
    const since = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
    const count = async (col: "email" | "ip", val: string, min: number) => {
      const { count, error } = await admin
        .from("login_requests")
        .select("id", { count: "exact", head: true })
        .eq(col, val)
        .gte("created_at", since(min));
      if (error) throw error;
      return count ?? 0;
    };
    if ((await count("email", email, 15)) >= 3 || (ip && (await count("ip", ip, 60)) >= 15))
      return fail("Too many sign-in emails. Please wait a few minutes and try again.", 429);
    const { error: logError } = await admin.from("login_requests").insert({ email, ip });
    if (logError) throw logError;

    let link = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (link.error) {
      // First sign-in: make the account, then try again.
      const created = await admin.auth.admin.createUser({ email, email_confirm: true });
      if (created.error) throw link.error;
      link = await admin.auth.admin.generateLink({ type: "magiclink", email });
      if (link.error) throw link.error;
    }
    const { email_otp: code, hashed_token } = link.data.properties;
    const url = `${siteOrigin(req)}/auth/confirm?token_hash=${encodeURIComponent(hashed_token)}`;

    await sendEmails([
      {
        to: email,
        subject: `${code} is your Bible Reading sign-in code`,
        text: `Your sign-in code is ${code}\n\nOr open this link on this device:\n${url}\n\nThe code expires in one hour. If you didn't ask for it, you can ignore this email.`,
        html: emailLayout(
          `<p style="margin:0 0 8px;font-size:17px">Your sign-in code</p>
<p style="margin:0 0 24px;font:700 34px/1 'Courier New',monospace;letter-spacing:.2em">${code}</p>
<p style="margin:0 0 24px">${button(url, "Sign in")}</p>
<p style="margin:0;font:13px/1.5 Arial,sans-serif;color:#8a7f70">The code expires in one hour. If you didn't ask for it, you can ignore this email.</p>`,
        ),
      },
    ]);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("sign-in email failed", e);
    return fail("We couldn't send the sign-in email. Please try again shortly.", 500);
  }
}
