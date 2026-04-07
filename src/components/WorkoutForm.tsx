"use client";

import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";

import { createWorkout, updateWorkout } from "@/app/actions/workouts";
import { workoutTypeAccent } from "@/lib/workout-theme";
import type { Exercise } from "@/types/workout";
import { WORKOUT_TYPES } from "@/types/workout";

type Props = {
  workoutId?: string;
  defaultDate: string;
  defaultType: string;
  defaultExercises: Exercise[];
  /** Past movement names per workout focus — only matching focus is suggested. */
  exerciseNamesByWorkoutType?: Record<string, string[]>;
};

function emptyExercise(): Exercise {
  return { name: "", sets: [{ weight: 0, reps: 12 }] };
}

export function WorkoutForm({
  workoutId,
  defaultDate,
  defaultType,
  defaultExercises,
  exerciseNamesByWorkoutType = {},
}: Props) {
  const router = useRouter();
  const formUid = useId().replace(/:/g, "");
  const [focusType, setFocusType] = useState(defaultType);
  const nameSuggestions = useMemo(
    () => exerciseNamesByWorkoutType[focusType] ?? [],
    [exerciseNamesByWorkoutType, focusType]
  );
  const [exercises, setExercises] = useState<Exercise[]>(() =>
    defaultExercises.length ? defaultExercises : [emptyExercise()]
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const accent = workoutTypeAccent(focusType);

  function addExercise() {
    setExercises((e) => [...e, emptyExercise()]);
  }

  function removeExercise(i: number) {
    setExercises((e) => e.filter((_, idx) => idx !== i));
  }

  function setExerciseName(i: number, name: string) {
    setExercises((e) =>
      e.map((ex, idx) => (idx === i ? { ...ex, name } : ex))
    );
  }

  function addSet(exIdx: number) {
    setExercises((e) =>
      e.map((ex, idx) => {
        if (idx !== exIdx) return ex;
        const last = ex.sets[ex.sets.length - 1];
        const nextWeight = last.weight + 5;
        const nextReps = Math.max(0, last.reps - 2);
        return {
          ...ex,
          sets: [...ex.sets, { weight: nextWeight, reps: nextReps }],
        };
      })
    );
  }

  function removeSet(exIdx: number, setIdx: number) {
    setExercises((e) =>
      e.map((ex, idx) =>
        idx === exIdx
          ? { ...ex, sets: ex.sets.filter((_, si) => si !== setIdx) }
          : ex
      )
    );
  }

  function updateSet(
    exIdx: number,
    setIdx: number,
    field: "weight" | "reps",
    value: number
  ) {
    setExercises((e) =>
      e.map((ex, idx) => {
        if (idx !== exIdx) return ex;
        const sets = ex.sets.map((s, si) =>
          si === setIdx ? { ...s, [field]: value } : s
        );
        return { ...ex, sets };
      })
    );
  }

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    formData.set("exercises_json", JSON.stringify(exercises));
    const result = workoutId
      ? await updateWorkout(workoutId, formData)
      : await createWorkout(formData);
    if (result && "error" in result && result.error) {
      setError(result.error);
    }
    setPending(false);
  }

  return (
    <form
      action={onSubmit}
      className="flex min-h-0 flex-1 flex-col gap-10"
    >
      <datalist id={`movement-names-${formUid}`}>
        {nameSuggestions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div
        className={`h-1 w-full shrink-0 rounded-full bg-gradient-to-r ${accent.bar} opacity-90`}
        aria-hidden
      />

      <div className="shrink-0 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-950/80 text-sm font-bold text-zinc-400 ring-1 ring-white/5">
            1
          </span>
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl uppercase tracking-wide text-zinc-100">
              Session
            </h2>
            <p className="text-xs text-zinc-500">
              When you trained and which split this entry belongs to.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="group flex flex-col gap-2 rounded-2xl border border-zinc-800/90 bg-zinc-950/50 p-4 ring-1 ring-white/5 transition-colors focus-within:border-zinc-600/80 focus-within:ring-emerald-500/15">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Date
            </span>
            <input
              name="date"
              type="date"
              required
              defaultValue={defaultDate}
              className="date-picker-light w-full bg-transparent text-base text-zinc-100 outline-none"
            />
          </label>
          <label className="group flex flex-col gap-2 rounded-2xl border border-zinc-800/90 bg-zinc-950/50 p-4 ring-1 ring-white/5 transition-colors focus-within:border-zinc-600/80 focus-within:ring-emerald-500/15">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Focus
            </span>
            <select
              name="workout_type"
              required
              value={focusType}
              onChange={(e) => setFocusType(e.target.value)}
              className="w-full cursor-pointer bg-transparent text-base font-medium text-zinc-100 outline-none"
            >
              {WORKOUT_TYPES.map((t) => (
                <option key={t} value={t} className="bg-zinc-900">
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-950/80 text-sm font-bold text-zinc-400 ring-1 ring-white/5">
              2
            </span>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl uppercase tracking-wide text-zinc-100">
                Exercises
              </h2>
              <p className="text-xs text-zinc-500">
                {exercises.length} block{exercises.length !== 1 ? "s" : ""} in
                this save
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addExercise}
            className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            + Add exercise
          </button>
        </div>

        <div className="space-y-5">
          {exercises.map((ex, exIdx) => (
            <div
              key={exIdx}
              className={`relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-950/35 shadow-lg ${accent.glow} ring-1 ring-white/5`}
            >
              <div
                className={`absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b ${accent.bar}`}
                aria-hidden
              />
              <div className="relative pl-4 pr-4 pb-5 pt-4 sm:pl-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${accent.label} bg-zinc-900/80 ring-1 ring-white/10`}
                    >
                      Exercise {exIdx + 1}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExercise(exIdx)}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-red-400/90 hover:bg-red-950/35"
                    disabled={exercises.length <= 1}
                  >
                    Remove block
                  </button>
                </div>
                <label className="mt-4 block">
                  <span className="text-xs font-medium text-zinc-500">
                    Movement name
                  </span>
                  <input
                    type="text"
                    value={ex.name}
                    onChange={(e) => setExerciseName(exIdx, e.target.value)}
                    list={`movement-names-${formUid}`}
                    autoComplete="off"
                    placeholder="e.g. Incline dumbbell press"
                    className="mt-1.5 w-full rounded-xl border border-zinc-700/80 bg-zinc-900/80 px-4 py-3 text-zinc-100 placeholder:text-zinc-600 outline-none transition-shadow focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/15"
                  />
                </label>

                <div className="mt-5 rounded-xl border border-zinc-800/80 bg-black/20 p-3">
                  <div className="mb-2 grid grid-cols-[1fr_1fr_auto] gap-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    <span>Weight (kg)</span>
                    <span>Reps</span>
                    <span className="w-8" />
                  </div>
                  {ex.sets.map((s, setIdx) => (
                    <div
                      key={setIdx}
                      className="grid grid-cols-[1fr_1fr_auto] gap-2 py-1"
                    >
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={s.weight}
                        onChange={(e) =>
                          updateSet(
                            exIdx,
                            setIdx,
                            "weight",
                            Number(e.target.value) || 0
                          )
                        }
                        className="rounded-lg border border-zinc-700/70 bg-zinc-950/90 px-3 py-2.5 tabular-nums text-sm text-zinc-100 outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20"
                      />
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={s.reps}
                        onChange={(e) =>
                          updateSet(
                            exIdx,
                            setIdx,
                            "reps",
                            Math.max(0, Math.floor(Number(e.target.value) || 0))
                          )
                        }
                        className="rounded-lg border border-zinc-700/70 bg-zinc-950/90 px-3 py-2.5 tabular-nums text-sm text-zinc-100 outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => removeSet(exIdx, setIdx)}
                        className="flex h-[42px] w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
                        disabled={ex.sets.length <= 1}
                        aria-label="Remove set"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addSet(exIdx)}
                    className="mt-2 w-full rounded-lg border border-dashed border-zinc-700/80 py-2 text-xs font-semibold text-emerald-400/90 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/5"
                  >
                    + Add set
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error ? (
        <p className="shrink-0 rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="mt-auto shrink-0 border-t border-zinc-800/80 pt-6 max-md:pb-1">
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="min-h-[48px] flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/35 transition-opacity hover:opacity-95 disabled:opacity-50 sm:flex-none sm:px-10"
          >
            {pending ? "Saving…" : workoutId ? "Update workout" : "Save workout"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="min-h-[48px] rounded-xl border border-zinc-600/80 bg-zinc-800/30 px-6 py-3.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
