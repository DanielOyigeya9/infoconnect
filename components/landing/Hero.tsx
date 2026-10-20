import Link from "next/link";
import { User } from "@supabase/supabase-js";
import {
  ArrowRight,
  BadgeCheck,
  Flame,
  Sparkles,
  Wallet,
} from "lucide-react";

interface HeroProps {
  user: User | null;
  role: string | null;
}

export default function Hero({ user, role }: HeroProps) {
  let dashboardLink = "/participant";

  if (role === "admin") {
    dashboardLink = "/admin";
  }

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-100 pt-28 pb-20">
      {/* Decorative gradient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-6 lg:grid-cols-2 lg:px-8">
        {/* ---------------------------------- */}
        {/* Left: message                    */}
        {/* ---------------------------------- */}
        <div className="text-center lg:text-left">
          <div
            className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-1.5 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur"
          >
            <Sparkles size={15} className="text-amber-500" />
            New: Daily Spin &amp; streak multipliers
          </div>

          <h1
            className="animate-fade-up mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "80ms" }}
          >
            Get Paid For{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 bg-clip-text text-transparent">
              Your Opinions
            </span>
          </h1>

          <p
            className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-8 text-slate-600 sm:text-xl lg:mx-0"
            style={{ animationDelay: "160ms" }}
          >
            Complete surveys, spin the daily wheel, and stack
            real rewards in your wallet — paid out every
            month. Free to join, forever.
          </p>

          <div
            className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"
            style={{ animationDelay: "240ms" }}
          >
            {!user ? (
              <>
                <Link
                  href="/auth/signup?role=participant"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/30 active:translate-y-0 sm:w-auto"
                >
                  Start Earning
                  <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="#how-it-works"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-blue-200 bg-white/70 px-8 py-4 text-lg font-semibold text-blue-700 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white sm:w-auto"
                >
                  See How It Works
                </Link>
              </>
            ) : (
              <Link
                href={dashboardLink}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 sm:w-auto"
              >
                Go To Dashboard
                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            )}
          </div>

          {/* Trust chips */}
          <div
            className="animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-medium text-slate-600 lg:justify-start"
            style={{ animationDelay: "320ms" }}
          >
            <span className="inline-flex items-center gap-2">
              <BadgeCheck size={17} className="text-green-600" />
              Free to join
            </span>
            <span className="inline-flex items-center gap-2">
              <Wallet size={17} className="text-blue-600" />
              Withdraw from $5 — first cash-out
              just $3
            </span>
            <span className="inline-flex items-center gap-2">
              <Flame size={17} className="text-orange-500" />
              Earn daily, streak bonuses
            </span>
          </div>
        </div>

        {/* ---------------------------------- */}
        {/* Right: floating product mock       */}
        {/* ---------------------------------- */}
        <div className="animate-fade-up relative mx-auto hidden h-[420px] w-full max-w-md lg:block" style={{ animationDelay: "260ms" }}>
          {/* Main wallet card */}
          <div className="animate-float-slow absolute left-0 top-16 w-72 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
              <Wallet size={16} className="text-blue-600" />
              OPINIX Wallet
            </div>

            <p className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
              $42.80
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-green-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">
                  Survey completed
                </span>
                <span className="text-sm font-bold text-green-600">
                  +$0.63
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">
                  Daily spin reward
                </span>
                <span className="text-sm font-bold text-blue-600">
                  +$0.20
                </span>
              </div>
            </div>
          </div>

          {/* Streak chip */}
          <div
            className="animate-float-slow absolute right-0 top-0 flex items-center gap-3 rounded-2xl border border-orange-200 bg-white px-5 py-4 shadow-xl shadow-orange-900/10"
            style={{ animationDelay: "1.2s" }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <Flame size={20} />
            </div>

            <div>
              <p className="text-sm font-extrabold text-slate-900">
                7-day streak 🔥
              </p>
              <p className="text-xs font-semibold text-orange-600">
                1.6x reward multiplier
              </p>
            </div>
          </div>

          {/* Credited toast */}
          <div
            className="animate-float-slow absolute right-6 bottom-8 flex items-center gap-3 rounded-2xl border border-green-200 bg-white px-5 py-4 shadow-xl shadow-green-900/10"
            style={{ animationDelay: "2.4s" }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-600">
              <BadgeCheck size={18} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                Reward credited!
              </p>
              <p className="text-xs text-slate-500">
                Your wallet just got topped up 🎉
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
