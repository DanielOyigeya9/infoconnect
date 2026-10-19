"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export interface WithdrawalWindowSettings {
  is_open: boolean;
  opens_at: string | null;
  closes_at: string | null;
}

interface WithdrawalWindow {
  settings: WithdrawalWindowSettings | null;
  loading: boolean;
  isOpen: boolean;
  refresh: () => void;
}

// --------------------------------------------------
// Single source of truth for the monthly withdrawal
// window. Polls in the background so the UI reacts
// live when the admin opens/closes the window.
// --------------------------------------------------

export function useWithdrawalWindow(
  pollMs = 30_000
): WithdrawalWindow {
  const [settings, setSettings] =
    useState<WithdrawalWindowSettings | null>(null);

  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    load();

    const interval = window.setInterval(
      load,
      pollMs
    );

    return () => window.clearInterval(interval);
  }, [load, pollMs]);

  const isOpen =
    settings?.is_open === true &&
    settings.closes_at !== null &&
    new Date(settings.closes_at).getTime() >
      Date.now();

  return {
    settings,
    loading,
    isOpen,
    refresh: load,
  };
}
