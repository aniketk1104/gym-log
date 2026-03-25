import { PageHero } from "@/components/PageHero";
import { ProgressByWorkoutType } from "@/components/ProgressByWorkoutType";
import { HERO_IMAGES } from "@/lib/hero-images";
import { getAllWorkoutsChronological } from "@/lib/workouts-data";

export default async function ProgressPage() {
  const workouts = await getAllWorkoutsChronological();

  return (
    <div className="space-y-10">
      <PageHero
        title="Progress lab"
        subtitle="Separate charts per workout focus. In each block, pick an exercise and toggle max weight vs volume — data only includes sessions for that focus."
        eyebrow="Analytics"
        imageSrc={HERO_IMAGES.progress}
        imageAlt="Athlete training with barbell"
      />

      <div className="rounded-3xl border border-zinc-800/60 bg-gradient-to-b from-zinc-900/30 to-transparent p-5 ring-1 ring-white/5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          How to read this page
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">
          Each section is one training split (Chest, Back, …). The exercise list
          only shows movements you logged during those sessions, so names stay
          relevant to that day&apos;s programming.
        </p>
      </div>

      <ProgressByWorkoutType workouts={workouts} />
    </div>
  );
}
