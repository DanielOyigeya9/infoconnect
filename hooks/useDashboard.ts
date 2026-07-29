"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useUser } from "./useUser";

interface DashboardData {
  balance: number;
  totalEarnings: number;
  completedSurveys: number;
  pendingRewards: number;
}

export function useDashboard() {
  const { user } = useUser();

  const [data, setData] = useState<DashboardData>({
    balance: 0,
    totalEarnings: 0,
    completedSurveys: 0,
    pendingRewards: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      if (!user) return;

      // Wallet
      const { data: wallet } = await supabase
        .from("wallets")
        .select("balance")
        .eq("user_id", user.id)
        .single();

      // Transactions
      const { data: transactions } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id);

      let totalEarnings = 0;
      let pendingRewards = 0;
      let completedSurveys = 0;

      transactions?.forEach((tx: any) => {
        if (tx.type === "credit") {
          totalEarnings += Number(tx.amount);
        }

        if (tx.status === "pending") {
          pendingRewards += Number(tx.amount);
        }

        if (tx.source === "survey") {
          completedSurveys++;
        }
      });

      setData({
        balance: wallet?.balance ?? 0,
        totalEarnings,
        completedSurveys,
        pendingRewards,
      });

      setLoading(false);
    }

    loadDashboard();
  }, [user]);

  return {
    ...data,
    loading,
  };
}