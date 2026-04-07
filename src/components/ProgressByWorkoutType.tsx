"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { chartColorForWorkoutType } from "@/lib/workout-theme";
import {
  buildProgressSeries,
  exerciseNamesInWorkouts,
} from "@/lib/progress-series";
import type { WorkoutRow } from "@/types/workout";

/** Latest session first: order workout types by most recent workout date (then created_at). */
function workoutTypesWithData(workouts: WorkoutRow[]): string[] {
  const latest = new Map<string, { date: string; created: string }>();
  for (const w of workouts) {
    const prev = latest.get(w.workout_type);
    if (
      !prev ||
      w.date > prev.date ||
      (w.date === prev.date && w.created_at > prev.created)
    ) {
      latest.set(w.workout_type, { date: w.date, created: w.created_at });
    }
  }
  return [...latest.keys()].sort((a, b) => {
    const la = latest.get(a)!;
    const lb = latest.get(b)!;
    return lb.date.localeCompare(la.date) || lb.created.localeCompare(la.created);
  });
}

function WorkoutTypeSection({
  workoutType,
  allWorkouts,
}: {
  workoutType: string;
  allWorkouts: WorkoutRow[];
}) {
  const subset = useMemo(
    () => allWorkouts.filter((w) => w.workout_type === workoutType),
    [allWorkouts, workoutType]
  );
  const names = useMemo(() => exerciseNamesInWorkouts(subset), [subset]);
  const [pickedExercise, setPickedExercise] = useState<string | null>(null);
  const [mode, setMode] = useState<"max" | "volume">("max");

  const exercise =
    pickedExercise != null && names.includes(pickedExercise)
      ? pickedExercise
      : (names[0] ?? "");

  const data = useMemo(() => {
    if (!exercise) return [];
    return buildProgressSeries(subset, exercise, mode);
  }, [subset, exercise, mode]);

  const stroke = chartColorForWorkoutType(workoutType);
  const yLabel = mode === "max" ? "Max weight (kg)" : "Volume (kg × reps)";

  return (
    <section
      className={`overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-900/40 shadow-xl ring-1 ring-white/5`}
    >
      <div
        className="border-b border-zinc-800/80 bg-gradient-to-r from-zinc-900/80 to-zinc-950/80 px-5 py-4 sm:px-6"
        style={{
          borderLeftWidth: "4px",
          borderLeftStyle: "solid",
          borderLeftColor: stroke,
        }}
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Workout focus
            </p>
            <h3 className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-wide text-zinc-50">
              {workoutType}
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              {subset.length} session{subset.length !== 1 ? "s" : ""} logged ·
              chart uses only {workoutType} days
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="flex min-w-[200px] flex-1 flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-400">Exercise</span>
            <select
              value={exercise}
              onChange={(e) => setPickedExercise(e.target.value)}
              className="rounded-xl border border-zinc-700/90 bg-zinc-950/90 px-4 py-2.5 text-sm text-zinc-100 outline-none focus:border-zinc-600 focus:ring-2 focus:ring-white/10"
              style={{ boxShadow: `inset 0 0 0 1px ${stroke}22` }}
            >
              {names.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="flex rounded-xl border border-zinc-700/80 bg-zinc-950/70 p-1">
            <button
              type="button"
              onClick={() => setMode("max")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === "max"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
              style={
                mode === "max"
                  ? { backgroundColor: stroke, color: "#fff" }
                  : undefined
              }
            >
              Max weight
            </button>
            <button
              type="button"
              onClick={() => setMode("volume")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === "volume"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
              style={
                mode === "volume"
                  ? { backgroundColor: stroke, color: "#fff" }
                  : undefined
              }
            >
              Volume
            </button>
          </div>
        </div>
      </div>

      <div className="relative h-[280px] w-full p-4 sm:h-[300px] sm:p-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${stroke}, transparent 55%)`,
          }}
        />
        {data.length === 0 ? (
          <p className="relative flex h-full items-center justify-center text-sm text-zinc-500">
            No data for this exercise in {workoutType} sessions yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#a1a1aa", fontSize: 10 }}
                axisLine={{ stroke: "#3f3f46" }}
                tickLine={{ stroke: "#3f3f46" }}
              />
              <YAxis
                tick={{ fill: "#a1a1aa", fontSize: 10 }}
                axisLine={{ stroke: "#3f3f46" }}
                tickLine={{ stroke: "#3f3f46" }}
                label={{
                  value: yLabel,
                  angle: -90,
                  position: "insideLeft",
                  fill: "#71717a",
                  fontSize: 10,
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  border: `1px solid ${stroke}55`,
                  borderRadius: "12px",
                }}
                labelStyle={{ color: "#e4e4e7" }}
                itemStyle={{ color: stroke }}
                formatter={(value) => [
                  value ?? "—",
                  mode === "max" ? "kg" : "volume",
                ]}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={stroke}
                strokeWidth={2.5}
                dot={{ fill: stroke, strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

export function ProgressByWorkoutType({ workouts }: { workouts: WorkoutRow[] }) {
  const types = useMemo(() => workoutTypesWithData(workouts), [workouts]);

  if (types.length === 0) {
    return (
      <div className="rounded-3xl border border-zinc-800/80 bg-gradient-to-b from-zinc-900/50 to-zinc-950/80 p-12 text-center ring-1 ring-white/5">
        <p className="text-zinc-400">
          Log workouts with exercises to unlock progress charts by focus.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {types.map((t) => (
        <WorkoutTypeSection key={t} workoutType={t} allWorkouts={workouts} />
      ))}
    </div>
  );
}
