"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Unlock, X } from "lucide-react";
import { useUser } from "@/hooks/useUser";
import { useWithdrawalWindow } from "@/hooks/useWithdrawalWindow";
import { celebrateReward } from "@/lib/fx/confetti";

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

// --------------------------------------------------
// Full-screen "the window is OPEN" moment. Fires at
// most once per withdrawal window per device — the
// dedupe key is the window's opens_at timestamp, so
// every new window gets its own celebration.
// --------------------------------------------------

export default function WindowOpenedCelebration() {
  const { user } = useUser();
  const {
    settings,
    loading,
    isOpen,
  } = useWithdrawalWindow();

  const [visible, setVisible] = useState(false);
  const [remaining, setRemaining] =
    useState("");

  // Reveal once per window.
  useEffect(() => {
    if (
      loading ||
      !isOpen ||
      !user ||
      !settings
    ) {
      return;
    }

    const windowKey =
      settings.opens_at ??
      settings.closes_at ??
      "unknown";

    const storageKey = `opinix_window_open_${user.id}_${windowKey}`;

    if (
      localStorage.getItem(storageKey) ===
      "seen"
    ) {
      return;
    }

    localStorage.setItem(storageKey, "seen");

    setVisible(true);
    celebrateReward();
  }, [loading, isOpen, user, settings]);

  // Live countdown while the modal is up.
  useEffect(() => {
    if (
      !visible ||
      !settings?.closes_at
    ) {
      return;
    }

    const closesAt = new Date(
      settings.closes_at
    ).getTime();

    function tick() {
      const diff = closesAt - Date.now();

      if (diff <= 0) {
        setRemaining("00:00:00");
        setVisible(false);

        return;
      }

      setRemaining(formatCountdown(diff));
    }

    tick();

    const interval = window.setInterval(
      tick,
      1000
    );

    return () =>
      window.clearInterval(interval);
  }, [visible, settings?.closes_at]);

  // Escape to dismiss.
  useEffect(() => {
    if (!visible) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setVisible(false);
      }
    }

    window.addEventListener(
      "keydown",
      onKeyDown
    );

    return () =>
      window.removeEventListener(
        "keydown",
        onKeyDown
      );
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={() => setVisible(false)}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      {/* Card */}
      <div className="animate-pop-in relative w-full max-w-md overflow-hidden rounded-3xl bg-white text-center shadow-2xl">
        <div className="bg-gradient-to-br from-emerald-500 to-green-600 px-8 pb-10 pt-8 text-white">
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20"
            aria-label="Close"
          >
            <X size={18} />
          </button>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15">
            <Unlock size={30} />
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-emerald-100">
            It&apos;s time.
          </p>

          <h2 className="mt-1 text-3xl font-extrabold tracking-tight">
            Withdrawals are OPEN
          </h2>

          <div className="mt-5 rounded-2xl bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-100">
              Window closes in
            </p>

            <p className="mt-1 text-4xl font-extrabold tabular-nums">
              {remaining || "00:00:00"}
            </p>
          </div>
        </div>

        <div className="px-8 py-6">
          <p className="text-sm leading-6 text-slate-500">
            The monthly window is live for{" "}
            <span className="font-bold text-slate-700">
              one hour only
            </span>
            . Cash out your balance before the
            timer runs out — missed it, you wait
            another month.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Later
            </button>

            <Link
              href="/participant/wallet"
              onClick={() => setVisible(false)}
              className="flex-1 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 hover:shadow-lg"
            >
              Withdraw now →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
