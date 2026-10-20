import { SupabaseClient } from "@supabase/supabase-js";

// Paid to a referrer when the friend who used their
// code earns their first reward. One bonus per friend,
// forever (enforced by the fixed transaction id below).
export const REFERRAL_BONUS = 0.5;

// Paid when an admin verifies a user is inside the
// OPINIX WhatsApp community (dashboard join card).
// One time per user, forever.
export const WHATSAPP_JOIN_REWARD = 0.2;

// The one official group invite link. Keep in sync
// with components/landing/Community.tsx.
export const WHATSAPP_GROUP_LINK =
  "https://chat.whatsapp.com/FGvjEeTws82DAC6ww4m0Cu";

interface CreditUserParams {
  supabase: SupabaseClient;
  userId: string;
  amount: number;
  provider: string;
  transactionId: string;
  description?: string;
}

export async function creditUser({
  supabase,
  userId,
  amount,
  provider,
  transactionId,
  description,
}: CreditUserParams) {
  //------------------------------------------------
  // Prevent duplicate rewards
  //------------------------------------------------

  const { data: existing } = await supabase
    .from("transactions")
    .select("id")
    .eq("external_transaction_id", transactionId)
    .maybeSingle();

  if (existing) {
    return {
      success: true,
      duplicate: true,
    };
  }

  //------------------------------------------------
  // Load wallet
  //------------------------------------------------

  const { data: wallet, error: walletError } =
    await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", userId)
      .single();

  if (walletError || !wallet) {
    throw new Error("Wallet not found.");
  }

  //------------------------------------------------
  // Update wallet
  //------------------------------------------------

  const newBalance =
    Number(wallet.balance) + amount;

  const newLifetime =
    Number(wallet.lifetime_earnings) + amount;

  await supabase
    .from("wallets")
    .update({
      balance: newBalance,
      lifetime_earnings: newLifetime,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  //------------------------------------------------
  // Save transaction
  //------------------------------------------------

  await supabase
    .from("transactions")
    .insert({
      user_id: userId,
      amount,
      type: "credit",
      source: provider,
      provider,
      description:
        description ??
        `${provider} Survey Reward`,
      status: "completed",
      external_transaction_id: transactionId,
    });

  //------------------------------------------------
  // Notification
  //------------------------------------------------

  await supabase
    .from("notifications")
    .insert({
      user_id: userId,
      title: "Reward Received",
      message: `You earned $${amount.toFixed(
        2
      )} from ${provider}.`,
      type: "reward",
    });

  //------------------------------------------------
  // Referral loop: if this user was invited by
  // someone, pay that person their one-time bonus.
  // Never allowed to fail the original credit.
  //------------------------------------------------

  try {
    await maybePayReferralBonus(supabase, userId, provider);
  } catch (error) {
    console.error("REFERRAL BONUS FAILED:", error);
  }

  return {
    success: true,
    duplicate: false,
  };
}

//------------------------------------------------
// Pays the referrer the first time a referred user
// earns any reward. Dedupe + cascade guards built in.
//------------------------------------------------

async function maybePayReferralBonus(
  supabase: SupabaseClient,
  userId: string,
  provider: string
) {
  // 1. Never bonus-on-bonus (stops infinite cascades).
  if (provider === "referral_bonus") return;

  // 2. Who invited this user?
  const { data: profile } = await supabase
    .from("profiles")
    .select("referred_by")
    .eq("id", userId)
    .maybeSingle();

  const referrerId = profile?.referred_by;

  // 3. No referrer, or self-referral — nothing to pay.
  if (!referrerId || referrerId === userId) return;

  // 4. One bonus per referred friend, ever. creditUser
  //    dedupes on this fixed external id.
  await creditUser({
    supabase,
    userId: referrerId,
    amount: REFERRAL_BONUS,
    provider: "referral_bonus",
    transactionId: `referral_bonus:${userId}`,
    description:
      "Referral bonus — a friend you invited just started earning!",
  });
}