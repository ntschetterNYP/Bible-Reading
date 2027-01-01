"use client";

import { useState } from "react";
import { useApp } from "./app-provider";
import { Card, Toggle, inputClass, primaryButton } from "./ui";

export function Onboarding() {
  const { saveProfile, year } = useApp();
  const [name, setName] = useState("");
  const [reminders, setReminders] = useState(true);
  const [share, setShare] = useState(true);
  const [saving, setSaving] = useState(false);

  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <h1 className="font-serif text-3xl">Welcome</h1>
      <p className="mt-2 text-muted">A couple of things before you start the {year} plan.</p>
      <form
        className="mt-8 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          await saveProfile({ display_name: name.trim(), reminders_enabled: reminders, share_progress: share });
          setSaving(false);
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Your name</span>
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoFocus autoComplete="given-name" placeholder="Nathan" />
        </label>
        <Card className="divide-y divide-line">
          <Toggle checked={reminders} onChange={setReminders} title="Daily reminder email" detail="Each morning, get the day's reading in your inbox." />
          <Toggle checked={share} onChange={setShare} title="Share my progress" detail="Others using this app see your name and how far along you are." />
        </Card>
        <button className={primaryButton} disabled={saving || !name.trim()}>
          {saving ? "Saving…" : "Start reading"}
        </button>
      </form>
    </main>
  );
}
