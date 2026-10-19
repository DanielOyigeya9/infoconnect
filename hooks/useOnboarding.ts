"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

// --------------------------------------------------
// A single onboarding step, derived from REAL data
// (no extra table needed) so it always reflects truth.
// --------------------------------------------------

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  done: boolean;
}

export interface OnboardingState {
  steps: OnboardingStep[];
  completedCount: number;
  total: number;
  allDone: boolean;
  loading: boolean;
  refresh: () => void;
}

export function useOnboarding(): OnboardingState {
  const [steps, setSteps] = useState<OnboardingStep[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setSteps([]);
        setLoading(false);
        return;
      }

      // Profile + wallet in one pass.
      const [profileRes, walletRes, referralRes, engagementRes] =
        await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, country")
            .eq("id", user.id)
            .maybeSingle(),
          supabase
            .from("wallets")
            .select("lifetime_earnings")
            .eq("user_id", user.id)
            .maybeSingle(),
          supabase
            .from("profiles")
            .select("id", { count: "exact", head: true })
            .eq("referred_by", user.id),
          fetch("/api/engagement/status", {
            credentials: "include",
          }).catch(() => null),
        ]);

      const profile = profileRes.data ?? null;
      const lifetimeEarnings = Number(
        walletRes.data?.lifetime_earnings ?? 0
      );
      const referralCount = referralRes.count ?? 0;

      let totalSpins = 0;

      if (engagementRes && engagementRes.ok) {
        try {
          const engagement = await engagementRes.json();
          totalSpins = engagement.totalSpins ?? 0;
        } catch {
          // Non-fatal — leave spin step unchecked.
        }
      }

      const emailVerified = !!user.email_confirmed_at;
      const profileComplete = !!(
        profile?.full_name?.trim() && profile?.country?.trim()
      );
      const firstEarned = lifetimeEarnings > 0;
      const hasSpun = totalSpins > 0;
      const hasReferred = referralCount > 0;

      const derived: OnboardingStep[] = [
        {
          id: "verify_email",
          title: "Verify your email",
          description: "Confirm your inbox to secure your account.",
          ctaLabel: "Verify",
          href: "/auth/verify-email",
          done: emailVerified,
        },
        {
          id: "complete_profile",
          title: "Complete your profile",
          description: "Add your name and country to get matched.",
          ctaLabel: "Add details",
          href: "/participant/settings",
          done: profileComplete,
        },
        {
          id: "first_earn",
          title: "Earn your first reward",
          description: "Finish a survey or task to see money hit your wallet.",
          ctaLabel: "Find a survey",
          href: "/participant/surveys",
          done: firstEarned,
        },
        {
          id: "daily_spin",
          title: "Try your daily spin",
          description: "Spin the wheel — it's free and stacks your streak.",
          ctaLabel: "Spin now",
          href: "/participant/rewards",
          done: hasSpun,
        },
        {
          id: "invite_friend",
          title: "Invite a friend",
          description: "Earn a bonus when they complete their first survey.",
          ctaLabel: "Invite",
          href: "/participant/referrals",
          done: hasReferred,
        },
      ];

      setSteps(derived);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const completedCount = steps.filter((step) => step.done).length;
  const total = steps.length;

  return {
    steps,
    completedCount,
    total,
    allDone: total > 0 && completedCount === total,
    loading,
    refresh: load,
  };
}
