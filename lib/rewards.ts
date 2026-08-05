import { SupabaseClient } from "@supabase/supabase-js";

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

  return {
    success: true,
    duplicate: false,
  };
}