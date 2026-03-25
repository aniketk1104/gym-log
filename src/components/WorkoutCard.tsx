import { format, parseISO } from "date-fns";
import Link from "next/link";

import { exercisePrFlags, maxWeightPriorToWorkout } from "@/lib/pr";
import { workoutTypeAccent } from "@/lib/workout-theme";
import type { WorkoutRow } from "@/types/workout";

import { DeleteWorkoutButton } from "./DeleteWorkoutButton";

export function WorkoutCard({
  workout,
  allWorkouts,
}: {
  workout: WorkoutRow;
  allWorkouts: WorkoutRow[];
}) {
  const prior = maxWeightPriorToWorkout(allWorkouts, workout);
  const prByExercise = exercisePrFlags(workout, prior);
  const dateLabel = format(parseISO(workout.date), "EEE, MMM d, yyyy");
  const accent = workoutTypeAccent(workout.workout_type);

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-4 shadow-lg ${accent.glow} ring-1 ring-white/5 transition-all duration-300 hover:border-zinc-700/90 hover:bg-zinc-900/70 hover:ring-emerald-500/10`}
    >
      <div
        className={`absolute left-0 top-0 h-full w-1 bg-gradient-to-b ${accent.bar} opacity-90`}
        aria-hidden
      />
      <div className="relative pl-3 sm:pl-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {dateLabel}
            </p>
            <h2
              className={`mt-1 font-[family-name:var(--font-display)] text-2xl uppercase tracking-wide ${accent.label}`}
            >
              {workout.workout_type}
            </h2>
          </div>
          <div className="flex items-start gap-2">
            <Link
              href={`/workouts/${workout.id}/edit`}
              className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 hover:text-emerald-200"
            >
              Edit
            </Link>
            <DeleteWorkoutButton workoutId={workout.id} />
          </div>
        </div>

        <ul className="mt-4 space-y-4">
          {workout.exercises.map((ex, idx) => {
            const prSetIdx = prByExercise.get(ex.name);
            return (
              <li key={`${workout.id}-ex-${idx}`}>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-200">{ex.name}</span>
                  {prSetIdx && prSetIdx.size > 0 ? (
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-500/30">
                      PR
                    </span>
                  ) : null}
                </div>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {ex.sets.map((s, i) => {
                    const isPr = prSetIdx?.has(i);
                    return (
                      <li
                        key={`${ex.name}-${i}`}
                        className={`rounded-lg px-2.5 py-1.5 text-sm tabular-nums ${
                          isPr
                            ? "border border-amber-500/40 bg-amber-500/15 text-amber-100 shadow-sm shadow-amber-900/20"
                            : "border border-zinc-700/50 bg-zinc-800/60 text-zinc-300"
                        }`}
                      >
                        {s.weight} kg × {s.reps}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
