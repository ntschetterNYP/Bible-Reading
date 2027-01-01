"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { inputClass, primaryButton } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    supabase().auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/");
    });
  }, [router]);

  async function sendCode() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setCode("");
        setStep("code");
      } else setMessage((await res.json().catch(() => null))?.error ?? "Something went wrong. Please try again.");
    } catch {
      setMessage("We couldn't reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  async function verify() {
    setBusy(true);
    setMessage(null);
    const { error } = await supabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
    if (error) {
      setMessage("That code didn't work. Check it, or send a new one.");
      setBusy(false);
    } else router.replace("/");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <p className="text-sm font-medium uppercase tracking-widest text-accent">Bible Reading Plan</p>
      <h1 className="mt-2 font-serif text-4xl leading-tight">Through the Bible in a year, together.</h1>

      {step === "email" ? (
        <form className="mt-10 space-y-4" onSubmit={(e) => { e.preventDefault(); sendCode(); }}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Email address</span>
            <input className={inputClass} type="email" required autoFocus autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <button className={primaryButton} disabled={busy}>
            {busy ? "Sending…" : "Email me a sign-in code"}
          </button>
          <p className="text-sm text-muted">No password needed. New here? This creates your account.</p>
        </form>
      ) : (
        <form className="mt-10 space-y-4" onSubmit={(e) => { e.preventDefault(); verify(); }}>
          <p className="text-muted">
            We sent a code to <span className="font-medium text-ink">{email}</span>. Enter it here, or tap the link in the email.
          </p>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Sign-in code</span>
            <input className={`${inputClass} text-center font-mono text-2xl tracking-[0.3em]`} required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          </label>
          <button className={primaryButton} disabled={busy || code.length < 6}>
            {busy ? "Checking…" : "Sign in"}
          </button>
          <div className="flex justify-between text-sm font-medium text-accent">
            <button type="button" onClick={() => { setStep("email"); setMessage(null); }}>Use a different email</button>
            <button type="button" disabled={busy} onClick={sendCode}>Send a new code</button>
          </div>
        </form>
      )}

      <p role="alert" className="mt-4 min-h-6 text-sm text-accent">{message}</p>
    </main>
  );
}
