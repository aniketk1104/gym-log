export function LogFormShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[min(72dvh,640px)] flex-col overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-900/45 shadow-2xl ring-1 ring-white/5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_50%_at_50%_-20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="relative flex min-h-0 flex-1 flex-col p-5 sm:p-8 lg:p-10">
        {children}
      </div>
    </div>
  );
}
