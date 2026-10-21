"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Lock,
  Unlock,
  RefreshCw,
  CalendarClock,
  Zap,
} from "lucide-react";
import { useWithdrawalWindow } from "@/hooks/useWithdrawalWindow";
import {
  MIN_WITHDRAWAL,
  FIRST_WITHDRAWAL_MIN,
  FAST_PAYOUT_MAX,
  money,
} from "@/lib/withdrawals";

// Final-call mode kicks in during the last 15
// minutes of the window — pure urgency.
const FINAL_CALL_MS = 15 * 60 * 1000;

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(
    Math.floor(ms / 1000),
    0
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes =
    Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) =>
      String(value).padStart(2, "0")
    )
    .join(":");
}

export default function WithdrawalWindowStatus() {
  const {
    settings,
    loading,
    isOpen,
  } = useWithdrawalWindow();

  // 1s heartbeat so countdowns tick smoothly.
  const [, setPulse] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(
      () => setPulse((value) => value + 1),
      1000
    );

    return () =>
      window.clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <RefreshCw
            size={18}
            className="animate-spin"
          />

          Checking withdrawal availability...
        </div>
      </section>
    );
  }

  const now = Date.now();

  const closesAtMs = settings?.closes_at
    ? new Date(settings.closes_at).getTime()
    : null;

  const opensAtMs = settings?.opens_at
    ? new Date(settings.opens_at).getTime()
    : null;

  const msLeft =
    isOpen && closesAtMs !== null
      ? Math.max(closesAtMs - now, 0)
      : null;

  const finalCall =
    msLeft !== null && msLeft <= FINAL_CALL_MS;

  // A scheduled upcoming window (opens_at in the future).
  const msToOpen =
    !isOpen &&
    opensAtMs !== null &&
    opensAtMs > now
      ? opensAtMs - now
      : null;

  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm transition sm:p-6 ${
        isOpen
          ? finalCall
            ? "border-red-200 bg-red-50"
            : "border-green-200 bg-green-50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start gap-4">

        {/* Icon */}
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            isOpen
              ? finalCall
                ? "bg-red-100 text-red-600"
                : "bg-green-100 text-green-600"
              : msToOpen !== null
                ? "bg-blue-100 text-blue-600"
                : "bg-slate-100 text-slate-500"
          }`}
        >
          {isOpen ? (
            finalCall ? (
              <Zap size={22} />
            ) : (
              <Unlock size={22} />
            )
          ) : msToOpen !== null ? (
            <CalendarClock size={22} />
          ) : (
            <Lock size={22} />
          )}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-3">

            <h2 className="text-lg font-bold text-slate-900">
              Withdrawal Window
            </h2>

            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                isOpen
                  ? finalCall
                    ? "animate-pulse-open bg-red-100 text-red-700"
                    : "animate-pulse-open bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {isOpen
                ? finalCall
                  ? "FINAL CALL"
                  : "OPEN"
                : "CLOSED"}
            </span>

          </div>

          {isOpen && msLeft !== null ? (
            <>
              <p
                className={`mt-2 text-sm leading-6 ${
                  finalCall
                    ? "text-red-700"
                    : "text-green-700"
                }`}
              >
                {finalCall
                  ? "Hurry — the window is about to close. Submit your withdrawal request now!"
                  : "Withdrawals are open. Grab your earnings before the timer runs out."}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">

                <Clock
                  size={18}
                  className={
                    finalCall
                      ? "text-red-600"
                      : "text-green-600"
                  }
                />

                <span
                  className={`text-xl font-bold tracking-wider tabular-nums ${
                    finalCall
                      ? "text-red-700"
                      : "text-green-700"
                  }`}
                >
                  {formatCountdown(msLeft)}
                </span>

                <span
                  className={`text-sm ${
                    finalCall
                      ? "text-red-700"
                      : "text-green-700"
                  }`}
                >
                  remaining
                </span>

              </div>

              <div className="mt-4">
                <Link
                  href="/participant/wallet"
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white transition hover:shadow-lg ${
                    finalCall
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  Go to wallet →
                </Link>
              </div>
            </>
          ) : msToOpen !== null ? (
            <>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                The next withdrawal window is
                scheduled. Keep earning — aim for
                the <span className="font-semibold text-slate-700">{money(MIN_WITHDRAWAL)} minimum</span>{" "}
                (only {money(FIRST_WITHDRAWAL_MIN)} for your
                first cash-out) so you&apos;re ready.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">

                <Clock
                  size={18}
                  className="text-blue-600"
                />

                <span className="text-xl font-bold tracking-wider text-blue-700 tabular-nums">
                  {formatCountdown(msToOpen)}
                </span>

                <span className="text-sm text-blue-700">
                  until it opens
                </span>

              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                The batched payout window is closed, so
                larger withdrawals wait for the next
                scheduled period.
              </p>

              <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2">
                <Zap size={16} className="shrink-0 text-amber-600" />

                <p className="text-sm font-semibold text-amber-700">
                  But cash-outs of{" "}
                  {money(FAST_PAYOUT_MAX)}{" "}
                  or less are available any time —
                  same-day.
                </p>
              </div>

              <p className="mt-3 text-sm font-semibold text-slate-700">
                Minimum withdrawal:{" "}
                {money(MIN_WITHDRAWAL)}{" "}
                ({money(FIRST_WITHDRAWAL_MIN)} for your
                first cash-out)
              </p>
            </>
          )}

        </div>

      </div>
    </section>
  );
}
