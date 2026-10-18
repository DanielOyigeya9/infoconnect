"use client";

import { useEffect, useState } from "react";
import { Flame, Trophy, Zap } from "lucide-react";
import type { EngagementStatus } from "@/hooks/useEngagement";

interface StreakPanelProps {
  status: EngagementStatus | null;
}

// The 2x cap sits at an 11-day streak (see engagement.ts).
const MAX_STREAK_DAYS = 11;

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(
    Math.floor(ms / 1000),
    0
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

export default function StreakPanel({
  status,
}: StreakPanelProps) {
  const [remaining, setRemaining] = useState(
    status?.nextSpinInMs ?? 0
  );

  // Tick the "next free spin" countdown.
  useEffect(() => {
    if (!status || status.canSpinToday) return;

    setRemaining(status.nextSpinInMs);

    const interval = window.setInterval(() => {
      setRemaining((current) =>
        Math.max(current - 1000, 0)
      );
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status]);

  const streak = status?.currentStreak ?? 0;

  const progress = Math.min(
    (streak / MAX_STREAK_DAYS) * 100,
    100
  );

  return (
    <div className="space-y-4">
      {/* Streak headline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-inner">
            <Flame size={32} className={streak > 0 ? "animate-pulse" : "opacity-40"} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Current streak
            </p>

            <p className="text-3xl font-extrabold text-slate-900">
              {streak} {streak === 1 ? "day" : "days"}
            </p>

            {streak > 0 && (
              <p className="mt-0.5 text-xs font-semibold text-orange-600">
                Keep it alive — spin every day!
              </p>
            )}
          </div>

        </div>

        {/* Progress toward the 2x cap */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Zap size={13} className="text-amber-500" />
              x{status?.currentMultiplier?.toFixed(1) ?? "1.0"} reward
            </span>

            <span>Max x2.0</span>
          </div>

          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sub stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
          <Trophy size={20} className="mx-auto text-amber-500" />
          <p className="mt-2 text-xl font-extrabold text-slate-900">
            {status?.longestStreak ?? 0}
          </p>
          <p className="text-xs text-slate-500">
            Longest streak
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
          <Zap size={20} className="mx-auto text-blue-500" />
          <p className="mt-2 text-xl font-extrabold text-slate-900">
            {status?.totalSpins ?? 0}
          </p>
          <p className="text-xs text-slate-500">
            Total spins
          </p>
        </div>
      </div>

      {/* Countdown / ready banner */}
      {status && (
        <div
          className={`rounded-2xl border p-4 text-center text-sm font-semibold ${
            status.canSpinToday
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-slate-200 bg-white text-slate-600"
          }`}
        >
          {status.canSpinToday ? (
            "🎉 Your free spin is ready right now!"
          ) : (
            <>
              Next free spin in{" "}
              <span className="tabular-nums text-slate-900">
                {formatCountdown(remaining)}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
