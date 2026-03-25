import { WORKOUT_TYPES, type WorkoutType } from "@/types/workout";

/** Map removed / legacy labels so edit forms still work for old rows. */
export function coerceWorkoutTypeForForm(raw: string): WorkoutType {
  const list = WORKOUT_TYPES as readonly string[];
  if (list.includes(raw)) return raw as WorkoutType;
  if (raw === "Arms") return "Biceps";
  if (raw === "Other") return "Chest";
  return WORKOUT_TYPES[0];
}
