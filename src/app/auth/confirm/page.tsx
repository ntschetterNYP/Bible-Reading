"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

/** Landing page for the sign-in link in the email. */
export default function ConfirmPage() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const token_hash = new URLSearchParams(window.location.search).get("token_hash");
    const sb = supabase();
    (async () => {
      if (token_hash) {
        const { error } = await sb.auth.verifyOtp({ token_hash, type: "email" });
        if (!error) return router.replace("/");
      }
      // The link may already have been used on this device.
      const { data } = await sb.auth.getSession();
      if (data.session) router.replace("/");
      else setFailed(true);
    })();
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      {failed ? (
        <div>
          <p className="font-serif text-2xl">That sign-in link has expired or was already used.</p>
          <Link href="/login" className="mt-4 inline-block font-semibold text-accent">
            Get a new one
          </Link>
        </div>
      ) : (
        <p className="font-serif text-lg text-muted">Signing you in…</p>
      )}
    </main>
  );
}
