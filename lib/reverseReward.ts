import { SupabaseClient } from "@supabase/supabase-js";

interface ReverseRewardParams {
  supabase: SupabaseClient;
  transactionId: string;
  provider: string;
}

export async function reverseReward({
  supabase,
  transactionId,
  provider,
}: ReverseRewardParams) {
  //----------------------------------------
  // Find original transaction
  //----------------------------------------

  const { data: original } = await supabase
  .from("transactions")
  .select("*")
  .eq("external_transaction_id", transactionId)
  .eq("provider", provider)
  .single();

  if (!original) {
    throw new Error("Original transaction not found.");
  }

  //----------------------------------------
  // Already reversed?
  //----------------------------------------

  if (original.status === "reversed") {
    return {
      success: true,
      duplicate: true,
    };
  }

  //----------------------------------------
  // Load wallet
  //----------------------------------------

  const { data: wallet } = await supabase
    .from("wallets")
    .select("*")
    .eq("user_id", original.user_id)
    .single();

  if (!wallet) {
    throw new Error("Wallet not found.");
  }

  //----------------------------------------
  // Calculate new balance
  //----------------------------------------

  const newBalance = Math.max(
    0,
    Number(wallet.balance) - Number(original.amount)
  );

  //----------------------------------------
  // Update wallet
  //----------------------------------------

  await supabase
    .from("wallets")
    .update({
      balance: newBalance,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", original.user_id);

  //----------------------------------------
  // Mark transaction reversed
  //----------------------------------------

  await supabase
    .from("transactions")
    .update({
      status: "reversed",
    })
    .eq("id", original.id);

  //----------------------------------------
  // Record reversal transaction
  //----------------------------------------

  await supabase
    .from("transactions")
    .insert({
      user_id: original.user_id,
      amount: original.amount,
      type: "debit",
      source: provider,
      provider,
      description: "Reward Reversal",
      status: "completed",
      external_transaction_id:
        transactionId + "-REVERSAL",
    });

  //----------------------------------------
  // Notify user
  //----------------------------------------

  await supabase
    .from("notifications")
    .insert({
      user_id: original.user_id,
      title: "Reward Reversed",
      message: `A reward from ${provider} has been reversed.`,
      type: "warning",
    });

  return {
    success: true,
  };
}