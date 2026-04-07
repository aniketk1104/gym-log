import type { WorkoutRow } from "@/types/workout";

/** Most recent workout row for each distinct `workout_type` value. */
export type LatestByTypeEntry = {
  workout_type: string;
  workout: WorkoutRow;
};

export function buildLatestPerWorkoutType(
  workouts: WorkoutRow[]
): LatestByTypeEntry[] {
  const sorted = [...workouts].sort((a, b) => {
    const d = b.date.localeCompare(a.date);
    if (d !== 0) return d;
    return b.created_at.localeCompare(a.created_at);
  });

  const map = new Map<string, WorkoutRow>();
  for (const w of sorted) {
    const t = w.workout_type;
    if (!map.has(t)) map.set(t, w);
  }

  return Array.from(map.entries())
    .map(([workout_type, workout]) => ({ workout_type, workout }))
    .sort((a, b) => {
      const d = b.workout.date.localeCompare(a.workout.date);
      if (d !== 0) return d;
      return b.workout.created_at.localeCompare(a.workout.created_at);
    });
}

export function workoutsOnDate(
  workouts: WorkoutRow[],
  date: string
): WorkoutRow[] {
  return workouts
    .filter((w) => w.date === date)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function collectLoggedDates(workouts: WorkoutRow[]): string[] {
  const s = new Set<string>();
  for (const w of workouts) s.add(w.date);
  return Array.from(s).sort((a, b) => b.localeCompare(a));
}

/** Per date, unique workout types in chronological order of first session that day. */
export function workoutTypesByDate(workouts: WorkoutRow[]): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const w of workouts) {
    const list = result[w.date] ?? (result[w.date] = []);
    if (!list.includes(w.workout_type)) list.push(w.workout_type);
  }
  return result;
}
