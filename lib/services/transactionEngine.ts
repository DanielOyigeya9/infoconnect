import { SupabaseClient } from "@supabase/supabase-js";

interface TransactionParams {
  supabase: SupabaseClient;
  userId: string;
  amount: number;

  type:
    | "survey_reward"
    | "withdrawal"
    | "referral_bonus"
    | "admin_credit"
    | "bonus"
    | "refund";

  source: string;

  description: string;

  status?:
    | "pending"
    | "completed"
    | "failed"
    | "cancelled";
}

export async function createTransaction({
  supabase,
  userId,
  amount,
  type,
  source,
  description,
  status = "completed",
}: TransactionParams) {
  const { data, error } = await supabase
    .from("transactions")
    .insert({
      user_id: userId,

      amount,

      type,

      source,

      description,

      status,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| Convenience Helpers
|--------------------------------------------------------------------------
*/

export async function recordSurveyReward(
  supabase: SupabaseClient,
  userId: string,
  provider: string,
  reward: number,
  surveyTitle: string
) {
  return createTransaction({
    supabase,

    userId,

    amount: reward,

    type: "survey_reward",

    source: provider,

    description: `Completed "${surveyTitle}" survey`,
  });
}

export async function recordWithdrawal(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createTransaction({
    supabase,

    userId,

    amount: -Math.abs(amount),

    type: "withdrawal",

    source: "wallet",

    description: "Wallet withdrawal",

    status: "pending",
  });
}

export async function recordReferralBonus(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createTransaction({
    supabase,

    userId,

    amount,

    type: "referral_bonus",

    source: "InfoConnect",

    description: "Referral Bonus",
  });
}

export async function recordAdminCredit(
  supabase: SupabaseClient,
  userId: string,
  amount: number,
  reason: string
) {
  return createTransaction({
    supabase,

    userId,

    amount,

    type: "admin_credit",

    source: "Admin",

    description: reason,
  });
}

export async function recordBonus(
  supabase: SupabaseClient,
  userId: string,
  amount: number,
  description: string
) {
  return createTransaction({
    supabase,

    userId,

    amount,

    type: "bonus",

    source: "InfoConnect",

    description,
  });
}

export async function recordRefund(
  supabase: SupabaseClient,
  userId: string,
  amount: number,
  reason: string
) {
  return createTransaction({
    supabase,

    userId,

    amount,

    type: "refund",

    source: "InfoConnect",

    description: reason,
  });
}