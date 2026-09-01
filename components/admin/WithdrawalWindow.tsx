
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";
import {
  Clock,
  Lock,
  Unlock,
  RefreshCw,
} from "lucide-react";

interface WithdrawalSettings {
  id: number;
  is_open: boolean;
  opens_at: string | null;
  closes_at: string | null;
}

export default function WithdrawalWindow() {
  const [settings, setSettings] =
    useState<WithdrawalSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [remaining, setRemaining] = useState("");

  async function loadSettings() {
    setLoading(true);

    const { data, error } = await supabase
      .from("withdrawal_settings")
      .select(
        "id, is_open, opens_at, closes_at"
      )
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error(error);
      toast.error(
        "Unable to load withdrawal settings."
      );
      setLoading(false);
      return;
    }

    setSettings(data);
    setLoading(false);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  /*
   * Withdrawal countdown
   */
  useEffect(() => {
    if (
      !settings ||
      !settings.is_open ||
      !settings.closes_at
    ) {
      setRemaining("");
      return;
    }

    const closesAt = new Date(
      settings.closes_at
    ).getTime();

    function updateTimer() {
      const now = Date.now();
      const difference = closesAt - now;

      if (difference <= 0) {
        setRemaining("00:00:00");

        setSettings((current) => {
          if (!current) {
            return null;
          }

          return {
            ...current,
            is_open: false,
          };
        });

        return;
      }

      const totalSeconds = Math.floor(
        difference / 1000
      );

      const hours = Math.floor(
        totalSeconds / 3600
      );

      const minutes = Math.floor(
        (totalSeconds % 3600) / 60
      );

      const seconds =
        totalSeconds % 60;

      setRemaining(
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

    updateTimer();

    const interval = setInterval(
      updateTimer,
      1000
    );

    return () => {
      clearInterval(interval);
    };
  }, [
    settings?.is_open,
    settings?.closes_at,
  ]);

  /*
   * Open withdrawals
   */
  async function openWithdrawals() {
    const confirmed = confirm(
      "Open withdrawals for one hour?"
    );

    if (!confirmed) {
      return;
    }

    setActionLoading(true);

    const openedAt = new Date();

    const closesAt = new Date(
      openedAt.getTime() +
        60 * 60 * 1000
    );

    const { error } = await supabase
      .from("withdrawal_settings")
      .update({
        is_open: true,
        opens_at: openedAt.toISOString(),
        closes_at: closesAt.toISOString(),
        updated_at: openedAt.toISOString(),
      })
      .eq("id", 1);

    setActionLoading(false);

    if (error) {
      console.error(error);

      toast.error(
        "Could not open withdrawals."
      );

      return;
    }

    toast.success(
      "Withdrawals are now open for one hour."
    );

    await loadSettings();
  }

  /*
   * Close withdrawals
   */
  async function closeWithdrawals() {
    const confirmed = confirm(
      "Close withdrawals now?"
    );

    if (!confirmed) {
      return;
    }

    setActionLoading(true);

    const { error } = await supabase
      .from("withdrawal_settings")
      .update({
        is_open: false,
        updated_at:
          new Date().toISOString(),
      })
      .eq("id", 1);

    setActionLoading(false);

    if (error) {
      console.error(error);

      toast.error(
        "Could not close withdrawals."
      );

      return;
    }

    toast.success(
      "Withdrawals have been closed."
    );

    await loadSettings();
  }

  /*
   * Loading
   */
  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3 text-slate-500">

          <RefreshCw
            size={18}
            className="animate-spin"
          />

          Loading withdrawal settings...

        </div>

      </div>
    );
  }

  /*
   * Current status
   */
  const withdrawalIsOpen =
    settings?.is_open === true &&
    settings?.closes_at !== null &&
    new Date(
      settings.closes_at
    ).getTime() > Date.now();

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        {/* Status */}
        <div className="flex items-start gap-4">

          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              withdrawalIsOpen
                ? "bg-green-100 text-green-600"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {withdrawalIsOpen ? (
              <Unlock size={24} />
            ) : (
              <Lock size={24} />
            )}
          </div>

          <div>

            <div className="flex flex-wrap items-center gap-3">

              <h2 className="text-xl font-bold text-slate-900">
                Withdrawal Window
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  withdrawalIsOpen
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {withdrawalIsOpen
                  ? "OPEN"
                  : "CLOSED"}
              </span>

            </div>

            <p className="mt-1 text-sm text-slate-500">
              Participants can only submit withdrawals
              while this window is open.
            </p>

            {withdrawalIsOpen && (
              <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-green-600">

                <Clock size={16} />

                {remaining} remaining

              </div>
            )}

            {!withdrawalIsOpen && (
              <p className="mt-3 text-sm text-slate-500">
                Withdrawals are currently closed.
              </p>
            )}

          </div>

        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row">

          {!withdrawalIsOpen ? (
            <button
              type="button"
              disabled={actionLoading}
              onClick={openWithdrawals}
              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <Unlock size={18} />

              {actionLoading
                ? "Opening..."
                : "Open for 1 Hour"}

            </button>
          ) : (
            <button
              type="button"
              disabled={actionLoading}
              onClick={closeWithdrawals}
              className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <Lock size={18} />

              {actionLoading
                ? "Closing..."
                : "Close Withdrawals"}

            </button>
          )}

          <button
            type="button"
            disabled={actionLoading}
            onClick={loadSettings}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw size={18} />

            Refresh

          </button>

        </div>

      </div>

      {/* Window details */}
      {settings?.opens_at &&
        settings?.closes_at && (
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">

            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Opened
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {new Date(
                  settings.opens_at
                ).toLocaleString()}
              </p>

            </div>

            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Closes
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {new Date(
                  settings.closes_at
                ).toLocaleString()}
              </p>

            </div>

          </div>
        )}

    </div>
  );
}