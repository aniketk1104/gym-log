import { notFound } from "next/navigation";

import { LogFormShell } from "@/components/LogFormShell";
import { PageHero } from "@/components/PageHero";
import { WorkoutForm } from "@/components/WorkoutForm";
import { HERO_IMAGES } from "@/lib/hero-images";
import { coerceWorkoutTypeForForm } from "@/lib/workout-type";
import { getExerciseNamesByWorkoutType, getWorkoutById } from "@/lib/workouts-data";

type Props = { params: Promise<{ id: string }> };

export default async function EditWorkoutPage({ params }: Props) {
  const { id } = await params;
  const [workout, exerciseNamesByWorkoutType] = await Promise.all([
    getWorkoutById(id),
    getExerciseNamesByWorkoutType(),
  ]);
  if (!workout) notFound();

  return (
    <div className="space-y-10">
      <PageHero
        title="Edit session"
        subtitle="Update exercises and sets, then save. Remove the whole workout from the dashboard if needed."
        eyebrow="Adjust"
        imageSrc={HERO_IMAGES.log}
        imageAlt="Training equipment in gym"
      />
      <LogFormShell>
        <WorkoutForm
          key={workout.id}
          workoutId={workout.id}
          defaultDate={workout.date}
          defaultType={coerceWorkoutTypeForForm(workout.workout_type)}
          defaultExercises={workout.exercises}
          exerciseNamesByWorkoutType={exerciseNamesByWorkoutType}
        />
      </LogFormShell>
    </div>
  );
}
