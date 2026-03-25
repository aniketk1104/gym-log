import type { Exercise } from "@/types/workout";

/**
 * Merges `incoming` into `base`. Same exercise name (case-insensitive) appends
 * sets; new names add new exercises.
 */
export function mergeExerciseLists(base: Exercise[], incoming: Exercise[]): Exercise[] {
  const out: Exercise[] = base.map((e) => ({
    name: e.name,
    sets: [...e.sets],
  }));

  for (const inc of incoming) {
    const name = inc.name.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    const idx = out.findIndex((e) => e.name.trim().toLowerCase() === key);
    if (idx >= 0) {
      out[idx] = {
        ...out[idx],
        sets: [...out[idx].sets, ...inc.sets],
      };
    } else {
      out.push({ name, sets: [...inc.sets] });
    }
  }

  return out;
}
