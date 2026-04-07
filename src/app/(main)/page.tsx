import { format, parseISO } from "date-fns";
import { Suspense } from "react";

import { PageHero } from "@/components/PageHero";
import { WorkoutCalendar } from "@/components/WorkoutCalendar";
import { WorkoutCard } from "@/components/WorkoutCard";
import { HERO_IMAGES } from "@/lib/hero-images";
import {
  buildLatestPerWorkoutType,
  collectLoggedDates,
  workoutTypesByDate,
  workoutsOnDate,
} from "@/lib/workout-summaries";
import { getAllWorkoutsChronological } from "@/lib/workouts-data";

type Props = {
  searchParams: Promise<{ date?: string }>;
};

function parseDateParam(raw: string | undefined): string | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  return raw;
}

export default async function DashboardPage({ searchParams }: Props) {
  const sp = await searchParams;
  const selectedDate = parseDateParam(sp.date);

  const all = await getAllWorkoutsChronological();
  const loggedDates = collectLoggedDates(all);
  const typesByDate = workoutTypesByDate(all);
  const latestByType = buildLatestPerWorkoutType(all);
  const dayWorkouts = selectedDate ? workoutsOnDate(all, selectedDate) : [];

  return (
    <div className="space-y-10">
      <PageHero
        title="Training hub"
        subtitle="Latest session for each workout focus. Open the calendar to jump to any training day."
        eyebrow="Dashboard"
        imageSrc={HERO_IMAGES.dashboard}
        imageAlt="Gym floor with dumbbells and training space"
        priority
      />

      <Suspense fallback={null}>
        <WorkoutCalendar
          key={selectedDate ?? "all"}
          loggedDates={loggedDates}
          typesByDate={typesByDate}
        />
      </Suspense>

      {selectedDate ? (
        <section className="space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-wide text-zinc-100">
            {format(parseISO(selectedDate), "EEEE, MMMM d, yyyy")}
          </h2>
          {dayWorkouts.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-6 py-10 text-center text-zinc-500 ring-1 ring-white/5">
              Nothing logged on this day.
            </div>
          ) : (
            <ul className="flex flex-col gap-5">
              {dayWorkouts.map((w) => (
                <li key={w.id}>
                  <WorkoutCard workout={w} allWorkouts={all} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <section className="space-y-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-wide text-zinc-100">
            Latest by workout type
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            One card per focus (Chest, Legs, …) — your most recent session for
            that day&apos;s split. Edit from the card.
          </p>
        </div>
        {all.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-zinc-600/50 bg-zinc-900/40 px-6 py-14 text-center ring-1 ring-white/5">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_65%)]" />
            <p className="relative text-base text-zinc-400">
              No workouts yet.
            </p>
            <a
              href="/workouts/new"
              className="relative mt-5 inline-flex items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              Log your first workout
            </a>
          </div>
        ) : latestByType.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-6 py-10 text-center text-zinc-500">
            No sessions found.
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2">
            {latestByType.map(({ workout_type, workout }) => (
              <li key={workout_type}>
                <WorkoutCard workout={workout} allWorkouts={all} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
