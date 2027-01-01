"use client";

import Link from "next/link";
import { useApp } from "@/components/app-provider";
import { Card, Check, DayRow } from "@/components/ui";
import { computeStats, PLAN, planPosition } from "@/lib/plan";

export default function TodayPage() {
  const { profile, year, todayKey, done, toggle } = useApp();
  const { index, reading } = planPosition(todayKey);
  const stats = computeStats(done, todayKey);
  const next = PLAN[index + 1];
  const pct = Math.round((stats.completed / stats.total) * 100);
  const date = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const recentMissed = stats.missed.slice(-5).reverse();

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-medium uppercase tracking-widest text-accent">{date}</p>
        <h1 className="mt-1 font-serif text-3xl">Good to see you, {profile.display_name}</h1>
      </header>

      <Card className="p-6">
        <p className="text-sm text-muted">Today&rsquo;s reading</p>
        {reading ? (
          <>
            <h2 className="mt-1 font-serif text-4xl leading-tight">{reading.passage}</h2>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                aria-pressed={stats.todayDone}
                onClick={() => toggle(reading.key)}
                className={`flex flex-1 items-center justify-center gap-2.5 rounded-xl px-4 py-3.5 font-semibold transition-colors ${
                  stats.todayDone ? "bg-accent-soft text-accent" : "bg-accent text-on-accent"
                }`}
              >
                {stats.todayDone && <Check on size={20} />}
                {stats.todayDone ? "Read today" : "Mark as read"}
              </button>
              <a
                href={reading.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center rounded-xl border border-line px-4 py-3.5 font-semibold"
              >
                Read the passage
              </a>
            </div>
          </>
        ) : (
          <p className="mt-1 font-serif text-2xl">Nothing scheduled for leap day. A good day to catch up.</p>
        )}
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <Stat value={`${pct}%`} label={`${stats.completed} of ${stats.total} days`} />
        <Stat value={String(stats.streak)} label={"day streak"} />
        <Stat value={String(stats.missed.length)} label={stats.missed.length === 1 ? "day to catch up" : "days to catch up"} />
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={`${year} plan progress`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
      </div>

      {recentMissed.length > 0 && (
        <Card>
          <div className="flex items-baseline justify-between px-4 pb-1 pt-4">
            <h2 className="font-serif text-xl">Catch up</h2>
            {stats.missed.length > recentMissed.length && (
              <Link href="/plan" className="text-sm font-medium text-accent">
                All {stats.missed.length}
              </Link>
            )}
          </div>
          <ul className="divide-y divide-line">
            {recentMissed.map((d) => (
              <DayRow key={d.key} day={d} done={false} onToggle={() => toggle(d.key)} label={`${d.monthName.slice(0, 3)} ${d.day}`} />
            ))}
          </ul>
        </Card>
      )}

      {next && (
        <p className="px-1 text-sm text-muted">
          Tomorrow: <span className="font-serif text-base text-ink">{next.passage}</span>
        </p>
      )}

      <blockquote className="border-l-2 border-gold px-4 py-1 font-serif italic text-muted">
        Search me, O God, and know my heart! Try me and know my thoughts! And see if there be any grievous way in me,
        and lead me in the way everlasting!
        <footer className="mt-1 text-sm not-italic">Psalm 139:23&ndash;24</footer>
      </blockquote>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card className="px-3 py-4 text-center">
      <p className="font-serif text-3xl tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </Card>
  );
}
