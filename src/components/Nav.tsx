import Link from "next/link";

import { SignOutButton } from "@/components/SignOutButton";

const links = [
  { href: "/", label: "Home" },
  { href: "/workouts/new", label: "Log" },
  { href: "/progress", label: "Progress" },
];

export function LogoMark() {
  return (
    <span
      className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/25 to-teal-600/20 ring-1 ring-emerald-500/30"
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-emerald-400"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path d="M6 10v4M18 10v4M9 8h6v8H9V8zM4 9h2v6H4V9zm14 0h2v6h-2V9z" />
      </svg>
    </span>
  );
}

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="group flex min-h-[44px] items-center gap-2.5 transition-opacity active:opacity-90 sm:gap-3"
        >
          <LogoMark />
          <div className="flex flex-col leading-tight">
            <span className="font-[family-name:var(--font-display)] text-lg uppercase tracking-[0.08em] text-zinc-100 sm:text-xl">
              Gym Log
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500 sm:block">
              Progress &amp; power
            </span>
          </div>
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <nav className="hidden items-center gap-0.5 rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-1 md:flex">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-all hover:bg-zinc-800/90 hover:text-emerald-300"
              >
                {label}
              </Link>
            ))}
          </nav>
          <SignOutButton className="min-h-[44px] min-w-[4.5rem] px-1 text-right text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-200 disabled:opacity-50 sm:min-w-0" />
        </div>
      </div>
    </header>
  );
}
