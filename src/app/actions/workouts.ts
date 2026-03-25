"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { mergeExerciseLists } from "@/lib/merge-exercises";
import { parseExercises } from "@/lib/workout-validation";
import { createClient } from "@/lib/supabase/server";
import type { Exercise } from "@/types/workout";
import { WORKOUT_TYPES } from "@/types/workout";

function isValidType(t: string): boolean {
  return (WORKOUT_TYPES as readonly string[]).includes(t);
}

export async function createWorkout(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const date = String(formData.get("date") ?? "").slice(0, 10);
  const workout_type = String(formData.get("workout_type") ?? "");
  const exercisesRaw = formData.get("exercises_json");
  let exercises: Exercise[] = [];
  if (typeof exercisesRaw === "string") {
    try {
      const parsed = JSON.parse(exercisesRaw) as unknown;
      const p = parseExercises(parsed);
      if (p) exercises = p;
    } catch {
      /* invalid json */
    }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidType(workout_type)) {
    return { error: "Invalid date or workout type." };
  }
  if (exercises.length === 0) {
    return { error: "Add at least one exercise with sets." };
  }

  const { data: existingRows, error: findErr } = await supabase
    .from("workouts")
    .select("id, exercises, created_at")
    .eq("user_id", user.id)
    .eq("date", date)
    .eq("workout_type", workout_type)
    .order("created_at", { ascending: true });

  if (findErr) return { error: findErr.message };

  if (!existingRows?.length) {
    const { error } = await supabase.from("workouts").insert({
      user_id: user.id,
      date,
      workout_type,
      exercises,
    });
    if (error) return { error: error.message };
  } else {
    const keeper = existingRows[0];
    let merged = parseExercises(keeper.exercises) ?? [];
    for (let i = 1; i < existingRows.length; i++) {
      merged = mergeExerciseLists(
        merged,
        parseExercises(existingRows[i].exercises) ?? []
      );
    }
    merged = mergeExerciseLists(merged, exercises);

    const { error: updErr } = await supabase
      .from("workouts")
      .update({ exercises: merged })
      .eq("id", keeper.id)
      .eq("user_id", user.id);

    if (updErr) return { error: updErr.message };

    const extraIds = existingRows.slice(1).map((r) => r.id);
    if (extraIds.length > 0) {
      const { error: delErr } = await supabase
        .from("workouts")
        .delete()
        .in("id", extraIds)
        .eq("user_id", user.id);
      if (delErr) return { error: delErr.message };
    }
  }

  revalidatePath("/");
  revalidatePath("/progress");
  redirect("/");
}

export async function updateWorkout(workoutId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const date = String(formData.get("date") ?? "").slice(0, 10);
  const workout_type = String(formData.get("workout_type") ?? "");
  const exercisesRaw = formData.get("exercises_json");
  let exercises: Exercise[] = [];
  if (typeof exercisesRaw === "string") {
    try {
      const parsed = JSON.parse(exercisesRaw) as unknown;
      const p = parseExercises(parsed);
      if (p) exercises = p;
    } catch {
      /* invalid */
    }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidType(workout_type)) {
    return { error: "Invalid date or workout type." };
  }
  if (exercises.length === 0) {
    return { error: "Add at least one exercise with sets." };
  }

  const { data: row, error: fetchErr } = await supabase
    .from("workouts")
    .select("user_id")
    .eq("id", workoutId)
    .single();

  if (fetchErr || !row || row.user_id !== user.id) {
    return { error: "Workout not found." };
  }

  const { error } = await supabase
    .from("workouts")
    .update({
      date,
      workout_type,
      exercises,
    })
    .eq("id", workoutId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/progress");
  revalidatePath(`/workouts/${workoutId}/edit`);
  redirect("/");
}

export async function deleteWorkout(workoutId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("workouts")
    .delete()
    .eq("id", workoutId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/progress");
  return { ok: true };
}
