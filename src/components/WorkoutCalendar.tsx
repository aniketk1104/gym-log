"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { chartColorForWorkoutType } from "@/lib/workout-theme";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const WEEK_STARTS_ON = 1 as const;

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

const MAX_DOTS = 3;

export function WorkoutCalendar({
  loggedDates,
  typesByDate,
}: {
  loggedDates: string[];
  /** YYYY-MM-DD → workout focus names logged that day (order preserved). */
  typesByDate: Record<string, string[]>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date");

  const selected =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : null;

  const loggedSet = useMemo(() => new Set(loggedDates), [loggedDates]);

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const [visibleMonth, setVisibleMonth] = useState(() =>
    selected ? startOfMonth(parseISO(selected)) : startOfMonth(new Date())
  );

  const monthStart = startOfMonth(visibleMonth);
  const monthEnd = endOfMonth(visibleMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: WEEK_STARTS_ON });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: WEEK_STARTS_ON });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  function selectDay(d: Date) {
    router.push(`/?date=${format(d, "yyyy-MM-dd")}`);
    setOpen(false);
  }

  function clearDate() {
    router.push("/");
    setOpen(false);
  }

  const triggerLabel = selected
    ? format(parseISO(selected), "MMM d, yyyy")
    : "Pick a date";

  return (
    <div className="relative w-full sm:inline-block sm:w-auto">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Open calendar to browse workouts by date"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700/90 bg-zinc-900/70 px-3.5 py-2.5 text-sm font-medium text-zinc-200 shadow-sm ring-1 ring-white/5 transition-colors hover:border-zinc-600 hover:bg-zinc-800/80 sm:w-auto sm:justify-start"
        >
          <CalendarIcon className="shrink-0 text-emerald-400/90" />
          <span>{triggerLabel}</span>
        </button>
        {selected ? (
          <button
            type="button"
            onClick={clearDate}
            className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-emerald-400 hover:underline"
          >
            Clear
          </button>
        ) : null}
      </div>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Close calendar"
            className="fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Workout calendar"
            className="fixed left-1/2 top-[max(5rem,15vh)] z-50 w-[min(calc(100vw-1.5rem),18.5rem)] -translate-x-1/2 rounded-2xl border border-zinc-700/90 bg-zinc-900/95 p-3 shadow-2xl shadow-black/50 ring-1 ring-white/10 backdrop-blur-xl sm:absolute sm:left-0 sm:top-full sm:mt-2 sm:translate-x-0"
          >
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => setVisibleMonth((m) => subMonths(m, 1))}
                className="rounded-lg px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                aria-label="Previous month"
              >
                ←
              </button>
              <span className="min-w-0 truncate text-center text-xs font-semibold text-zinc-200">
                {format(visibleMonth, "MMM yyyy")}
              </span>
              <button
                type="button"
                onClick={() => setVisibleMonth((m) => addMonths(m, 1))}
                className="rounded-lg px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                aria-label="Next month"
              >
                →
              </button>
            </div>

            <div className="mt-2 grid grid-cols-7 gap-0.5 text-center text-[8px] font-semibold text-zinc-500">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-0.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-0.5">
              {days.map((day) => {
                const iso = format(day, "yyyy-MM-dd");
                const inMonth = isSameMonth(day, visibleMonth);
                const isSelected = selected === iso;
                const types = typesByDate[iso] ?? [];
                const hasLog = types.length > 0 || loggedSet.has(iso);
                const titleHint =
                  inMonth && types.length > 0
                    ? `${format(day, "MMM d")}: ${types.join(", ")}`
                    : undefined;

                return (
                  <button
                    key={iso}
                    type="button"
                    title={titleHint}
                    onClick={() => inMonth && selectDay(day)}
                    disabled={!inMonth}
                    className={[
                      "relative flex h-8 w-8 flex-col items-center justify-center gap-0 rounded-md pb-1 pt-0.5 text-[11px] leading-none transition-colors",
                      !inMonth
                        ? "pointer-events-none text-transparent"
                        : "text-zinc-300 hover:bg-zinc-800",
                      isSelected
                        ? "bg-emerald-600 font-semibold text-white hover:bg-emerald-600"
                        : "",
                      isToday(day) && !isSelected
                        ? "ring-1 ring-emerald-500/45 ring-inset"
                        : "",
                    ].join(" ")}
                  >
                    {inMonth ? format(day, "d") : ""}
                    {inMonth && types.length > 0 ? (
                      <span
                        className="flex max-w-full justify-center gap-px px-0.5"
                        aria-hidden
                      >
                        {types.slice(0, MAX_DOTS).map((t) => (
                          <span
                            key={t}
                            className="h-1 w-1 shrink-0 rounded-full ring-1 ring-black/20"
                            style={{
                              backgroundColor: chartColorForWorkoutType(t),
                            }}
                          />
                        ))}
                        {types.length > MAX_DOTS ? (
                          <span
                            className={`text-[7px] font-bold leading-none ${
                              isSelected ? "text-white/85" : "text-zinc-400"
                            }`}
                          >
                            +
                          </span>
                        ) : null}
                      </span>
                    ) : inMonth && hasLog ? (
                      <span
                        className={`h-1 w-1 rounded-full ${
                          isSelected ? "bg-white" : "bg-emerald-400"
                        }`}
                        aria-hidden
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <p className="mt-2 border-t border-zinc-800/80 pt-2 text-[10px] leading-snug text-zinc-500">
              Colored dots = workout focus that day (hover for names). Tap a day
              to view sessions below.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}
