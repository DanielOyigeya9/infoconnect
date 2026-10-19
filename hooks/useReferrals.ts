"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export interface Referral {
  id: string;
  full_name: string;
  country: string;
  created_at: string;
  completed_surveys: number;
}

export function useReferrals() {
  const [loading, setLoading] = useState(true);

  const [referralCode, setReferralCode] = useState("");

  const [referrals, setReferrals] = useState<Referral[]>([]);

  const [totalReferrals, setTotalReferrals] = useState(0);

  const [pendingReferrals, setPendingReferrals] = useState(0);

  const [qualifiedReferrals, setQualifiedReferrals] = useState(0);

  const [referralEarnings, setReferralEarnings] = useState(0);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      // Load referral code

      const { data: profile } = await supabase
        .from("profiles")
        .select("referral_code")
        .eq("id", user.id)
        .single();

      if (profile) {
        setReferralCode(profile.referral_code);
      }

      // Load referrals

      const { data } = await supabase
        .from("profiles")
        .select(
          `
          id,
          full_name,
          country,
          created_at,
          completed_surveys
        `
        )
        .eq("referred_by", user.id)
        .order("created_at", {
          ascending: false,
        });

      const rows = data || [];

      setReferrals(rows);

      setTotalReferrals(rows.length);

      const qualified = rows.filter(
        (r) => r.completed_surveys > 0
      ).length;

      setQualifiedReferrals(qualified);

      setPendingReferrals(rows.length - qualified);

      // Real referral earnings: sum of completed
      // referral_bonus credits paid to this user.
      const { data: bonusRows } = await supabase
        .from("transactions")
        .select("amount")
        .eq("user_id", user.id)
        .eq("provider", "referral_bonus")
        .eq("status", "completed");

      const earnings = (bonusRows ?? []).reduce(
        (sum, row) => sum + Number(row.amount),
        0
      );

      setReferralEarnings(earnings);

      setLoading(false);
    }

    load();
  }, []);

  return {
    loading,

    referralCode,

    referrals,

    totalReferrals,

    pendingReferrals,

    qualifiedReferrals,

    referralEarnings,
  };
}