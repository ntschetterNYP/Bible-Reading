import { adminClient, verifyUserId } from "@/lib/server";

async function unsubscribe(req: Request) {
  const params = new URL(req.url).searchParams;
  const id = params.get("u") ?? "";
  const sig = params.get("sig") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id) || !verifyUserId(id, sig)) return false;
  const { error } = await adminClient().from("profiles").update({ reminders_enabled: false }).eq("id", id);
  return !error;
}

const page = (message: string, status: number) =>
  new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bible Reading</title>
<body style="font-family:Georgia,serif;background:#f6f1e7;color:#2b2622;display:grid;place-items:center;min-height:90vh;margin:0;padding:24px;text-align:center">
<div><p style="font-size:20px">${message}</p><p><a href="/" style="color:#7a1f2b">Open the reading plan</a></p></div>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

export async function GET(req: Request) {
  return (await unsubscribe(req))
    ? page("Daily reminders are turned off. You can turn them back on in Settings.", 200)
    : page("That unsubscribe link isn't valid. You can turn reminders off in Settings.", 400);
}

// One-click unsubscribe from mail clients (RFC 8058).
export async function POST(req: Request) {
  return new Response(null, { status: (await unsubscribe(req)) ? 200 : 400 });
}
