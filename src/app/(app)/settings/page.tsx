"use client";

import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { Card, Toggle, inputClass } from "@/components/ui";

export default function SettingsPage() {
  const { email, profile, saveProfile, signOut } = useApp();
  const [name, setName] = useState(profile.display_name ?? "");
  const [saved, setSaved] = useState(false);
  const trimmed = name.trim();
  const changed = trimmed !== "" && trimmed !== profile.display_name;

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-3xl">Settings</h1>

      <form
        className="space-y-1.5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (changed) setSaved(await saveProfile({ display_name: trimmed }));
        }}
      >
        <label htmlFor="name" className="block text-sm font-medium">
          Your name
        </label>
        <div className="flex gap-2">
          <input id="name" className={inputClass} value={name} maxLength={40} required onChange={(e) => { setName(e.target.value); setSaved(false); }} />
          <button disabled={!changed} className="rounded-xl bg-accent px-5 font-semibold text-on-accent disabled:opacity-40">
            Save
          </button>
        </div>
        <p className="h-5 text-sm text-muted" aria-live="polite">{saved && !changed ? "Saved" : ""}</p>
      </form>

      <Card className="divide-y divide-line">
        <Toggle
          checked={profile.reminders_enabled}
          onChange={(v) => saveProfile({ reminders_enabled: v })}
          title="Daily reminder email"
          detail={`Each morning, the day's reading is sent to ${email}.`}
        />
        <Toggle
          checked={profile.share_progress}
          onChange={(v) => saveProfile({ share_progress: v })}
          title="Share my progress"
          detail="Others using this app see your name and how far along you are."
        />
      </Card>

      <div className="flex items-center justify-between px-1 pt-2">
        <p className="truncate text-sm text-muted">Signed in as {email}</p>
        <button type="button" onClick={signOut} className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-accent">
          Sign out
        </button>
      </div>
    </div>
  );
}
