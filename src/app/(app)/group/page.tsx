"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/app-provider";
import { Card } from "@/components/ui";
import { computeStats } from "@/lib/plan";
import { supabase } from "@/lib/supabase";

type Member = { is_me: boolean; display_name: string; day_keys: string[] };

export default function GroupPage() {
  const { year, todayKey, profile, done } = useApp();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stale = false;
    supabase()
      .rpc("group_progress", { p_year: year })
      .then(({ data, error }) => {
        if (stale) return;
        if (error) setFailed(true);
        else setMembers(data as Member[]);
      });
    return () => {
      stale = true;
    };
  }, [year, profile.share_progress, profile.display_name]);

  const rows = (members ?? [])
    .map((m) => ({ ...m, stats: computeStats(m.is_me ? done : new Set(m.day_keys), todayKey) }))
    .sort((a, b) => b.stats.completed - a.stats.completed || a.display_name.localeCompare(b.display_name));

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-3xl">Reading together</h1>
        <p className="mt-1 text-muted">Everyone who shares their progress for {year}.</p>
      </header>

      {!profile.share_progress && (
        <Card className="p-4 text-sm">
          You&rsquo;re not on this list because sharing is off.{" "}
          <Link href="/settings" className="font-medium text-accent">
            Turn it on in Settings
          </Link>
        </Card>
      )}

      {failed ? (
        <p className="text-muted">We couldn&rsquo;t load the group. Check your connection and reload.</p>
      ) : !members ? (
        <p className="text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-muted">No one is sharing yet. Invite someone by sending them this site&rsquo;s address.</p>
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {rows.map((m, i) => (
              <li key={i} className="px-4 py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate font-serif text-xl">
                    {m.display_name}
                    {m.is_me && <span className="ml-2 font-sans text-xs text-muted">you</span>}
                  </p>
                  <p className="shrink-0 text-sm tabular-nums text-muted">
                    {m.stats.completed} of {m.stats.total}
                  </p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(m.stats.completed / m.stats.total) * 100}%` }} />
                </div>
                <p className="mt-2 text-sm text-muted">
                  {m.stats.todayDone ? "Read today" : "Not yet today"} &middot; {m.stats.streak}-day streak
                  {m.stats.missed.length > 0 && <> &middot; {m.stats.missed.length} to catch up</>}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
