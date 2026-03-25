import type { Exercise } from "@/types/workout";

export function parseExercises(raw: unknown): Exercise[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Exercise[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) return null;
    const name = (item as { name?: unknown }).name;
    const sets = (item as { sets?: unknown }).sets;
    if (typeof name !== "string" || !name.trim()) return null;
    if (!Array.isArray(sets)) return null;
    const normSets: { weight: number; reps: number }[] = [];
    for (const s of sets) {
      if (typeof s !== "object" || s === null) return null;
      const w = Number((s as { weight?: unknown }).weight);
      const r = Number((s as { reps?: unknown }).reps);
      if (!Number.isFinite(w) || w < 0 || !Number.isInteger(r) || r < 0)
        return null;
      normSets.push({ weight: w, reps: r });
    }
    out.push({ name: name.trim(), sets: normSets });
  }
  return out;
}
