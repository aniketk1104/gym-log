/** Visual accent per workout focus (cards, badges). */
export function workoutTypeAccent(type: string): {
  bar: string;
  glow: string;
  label: string;
} {
  const map: Record<string, { bar: string; glow: string; label: string }> = {
    Chest: {
      bar: "from-rose-500 to-orange-500",
      glow: "shadow-rose-500/10",
      label: "text-rose-300",
    },
    Back: {
      bar: "from-sky-500 to-cyan-400",
      glow: "shadow-sky-500/10",
      label: "text-sky-300",
    },
    Legs: {
      bar: "from-violet-500 to-fuchsia-500",
      glow: "shadow-violet-500/10",
      label: "text-violet-300",
    },
    Shoulders: {
      bar: "from-amber-500 to-yellow-400",
      glow: "shadow-amber-500/10",
      label: "text-amber-200",
    },
    Biceps: {
      bar: "from-emerald-500 to-teal-400",
      glow: "shadow-emerald-500/10",
      label: "text-emerald-300",
    },
    Triceps: {
      bar: "from-lime-500 to-emerald-500",
      glow: "shadow-lime-500/10",
      label: "text-lime-200",
    },
    Core: {
      bar: "from-orange-500 to-red-500",
      glow: "shadow-orange-500/10",
      label: "text-orange-300",
    },
    Cardio: {
      bar: "from-blue-500 to-indigo-500",
      glow: "shadow-blue-500/10",
      label: "text-blue-300",
    },
  };
  return (
    map[type] ?? {
      bar: "from-emerald-500 to-teal-600",
      glow: "shadow-emerald-500/10",
      label: "text-emerald-300",
    }
  );
}

/** Line / tooltip accent for Recharts per workout focus. */
export function chartColorForWorkoutType(type: string): string {
  const colors: Record<string, string> = {
    Chest: "#fb7185",
    Back: "#38bdf8",
    Legs: "#c084fc",
    Shoulders: "#fbbf24",
    Biceps: "#34d399",
    Triceps: "#a3e635",
    Core: "#fb923c",
    Cardio: "#818cf8",
  };
  return colors[type] ?? "#34d399";
}
