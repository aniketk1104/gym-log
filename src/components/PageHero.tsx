import Image from "next/image";

type Props = {
  title: string;
  subtitle: string;
  eyebrow?: string;
  imageSrc: string;
  imageAlt: string;
  priority?: boolean;
};

export function PageHero({
  title,
  subtitle,
  eyebrow = "Train smarter",
  imageSrc,
  imageAlt,
  priority = false,
}: Props) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/40 ring-1 ring-white/5">
      <div className="absolute inset-0 h-[200px] sm:h-[220px]">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority={priority}
          className="object-cover object-center"
          sizes="(max-width: 768px) 100vw, 896px"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/95 to-zinc-950/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-zinc-950/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_100%_80%_at_70%_0%,rgba(16,185,129,0.12),transparent_55%)]" />
      </div>
      <div className="relative flex min-h-[200px] flex-col justify-end p-6 sm:min-h-[220px] sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-emerald-400/95">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-normal uppercase leading-[0.95] tracking-wide text-white drop-shadow-sm sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
