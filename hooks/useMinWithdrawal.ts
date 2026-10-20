"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import {
  MIN_WITHDRAWAL,
  FIRST_WITHDRAWAL_MIN,
} from "@/lib/withdrawals";

// -----------------------------------------
// Resolves the withdrawal floor for the
// current user: $3 for a first-ever cash-out
// (rejected requests don't count against you),
// $5 from then on.
// -----------------------------------------

export function useMinWithdrawal() {
  const [isFirstWithdrawal, setIsFirstWithdrawal] =
    useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { count } = await supabase
        .from("withdrawal_requests")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .neq("status", "rejected");

      setIsFirstWithdrawal((count ?? 0) === 0);

      setLoading(false);
    }

    load();
  }, []);

  return {
    loading,
    isFirstWithdrawal,
    min: isFirstWithdrawal
      ? FIRST_WITHDRAWAL_MIN
      : MIN_WITHDRAWAL,
  };
}
