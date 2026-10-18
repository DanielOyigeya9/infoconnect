"use client";

import { useCallback, useEffect, useState } from "react";

export interface EngagementStatus {
  currentStreak: number;
  longestStreak: number;
  totalSpins: number;
  lastSpinDate: string | null;
  canSpinToday: boolean;
  nextSpinInMs: number;
  currentMultiplier: number;
  nextMultiplier: number;
}

export interface SpinResult {
  segmentIndex: number;
  base: number;
  multiplier: number;
  amount: number;
  currentStreak: number;
  longestStreak: number;
  streakIncreased: boolean;
}

// -----------------------------------------
// Loads daily-spin + streak state and
// exposes a secure spin() action that talks
// to the server (never trusts the client).
// -----------------------------------------

export function useEngagement() {
  const [status, setStatus] =
    useState<EngagementStatus | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/engagement/status", {
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error ?? "Unable to load streak.");
        return;
      }

      setStatus(data);
      setError(null);
    } catch {
      setError("Network error loading your streak.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function spin(): Promise<SpinResult> {
    const res = await fetch("/api/engagement/spin", {
      method: "POST",
      credentials: "include",
    });

    const data = (await res.json()) as SpinResult & {
      error?: string;
    };

    if (!res.ok || data.error) {
      throw new Error(data.error ?? "Spin failed.");
    }

    // Reflect the new state locally so the wheel
    // and streak panel update without a refetch.
    setStatus((current) =>
      current
        ? {
            ...current,
            currentStreak: data.currentStreak,
            longestStreak: data.longestStreak,
            totalSpins: current.totalSpins + 1,
            canSpinToday: false,
            currentMultiplier: data.multiplier,
          }
        : current
    );

    return data;
  }

  return {
    status,
    loading,
    error,
    refresh,
    spin,
  };
}
