import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const supabase = admin;

    const body = await request.json();

    const {
      userId,
      amount,
      source,
      description,
    } = body;

    if (!userId || !amount) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    // Get current wallet
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", userId)
      .single();
      console.log("User ID:", userId);
console.log("Wallet:", wallet);
console.log("Wallet Error:", walletError);

    if (walletError || !wallet) {
      return NextResponse.json(
        { error: "Wallet not found." },
        { status: 404 }
      );
    }

    const newBalance =
      Number(wallet.balance) + Number(amount);

    const newLifetime =
      Number(wallet.lifetime_earnings) + Number(amount);

    // Update wallet
    await supabase
      .from("wallets")
      .update({
        balance: newBalance,
        lifetime_earnings: newLifetime,
      })
      .eq("user_id", userId);

    // Create transaction
    const { error: transactionError } = await supabase
  .from("transactions")
  .insert({
    user_id: userId,
    type: "credit",
    source: source ?? "Reward",
    description: description ?? "Reward credited",
    amount: Number(amount),
    status: "completed",
  });

if (transactionError) {
  console.error("Transaction Error:", transactionError);

  return NextResponse.json(
    {
      error: transactionError.message,
    },
    {
      status: 500,
    }
  );
}

    // Create notification
    await supabase
      .from("notifications")
      .insert({
        user_id: userId,
        title: "Reward Received",
        message: `You earned $${amount} from ${
          source ?? "InfoConnect"
        }.`,
      });

    return NextResponse.json({
      success: true,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Server Error",
      },
      {
        status: 500,
      }
    );
  }
}