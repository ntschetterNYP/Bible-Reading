"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { localToday } from "@/lib/plan";

export type Profile = {
  display_name: string | null;
  timezone: string;
  reminders_enabled: boolean;
  share_progress: boolean;
};

type AppState = {
  email: string;
  profile: Profile;
  year: number;
  todayKey: string;
  done: ReadonlySet<string>;
  toggle: (dayKey: string) => void;
  saveProfile: (patch: Partial<Profile>) => Promise<boolean>;
  signOut: () => void;
};

const Ctx = createContext<AppState | null>(null);
export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
};

type Loaded = { userId: string; email: string; year: number; profile: Profile; done: Set<string> };

export function AppProvider({
  children, onboarding,
}: {
  children: React.ReactNode;
  onboarding: React.ReactNode;
}) {
  const router = useRouter();
  const [userId, setUserId] = useState<{ id: string; email: string } | null>(null);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState(() => localToday());

  // Who is signed in?
  useEffect(() => {
    const sb = supabase();
    const apply = (user: { id: string; email?: string } | undefined) => {
      if (!user) {
        setUserId(null);
        router.replace("/login");
      } else setUserId((prev) => (prev?.id === user.id ? prev : { id: user.id, email: user.email ?? "" }));
    };
    sb.auth.getSession().then(({ data }) => apply(data.session?.user));
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => apply(session?.user));
    return () => sub.subscription.unsubscribe();
  }, [router]);

  // Roll over to the new day if the app is left open past midnight.
  useEffect(() => {
    const tick = () => setToday((t) => {
      const n = localToday();
      return n.key === t.key && n.year === t.year ? t : n;
    });
    const id = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  // Load their profile and this year's progress.
  useEffect(() => {
    if (!userId) return;
    let stale = false;
    const sb = supabase();
    (async () => {
      const [profile, progress] = await Promise.all([
        sb.from("profiles").select("display_name, timezone, reminders_enabled, share_progress").eq("id", userId.id).single(),
        sb.from("reading_progress").select("day_key").eq("plan_year", today.year),
      ]);
      if (stale) return;
      if (profile.error || progress.error) {
        setError("We couldn't load your reading plan. Check your connection and reload.");
        return;
      }
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && tz !== profile.data.timezone) {
        profile.data.timezone = tz;
        sb.from("profiles").update({ timezone: tz }).eq("id", userId.id).then(() => {});
      }
      setData({
        userId: userId.id,
        email: userId.email,
        year: today.year,
        profile: profile.data,
        done: new Set(progress.data.map((r) => r.day_key)),
      });
    })();
    return () => {
      stale = true;
    };
  }, [userId, today.year]);

  const setDone = (key: string, on: boolean) =>
    setData((d) => {
      if (!d) return d;
      const done = new Set(d.done);
      if (on) done.add(key);
      else done.delete(key);
      return { ...d, done };
    });

  const toggle = useCallback(
    (key: string) => {
      if (!data) return;
      const on = !data.done.has(key);
      setDone(key, on);
      setError(null);
      const table = supabase().from("reading_progress");
      const request = on
        ? table.upsert({ user_id: data.userId, plan_year: data.year, day_key: key }, { ignoreDuplicates: true })
        : table.delete().eq("user_id", data.userId).eq("plan_year", data.year).eq("day_key", key);
      request.then(({ error }) => {
        if (!error) return;
        setDone(key, !on);
        setError("That change didn't save. Check your connection and try again.");
      });
    },
    [data],
  );

  const saveProfile = useCallback(
    async (patch: Partial<Profile>) => {
      if (!data) return false;
      const { error } = await supabase().from("profiles").update(patch).eq("id", data.userId);
      if (error) {
        setError("Your settings didn't save. Check your connection and try again.");
        return false;
      }
      setError(null);
      setData((d) => d && { ...d, profile: { ...d.profile, ...patch } });
      return true;
    },
    [data],
  );

  const value = useMemo<AppState | null>(
    () =>
      data && userId && data.userId === userId.id
        ? {
            email: data.email,
            profile: data.profile,
            year: data.year,
            todayKey: today.key,
            done: data.done,
            toggle,
            saveProfile,
            signOut: () => void supabase().auth.signOut(),
          }
        : null,
    [data, userId, today.key, toggle, saveProfile],
  );

  const banner = error && (
    <p role="alert" className="fixed inset-x-4 top-4 z-20 mx-auto max-w-md rounded-xl bg-ink px-4 py-3 text-center text-sm text-paper shadow-lg">
      {error}
    </p>
  );

  if (!value)
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        {banner || <p className="font-serif text-lg">Opening your reading plan…</p>}
      </div>
    );

  return (
    <Ctx.Provider value={value}>
      {banner}
      {value.profile.display_name ? children : onboarding}
    </Ctx.Provider>
  );
}
