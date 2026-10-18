"use client";

import Link from "next/link";
import { Flame, ArrowUpRight, Check } from "lucide-react";
import { useEngagement } from "@/hooks/useEngagement";

// -----------------------------------------
// Compact "come back daily" hook shown on the
// dashboard. Surfaces the streak and a direct
// link into the Spin & Streaks page.
// -----------------------------------------

export default function DailySpinTeaser() {
  const { status, loading } = useEngagement();

  if (loading || !status) {
    return (
      <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-100" />
    );
  }

  const canSpin = status.canSpinToday;

  return (
    <Link
      href="/participant/rewards"
      className="group flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white">
          <Flame size={24} className={canSpin ? "animate-pulse" : "opacity-60"} />
        </div>

        <div className="min-w-0">
          <p className="truncate font-bold text-slate-900">
            {canSpin
              ? "Your daily spin is ready!"
              : "Daily spin claimed"}
          </p>

          <p className="mt-0.5 truncate text-sm text-slate-500">
            {status.currentStreak > 0 ? (
              <>
                🔥 {status.currentStreak}-day streak ·
                rewards boosted to x
                {status.currentMultiplier.toFixed(1)}
              </>
            ) : (
              "Spin now to start your streak."
            )}
          </p>
        </div>
      </div>

      <span
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
          canSpin
            ? "bg-orange-600 text-white group-hover:bg-orange-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {canSpin ? (
          <>
            Spin
            <ArrowUpRight
              size={16}
              className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </>
        ) : (
          <>
            <Check size={16} />
            Done
          </>
        )}
      </span>
    </Link>
  );
}
