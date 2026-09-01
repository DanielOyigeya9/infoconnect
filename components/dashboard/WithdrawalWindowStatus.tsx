"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import {
  Clock,
  Lock,
  Unlock,
  RefreshCw,
} from "lucide-react";

interface WithdrawalSettings {
  is_open: boolean;
  opens_at: string | null;
  closes_at: string | null;
}

export default function WithdrawalWindowStatus() {
  const [settings, setSettings] =
    useState<WithdrawalSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] =
    useState("");

  async function loadSettings() {
    const { data, error } = await supabase
      .from("withdrawal_settings")
      .select("is_open, opens_at, closes_at")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error(
        "Withdrawal settings error:",
        error
      );

      setSettings(null);
      setLoading(false);

      return;
    }

    setSettings(
      data
        ? {
            is_open: Boolean(data.is_open),
            opens_at: data.opens_at ?? null,
            closes_at: data.closes_at ?? null,
          }
        : null
    );

    setLoading(false);
  }

  useEffect(() => {
    loadSettings();

    // Check periodically in case admin opens/closes
    // the withdrawal window while the user is on the page.
    const refreshInterval = window.setInterval(
      loadSettings,
      30000
    );

    return () => {
      window.clearInterval(refreshInterval);
    };
  }, []);

  useEffect(() => {
    if (
      !settings?.is_open ||
      !settings.closes_at
    ) {
      setTimeRemaining("");
      return;
    }

    const closesAt = new Date(
      settings.closes_at
    ).getTime();

    function updateCountdown() {
      const difference =
        closesAt - Date.now();

      if (difference <= 0) {
        setTimeRemaining("00:00:00");

        setSettings((current) =>
          current
            ? {
                ...current,
                is_open: false,
              }
            : null
        );

        return;
      }

      const totalSeconds =
        Math.floor(difference / 1000);

      const hours =
        Math.floor(totalSeconds / 3600);

      const minutes =
        Math.floor(
          (totalSeconds % 3600) / 60
        );

      const seconds =
        totalSeconds % 60;

      setTimeRemaining(
        `${String(hours).padStart(
          2,
          "0"
        )}:${String(minutes).padStart(
          2,
          "0"
        )}:${String(seconds).padStart(
          2,
          "0"
        )}`
      );
    }

    updateCountdown();

    const interval = window.setInterval(
      updateCountdown,
      1000
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [
    settings?.is_open,
    settings?.closes_at,
  ]);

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

  const isOpen =
    settings?.is_open === true &&
    settings?.closes_at !== null &&
    new Date(
      settings.closes_at
    ).getTime() > Date.now();

  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm transition sm:p-6 ${
        isOpen
          ? "border-green-200 bg-green-50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start gap-4">

        {/* Icon */}
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            isOpen
              ? "bg-green-100 text-green-600"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {isOpen ? (
            <Unlock size={22} />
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
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {isOpen ? "OPEN" : "CLOSED"}
            </span>

          </div>

          {isOpen ? (
            <>
              <p className="mt-2 text-sm leading-6 text-green-700">
                Withdrawals are currently open.
                You can submit a withdrawal request
                during this window.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">

                <Clock
                  size={18}
                  className="text-green-600"
                />

                <span className="text-xl font-bold tracking-wider text-green-700">
                  {timeRemaining}
                </span>

                <span className="text-sm text-green-700">
                  remaining
                </span>

              </div>

              {settings?.closes_at && (
                <p className="mt-3 text-xs text-green-700">
                  Closes at{" "}
                  <span className="font-semibold">
                    {new Date(
                      settings.closes_at
                    ).toLocaleString()}
                  </span>
                </p>
              )}
            </>
          ) : (
            <>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Withdrawals are currently closed.
                The InfoConnect team will open the
                withdrawal window during the scheduled
                withdrawal period.
              </p>

              <p className="mt-3 text-sm font-semibold text-slate-700">
                Minimum withdrawal: $10.00
              </p>
            </>
          )}

        </div>

      </div>
    </section>
  );
}