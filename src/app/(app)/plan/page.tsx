"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/components/app-provider";
import { Card, DayRow } from "@/components/ui";
import { MONTH_NAMES, PLAN, planPosition } from "@/lib/plan";

export default function PlanPage() {
  const { year, todayKey, done, toggle } = useApp();
  const currentMonth = PLAN[planPosition(todayKey).index].month;
  const currentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (currentMonth > 1) currentRef.current?.scrollIntoView({ block: "start" });
  }, [currentMonth]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-3xl">{year} Reading Plan</h1>
        <p className="mt-2 font-serif text-sm italic text-muted">
          And these words that I command you today shall be on your heart. &mdash; Deuteronomy 6:6
        </p>
      </header>

      <nav aria-label="Months" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {MONTH_NAMES.map((name, i) => (
          <a
            key={name}
            href={`#${name}`}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
              i + 1 === currentMonth ? "border-accent bg-accent text-on-accent" : "border-line bg-card text-muted"
            }`}
          >
            {name.slice(0, 3)}
          </a>
        ))}
      </nav>

      {MONTH_NAMES.map((name, i) => {
        const days = PLAN.filter((d) => d.month === i + 1);
        const read = days.filter((d) => done.has(d.key)).length;
        return (
          <section key={name} id={name} ref={i + 1 === currentMonth ? currentRef : undefined} className="scroll-mt-4">
            <div className="mb-2 flex items-baseline justify-between px-1">
              <h2 className="font-serif text-2xl">{name}</h2>
              <p className="text-sm tabular-nums text-muted">
                {read} of {days.length}
              </p>
            </div>
            <Card className="overflow-hidden">
              <ul className="divide-y divide-line">
                {days.map((d) => (
                  <DayRow
                    key={d.key}
                    day={d}
                    done={done.has(d.key)}
                    onToggle={() => toggle(d.key)}
                    label={d.key === todayKey ? "Today" : String(d.day)}
                    highlight={d.key === todayKey}
                  />
                ))}
              </ul>
            </Card>
          </section>
        );
      })}
    </div>
  );
}
