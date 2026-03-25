import Link from "next/link";
import { Suspense } from "react";

import { CreatorCredit } from "@/components/CreatorCredit";
import { LoginForm } from "@/components/LoginForm";
import { LogoMark } from "@/components/Nav";
import { PageHero } from "@/components/PageHero";
import { HERO_IMAGES } from "@/lib/hero-images";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

function LoginChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4 sm:h-[3.75rem]">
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
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <div className="border-t border-zinc-800/40 py-3 text-center">
        <CreatorCredit />
      </div>
    </div>
  );
}

export default function LoginPage() {
  if (!isSupabaseConfigured()) {
    return (
      <LoginChrome>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16">
          <p className="max-w-md text-center text-sm leading-relaxed text-zinc-400">
            This deployment is missing required environment variables. Add{" "}
            <code className="text-zinc-300">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-zinc-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            in your hosting settings, then redeploy.
          </p>
        </div>
      </LoginChrome>
    );
  }

  return (
    <LoginChrome>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:py-10">
        <div className="flex flex-1 flex-col justify-center gap-8 sm:gap-10">
          <PageHero
            eyebrow="Account"
            title="Welcome back"
            subtitle="Sign in with Google, or continue as a guest. Your workouts are saved to your account."
            imageSrc={HERO_IMAGES.login}
            imageAlt="Athlete training in a gym"
            priority
          />
          <Suspense
            fallback={
              <div className="h-56 animate-pulse rounded-3xl border border-white/10 bg-zinc-900/40 ring-1 ring-white/5" />
            }
          >
            <LoginForm />
          </Suspense>
          <p className="pb-4 text-center text-xs leading-relaxed text-zinc-600 sm:pb-0">
            Your workouts are private to your account. Sign in with Google or
            continue as a guest.
          </p>
        </div>
      </div>
    </LoginChrome>
  );
}
