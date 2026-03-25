import type { WorkoutRow } from "@/types/workout";

export type ProgressPoint = { date: string; value: number };

export function buildProgressSeries(
  workouts: WorkoutRow[],
  exerciseName: string,
  mode: "max" | "volume"
): ProgressPoint[] {
  const key = exerciseName.toLowerCase();
  const byDate = new Map<string, { maxW: number; vol: number }>();
  for (const w of workouts) {
    const ex = w.exercises.find((e) => e.name.toLowerCase() === key);
    if (!ex) continue;
    const maxW = Math.max(...ex.sets.map((s) => s.weight), 0);
    const vol = ex.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
    const cur = byDate.get(w.date) ?? { maxW: 0, vol: 0 };
    byDate.set(w.date, {
      maxW: Math.max(cur.maxW, maxW),
      vol: cur.vol + vol,
    });
  }
  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({
      date,
      value: mode === "max" ? v.maxW : Math.round(v.vol),
    }));
}

export function exerciseNamesInWorkouts(workouts: WorkoutRow[]): string[] {
  const set = new Set<string>();
  for (const w of workouts) {
    for (const e of w.exercises) {
      if (e.name.trim()) set.add(e.name.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
