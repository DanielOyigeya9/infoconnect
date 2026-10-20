"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PartyPopper, X } from "lucide-react";
import { celebrateReward } from "@/lib/fx/confetti";
import type { NewReward } from "@/hooks/useNewReward";
import { useMinWithdrawal } from "@/hooks/useMinWithdrawal";
import { money } from "@/lib/withdrawals";

interface RewardCelebrationProps {
  reward: NewReward;
  balance: number;
  onClose: () => void;
}

function providerLabel(source: string | null) {
  if (!source) return "OPINIX Reward";

  return source
    .split(/[_-]/)
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1).toLowerCase()
    )
    .join(" ");
}

// -----------------------------------------
// Full-screen celebration shown the moment a
// new credit lands in the wallet. Confetti +
// amount + progress toward the withdrawal
// minimum, then pushes the user back into earning.
// -----------------------------------------

export default function RewardCelebration({
  reward,
  balance,
  onClose,
}: RewardCelebrationProps) {
  // $3 for a first-ever cash-out, $5 after.
  const {
    min: withdrawalMinimum,
    isFirstWithdrawal,
  } = useMinWithdrawal();

  useEffect(() => {
    celebrateReward();

    // First-ever earning gets an extra confetti wave.
    let timer: number | null = null;

    if (reward.firstEver) {
      timer = window.setTimeout(() => celebrateReward(), 450);
    }

    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [reward.firstEver]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);

    return () =>
      window.removeEventListener(
        "keydown",
        onKeyDown
      );
  }, [onClose]);

  const progress = Math.min(
    (balance / withdrawalMinimum) * 100,
    100
  );

  const remaining = Math.max(
    withdrawalMinimum - balance,
    0
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      {/* Card */}
      <div className="animate-pop-in relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-8 text-center shadow-2xl">

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
            reward.firstEver
              ? "bg-amber-100 text-amber-600"
              : "bg-green-100 text-green-600"
          }`}
        >
          <PartyPopper size={30} />
        </div>

        <p
          className={`mt-5 text-sm font-semibold uppercase tracking-wide ${
            reward.firstEver
              ? "text-amber-600"
              : "text-green-600"
          }`}
        >
          {reward.firstEver
            ? "Your first earning! 🥇"
            : "Reward Credited 🎉"}
        </p>

        <h2 className="mt-2 text-5xl font-extrabold tracking-tight text-slate-900">
          +${reward.amount.toFixed(2)}
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          {reward.firstEver
            ? "This is the first of many. Turn on your daily spin to start a streak and multiply every reward."
            : `${
                reward.description ??
                providerLabel(reward.source)
              } has been added to your wallet.`}
        </p>

        {/* Withdrawal progress */}
        <div className="mt-7 rounded-2xl bg-slate-50 p-4 text-left">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Wallet balance</span>
            <span className="text-slate-800">
              ${balance.toFixed(2)}
            </span>
          </div>

          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {remaining > 0 ? (
              <>
                You&apos;re only{" "}
                <span className="font-bold text-green-600">
                  ${remaining.toFixed(2)}
                </span>{" "}
                away from the{" "}
                {money(withdrawalMinimum)}{" "}
                {isFirstWithdrawal
                  ? "first cash-out"
                  : "withdrawal minimum"}
                . Keep going!
              </>
            ) : (
              <span className="font-semibold text-green-600">
                You&apos;ve passed the{" "}
                {money(withdrawalMinimum)}{" "}
                minimum — you can withdraw when the
                window opens.
              </span>
            )}
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Nice
          </button>

          <Link
            href="/participant/surveys"
            onClick={onClose}
            className="flex-1 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 hover:shadow-lg"
          >
            Keep Earning →
          </Link>
        </div>

      </div>
    </div>
  );
}
