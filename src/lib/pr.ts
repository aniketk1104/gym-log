import type { Exercise, WorkoutRow } from "@/types/workout";

/** Max weight per exercise name from all workouts strictly before `target` in timeline order. */
export function maxWeightPriorToWorkout(
  all: WorkoutRow[],
  target: WorkoutRow
): Map<string, number> {
  const map = new Map<string, number>();
  const sorted = [...all].sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.created_at.localeCompare(b.created_at)
  );
  for (const w of sorted) {
    if (w.id === target.id) break;
    for (const ex of w.exercises) {
      const key = ex.name.toLowerCase();
      for (const s of ex.sets) {
        const prev = map.get(key) ?? 0;
        if (s.weight > prev) map.set(key, s.weight);
      }
    }
  }
  return map;
}

export function exercisePrFlags(
  workout: WorkoutRow,
  priorMax: Map<string, number>
): Map<string, Set<number>> {
  /* set index -> PR at that set's weight for this exercise name */
  const flags = new Map<string, Set<number>>();
  for (const ex of workout.exercises) {
    const key = ex.name.toLowerCase();
    const before = priorMax.get(key) ?? 0;
    const setIdx = new Set<number>();
    ex.sets.forEach((s, i) => {
      if (s.weight > before) setIdx.add(i);
    });
    if (setIdx.size) flags.set(ex.name, setIdx);
  }
  return flags;
}

export function maxWeightInExercise(ex: Exercise): number {
  return ex.sets.reduce((m, s) => Math.max(m, s.weight), 0);
}

export function volumeInExercise(ex: Exercise): number {
  return ex.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
}
