"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { deleteWorkout } from "@/app/actions/workouts";

export function DeleteWorkoutButton({ workoutId }: { workoutId: string }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onDelete() {
    if (!confirm("Delete this workout?")) return;
    setErr(null);
    startTransition(() => {
      void (async () => {
        const r = await deleteWorkout(workoutId);
        if (r?.error) setErr(r.error);
        else router.refresh();
      })();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onDelete}
        disabled={pending}
        className="rounded-lg px-2 py-1 text-xs text-red-400/90 transition-colors hover:bg-red-950/50 hover:text-red-300 disabled:opacity-50"
      >
        {pending ? "…" : "Delete"}
      </button>
      {err ? <span className="text-xs text-red-400">{err}</span> : null}
    </div>
  );
}
