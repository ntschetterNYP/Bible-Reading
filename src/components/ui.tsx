"use client";

import type { PlanDay } from "@/lib/plan";

export function Check({ on, size = 24 }: { on: boolean; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={`grid shrink-0 place-items-center rounded-full border-2 transition-colors ${
        on ? "border-accent bg-accent text-on-accent" : "border-muted/50 bg-transparent text-transparent"
      }`}
    >
      <svg viewBox="0 0 16 16" width={size * 0.6} height={size * 0.6} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3.5 8.5 3 3 6-7" />
      </svg>
    </span>
  );
}

/** One plan day: tap the row to check it off, tap "Read" to open the passage. */
export function DayRow({
  day, done, onToggle, label, highlight,
}: {
  day: PlanDay;
  done: boolean;
  onToggle: () => void;
  label: string;
  highlight?: boolean;
}) {
  return (
    <li className={`flex items-center ${highlight ? "bg-accent-soft" : ""}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        onClick={onToggle}
        className="flex min-h-12 flex-1 items-center gap-3 px-4 py-2 text-left"
      >
        <Check on={done} />
        <span className="w-14 shrink-0 text-xs font-medium tabular-nums text-muted">{label}</span>
        <span className={`font-serif text-[17px] ${done ? "text-muted line-through decoration-muted/40" : ""}`}>
          {day.passage}
        </span>
      </button>
      <a
        href={day.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`Read ${day.passage}`}
        className="px-4 py-3 text-sm font-medium text-accent"
      >
        Read
      </a>
    </li>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-card ${className}`}>{children}</section>;
}

export function Toggle({
  checked, onChange, title, detail,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  detail: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-4 px-4 py-4">
      <span className="flex-1">
        <span className="block font-medium">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{detail}</span>
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-muted/30 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-accent peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-card px-4 py-3 text-base outline-none placeholder:text-muted/70 focus:border-accent";
export const primaryButton =
  "w-full rounded-xl bg-accent px-4 py-3 font-semibold text-on-accent transition-opacity disabled:opacity-50";
