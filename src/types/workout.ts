export type ExerciseSet = {
  weight: number;
  reps: number;
};

export type Exercise = {
  name: string;
  sets: ExerciseSet[];
};

export type WorkoutRow = {
  id: string;
  user_id: string;
  date: string;
  workout_type: string;
  exercises: Exercise[];
  created_at: string;
};

export const WORKOUT_TYPES = [
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Core",
  "Cardio",
] as const;

export type WorkoutType = (typeof WORKOUT_TYPES)[number];
