function Tip({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 ring-1 ring-white/5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-400/90">
        {title}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{children}</p>
    </div>
  );
}

export function LogSessionAside() {
  return (
    <aside className="flex flex-col gap-4">
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4 ring-1 ring-emerald-500/10">
        <p className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-wide text-emerald-100/95">
          Quick tips
        </p>
        <p className="mt-2 text-xs text-emerald-200/60">
          Built for logging between sets.
        </p>
      </div>
      <Tip title="One card per day + focus">
        Saving with the same date and focus (e.g. Chest) adds to that session
        instead of creating a new card.
      </Tip>
      <Tip title="Exercises & sets">
        Add one movement at a time or stack several in one save. Use{" "}
        <span className="text-zinc-300">+ Set</span> for drop sets or warm-up
        ramps.
      </Tip>
      <Tip title="Weight & reps">
        Bodyweight? Use <span className="tabular-nums text-zinc-300">0</span>{" "}
        kg. Half plates are fine — decimals allowed.
      </Tip>
    </aside>
  );
}
