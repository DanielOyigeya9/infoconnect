"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";

export interface NewReward {
  id: string;
  amount: number;
  description: string | null;
  source: string | null;
  created_at: string;
  firstEver: boolean;
}

// Poll every 15s while the tab is open.
const POLL_INTERVAL_MS = 15_000;

// Only celebrate credits that arrived in the
// last 5 minutes — never re-celebrate history
// when a user logs back in days later.
const FRESH_WINDOW_MS = 5 * 60_000;

// -----------------------------------------
// Detects a brand-new wallet credit and
// exposes it so pages can celebrate:
// confetti, reward popup, balance count-up.
// -----------------------------------------

export function useNewReward() {
  const { user } = useUser();

  const [reward, setReward] =
    useState<NewReward | null>(null);

  useEffect(() => {
    if (!user) return;

    const storageKey = `opinix_last_reward_${user.id}`;

    const userId = user.id;

    let active = true;
    let interval: number | null = null;

    async function check() {
      const { data, error } = await supabase
        .from("transactions")
        .select(
          "id, amount, description, source, created_at"
        )
        .eq("user_id", userId)
        .eq("type", "credit")
        .eq("status", "completed")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active || error || !data) return;

      const lastSeen =
        localStorage.getItem(storageKey);

      if (data.id === lastSeen) return;

      const createdAt = new Date(
        data.created_at
      ).getTime();

      const isFresh =
        Date.now() - createdAt < FRESH_WINDOW_MS;

      if (!isFresh) {
        // Mark old rewards as seen so they are
        // never celebrated on a later visit.
        localStorage.setItem(storageKey, data.id);
        return;
      }

      localStorage.setItem(storageKey, data.id);

      // Is this the user's very first wallet credit?
      // A quick exact-count of completed credits is the
      // most reliable signal (spins, surveys, dev rewards
      // all funnel through type="credit").
      const { count } = await supabase
        .from("transactions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("type", "credit")
        .eq("status", "completed");

      setReward({
        id: data.id,
        amount: Number(data.amount),
        description: data.description,
        source: data.source,
        created_at: data.created_at,
        firstEver: (count ?? 0) <= 1,
      });
    }

    check();

    interval = window.setInterval(check, POLL_INTERVAL_MS);

    // Re-check immediately when the user comes
    // back to the tab.
    function onVisible() {
      if (document.visibilityState === "visible") {
        check();
      }
    }

    document.addEventListener(
      "visibilitychange",
      onVisible
    );

    return () => {
      active = false;

      if (interval) {
        window.clearInterval(interval);
      }

      document.removeEventListener(
        "visibilitychange",
        onVisible
      );
    };
  }, [user]);

  function dismiss() {
    setReward(null);
  }

  return {
    reward,
    dismiss,
  };
}
