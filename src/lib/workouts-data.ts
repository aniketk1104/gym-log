import { createClient } from "@/lib/supabase/server";
import { parseExercises } from "@/lib/workout-validation";
import type { WorkoutRow } from "@/types/workout";

function normalizeRow(row: {
  id: string;
  user_id: string;
  date: string;
  workout_type: string;
  exercises: unknown;
  created_at: string;
}): WorkoutRow {
  return {
    ...row,
    exercises: parseExercises(row.exercises) ?? [],
  };
}

export async function getWorkouts(options?: {
  from?: string;
  to?: string;
}): Promise<WorkoutRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  let q = supabase
    .from("workouts")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (options?.from) q = q.gte("date", options.from);
  if (options?.to) q = q.lte("date", options.to);

  const { data, error } = await q;
  if (error || !data) return [];
  return data.map((r) =>
    normalizeRow(r as Parameters<typeof normalizeRow>[0])
  );
}

export async function getWorkoutById(id: string): Promise<WorkoutRow | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) return null;
  return normalizeRow(data as Parameters<typeof normalizeRow>[0]);
}

/** All workouts for progress / PR context (chronological). */
export async function getAllWorkoutsChronological(): Promise<WorkoutRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("workouts")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data.map((r) =>
    normalizeRow(r as Parameters<typeof normalizeRow>[0])
  );
}

/**
 * Exercise names the user has logged, grouped by workout focus.
 * Autocomplete only suggests names from sessions with the same focus.
 */
export async function getExerciseNamesByWorkoutType(): Promise<
  Record<string, string[]>
> {
  const workouts = await getAllWorkoutsChronological();
  const byType = new Map<string, Set<string>>();
  for (const w of workouts) {
    let set = byType.get(w.workout_type);
    if (!set) {
      set = new Set();
      byType.set(w.workout_type, set);
    }
    for (const ex of w.exercises) {
      const n = ex.name.trim();
      if (n) set.add(n);
    }
  }
  const result: Record<string, string[]> = {};
  for (const [t, names] of byType) {
    result[t] = [...names].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }
  return result;
}
