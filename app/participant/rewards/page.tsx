"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast/headless";
import { Sparkles, X } from "lucide-react";

import DashboardLayout from "@/components/dashboard/dashboardlayout";
import SpinWheel from "@/components/rewards/SpinWheel";
import StreakPanel from "@/components/rewards/StreakPanel";
import { softCelebrate } from "@/lib/fx/confetti";
import {
  useEngagement,
  type SpinResult,
} from "@/hooks/useEngagement";

export default function RewardsPage() {
  const { status, loading, spin } = useEngagement();

  const [result, setResult] =
    useState<SpinResult | null>(null);

  const [showModal, setShowModal] = useState(false);

  // The wheel runs the spin; we stash the server result
  // and only reveal it once the wheel has stopped.
  const pendingResult = useRef<SpinResult | null>(null);

  async function handleSpin(): Promise<number> {
    try {
      const spinResult = await spin();
      pendingResult.current = spinResult;
      return spinResult.segmentIndex;
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to spin right now."
      );

      // Return a harmless index so the wheel can settle.
      return 0;
    }
  }

  function handleResult() {
    const spinResult = pendingResult.current;

    if (!spinResult) return;

    setResult(spinResult);
    setShowModal(true);
    pendingResult.current = null;

    softCelebrate();
  }

  return (
    <DashboardLayout>
      <div className="w-full max-w-6xl space-y-8">

        {/* Header */}
        <section className="animate-rise-in">
          <p className="text-sm font-medium text-blue-600">
            Daily Rewards
          </p>

          <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            <Sparkles size={24} className="text-amber-500" />
            Spin &amp; Streaks
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
            Claim your free spin every day. Come back on
            consecutive days to build a streak and boost
            every reward up to 2x. Missing a day resets your
            streak, so keep the chain alive!
          </p>
        </section>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

          {/* Wheel */}
          <section className="animate-rise-in flex flex-col items-center rounded-3xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-6 shadow-sm sm:p-10">
            {loading ? (
              <div className="flex h-80 items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />
              </div>
            ) : (
              <SpinWheel
                onSpin={handleSpin}
                onResult={handleResult}
                canSpin={status?.canSpinToday ?? false}
              />
            )}

            <p className="mt-6 text-center text-sm text-slate-500">
              {status?.canSpinToday
                ? "Tap SPIN to claim today's reward."
                : "You're all spun up for today. Check back tomorrow!"}
            </p>
          </section>

          {/* Streak */}
          <section className="animate-rise-in">
            <StreakPanel status={status} />
          </section>

        </div>

        <div className="rounded-2xl bg-slate-900 p-6 text-center text-white shadow-sm">
          <p className="text-sm text-slate-300">
            Want bigger rewards? Complete more surveys.
          </p>

          <Link
            href="/participant/surveys"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Browse Surveys →
          </Link>
        </div>

      </div>

      {/* Spin result popup */}
      {showModal && result && (
        <SpinResultModal
          result={result}
          onClose={() => setShowModal(false)}
        />
      )}

    </DashboardLayout>
  );
}

// -----------------------------------------
// Reveals the win after the wheel stops.
// -----------------------------------------

function SpinResultModal({
  result,
  onClose,
}: {
  result: SpinResult;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () =>
      window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isJackpot = result.amount >= 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      <div className="animate-pop-in relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-8 text-center shadow-2xl">

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <p className="text-sm font-semibold uppercase tracking-wide text-amber-500">
          {isJackpot ? "JACKPOT! 🎰" : "You won"}
        </p>

        <h2 className="mt-2 text-6xl font-extrabold tracking-tight text-green-600">
          ${result.amount.toFixed(2)}
        </h2>

        {result.multiplier > 1 && (
          <p className="mt-2 text-sm font-semibold text-orange-600">
            Includes a x{result.multiplier.toFixed(1)} streak boost!
          </p>
        )}

        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
          🔥 {result.currentStreak}-day streak
          {result.streakIncreased && (
            <span className="text-green-600">+1</span>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Reward added to your wallet instantly.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Nice!
        </button>

      </div>
    </div>
  );
}
