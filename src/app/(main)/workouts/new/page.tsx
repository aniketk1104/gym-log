import { format } from "date-fns";

import { LogFormShell } from "@/components/LogFormShell";
import { LogSessionAside } from "@/components/LogSessionAside";
import { PageHero } from "@/components/PageHero";
import { WorkoutForm } from "@/components/WorkoutForm";
import { HERO_IMAGES } from "@/lib/hero-images";
import { WORKOUT_TYPES } from "@/types/workout";

export default function NewWorkoutPage() {
  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="space-y-10">
      <PageHero
        title="Log session"
        subtitle="Same date + same focus merges into one card — log after each lift or batch everything in one go."
        eyebrow="Training log"
        imageSrc={HERO_IMAGES.log}
        imageAlt="Person lifting barbell in gym"
      />

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_minmax(0,280px)]">
        <LogFormShell>
          <WorkoutForm
            defaultDate={today}
            defaultType={WORKOUT_TYPES[0]}
            defaultExercises={[]}
          />
        </LogFormShell>
        <LogSessionAside />
      </div>
    </div>
  );
}
