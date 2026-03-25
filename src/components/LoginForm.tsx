"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className ?? ""}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

const btnBase =
  "flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl py-3.5 text-sm font-semibold transition-[transform,colors,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  async function google() {
    setMsg(null);
    setPending("google");
    const supabase = createClient();
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin}/auth/callback` },
    });
    if (error) setMsg(error.message);
    setPending(null);
  }

  async function guest() {
    setMsg(null);
    setPending("guest");
    const supabase = createClient();
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      setMsg(
        error.message.includes("Anonymous sign-ins are disabled")
          ? "Guest sign-in isn’t available. Please use Google to sign in."
          : error.message
      );
      setPending(null);
      return;
    }
    router.push("/");
    router.refresh();
    setPending(null);
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/80 shadow-2xl shadow-black/40 ring-1 ring-white/5">
      <div
        className="pointer-events-none absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-emerald-400/90 via-emerald-500/50 to-teal-600/60"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(16,185,129,0.1),transparent_55%)]"
        aria-hidden
      />

      <div className="relative flex flex-col gap-6 p-6 sm:gap-7 sm:p-8 sm:pl-9">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Choose a sign-in method
          </p>
          <p className="mt-1.5 text-sm text-zinc-400">
            Google syncs across devices. Guest uses an anonymous session in this
            browser.
          </p>
        </div>

        {authError ? (
          <p
            role="alert"
            className="rounded-xl border border-red-500/35 bg-red-950/45 px-4 py-3 text-sm text-red-100"
          >
            Could not complete sign-in. Try again.
          </p>
        ) : null}

        {msg ? (
          <p
            role="alert"
            className="rounded-xl border border-amber-500/35 bg-amber-950/45 px-4 py-3 text-sm text-amber-50"
          >
            {msg}
          </p>
        ) : null}

        <div className="flex flex-col gap-4">
          <button
            type="button"
            disabled={!!pending}
            onClick={() => void google()}
            className={`${btnBase} border border-white/12 bg-zinc-100 text-zinc-900 shadow-lg shadow-black/30 hover:bg-white hover:shadow-xl`}
          >
            {pending === "google" ? (
              <>
                <Spinner className="h-5 w-5 text-zinc-600" />
                Opening Google…
              </>
            ) : (
              <>
                <GoogleMark className="h-[22px] w-[22px] shrink-0" />
                Continue with Google
              </>
            )}
          </button>

          <div className="relative flex items-center gap-3 py-0.5">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700/80 to-transparent" />
            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-600">
              or
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700/80 to-transparent" />
          </div>

          <button
            type="button"
            disabled={!!pending}
            onClick={() => void guest()}
            className={`${btnBase} border border-emerald-500/45 bg-emerald-500/[0.12] text-emerald-100 shadow-inner shadow-emerald-950/20 hover:border-emerald-400/50 hover:bg-emerald-500/20`}
          >
            {pending === "guest" ? (
              <>
                <Spinner className="h-5 w-5 text-emerald-300" />
                Signing in…
              </>
            ) : (
              "Continue as guest"
            )}
          </button>
          <p className="text-center text-xs leading-relaxed text-zinc-600">
            Guest sessions stay anonymous unless you later sign in with Google.
          </p>
        </div>
      </div>
    </div>
  );
}
