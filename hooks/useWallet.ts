"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useUser } from "./useUser";

interface Wallet {
  user_id: string;
  balance: number;
  pending: number;
  lifetime_earnings: number;
}

export function useWallet() {
  const { user, loading: userLoading } = useUser();

  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshWallet = useCallback(async () => {
    if (userLoading) return;

    if (!user) {
      setWallet(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error(error);
    }

    setWallet(data);

    setLoading(false);
  }, [user, userLoading]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  return {
    wallet,
    loading,
    refreshWallet,
  };
}