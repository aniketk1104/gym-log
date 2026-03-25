import { CreatorCredit } from "@/components/CreatorCredit";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Nav } from "@/components/Nav";

export const dynamic = "force-dynamic";

/** Space for fixed bottom tab bar + home indicator (mobile). */
const MOBILE_NAV_PAD =
  "pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:pb-0";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`flex min-h-full flex-col ${MOBILE_NAV_PAD}`}>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-10">
        {children}
      </main>
      <footer className="border-t border-zinc-800/60 bg-zinc-950/40 py-4 text-center backdrop-blur-sm md:py-5">
        <CreatorCredit className="opacity-90" />
      </footer>
      <MobileTabBar />
    </div>
  );
}
