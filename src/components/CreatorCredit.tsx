/** Subtle attribution — edit here if your name or wording changes. */
export function CreatorCredit({ className = "" }: { className?: string }) {
  return (
    <p
      className={`text-[11px] leading-snug tracking-wide text-zinc-600${className ? ` ${className}` : ""}`}
    >
      Built by Aniket Kumar
    </p>
  );
}
