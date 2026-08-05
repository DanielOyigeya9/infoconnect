import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const searchParams = request.nextUrl.searchParams;

    const uid = searchParams.get("uid");
    const reward = Number(searchParams.get("value") ?? 0);
    const usd = Number(searchParams.get("usd") ?? 0);
    const tx = searchParams.get("tx");
    const hash = searchParams.get("hash");

    if (!uid || !tx || !hash) {
      return new NextResponse("Missing parameters", {
        status: 400,
      });
    }

    //--------------------------------------------------------
    // Verify Callback Hash
    //--------------------------------------------------------

    const url = new URL(request.url);

    url.searchParams.delete("hash");

    const expectedHash = crypto
      .createHmac(
        "sha1",
        process.env.BITLABS_SECRET_KEY!
      )
      .update(url.toString())
      .digest("hex");

    if (
      expectedHash.toLowerCase() !== hash.toLowerCase()
    ) {
      return new NextResponse("Invalid signature", {
        status: 401,
      });
    }

    //--------------------------------------------------------
    // Prevent Duplicate Rewards
    //--------------------------------------------------------

    const { data: existing } = await supabase
      .from("transactions")
      .select("id")
      .eq("external_transaction_id", tx)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        success: true,
        duplicate: true,
      });
    }

    //--------------------------------------------------------
    // Load Wallet
    //--------------------------------------------------------

    const { data: wallet } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", uid)
      .single();

    if (!wallet) {
      return new NextResponse("Wallet not found", {
        status: 404,
      });
    }

    //--------------------------------------------------------
    // Update Wallet
    //--------------------------------------------------------

    const newBalance =
      Number(wallet.balance) + reward;

    const lifetime =
      Number(wallet.lifetime_earnings) + reward;

    const { error: walletError } = await supabase
      .from("wallets")
      .update({
        balance: newBalance,
        lifetime_earnings: lifetime,
      })
      .eq("user_id", uid);

    if (walletError) {
      console.error(walletError);

      return new NextResponse(
        "Wallet update failed",
        {
          status: 500,
        }
      );
    }

    //--------------------------------------------------------
    // Create Transaction
    //--------------------------------------------------------

    const { error: transactionError } =
      await supabase
        .from("transactions")
        .insert({
          user_id: uid,
          amount: reward,
          type: "credit",
          source: "BitLabs",
          provider: "BitLabs",
          description:
            "Survey completed successfully",
          status: "completed",
          external_transaction_id: tx,
        });

    if (transactionError) {
      console.error(transactionError);

      return new NextResponse(
        "Transaction failed",
        {
          status: 500,
        }
      );
    }

    //--------------------------------------------------------
    // Create Notification
    //--------------------------------------------------------

    await supabase
      .from("notifications")
      .insert({
        user_id: uid,
        title: "Reward Received",
        message: `You earned $${reward.toFixed(
          2
        )} from BitLabs.`,
        type: "reward",
      });

    //--------------------------------------------------------
    // Success
    //--------------------------------------------------------

    return NextResponse.json({
      success: true,
      reward,
      usd,
    });
  } catch (err) {
    console.error(err);

    return new NextResponse(
      "Internal Server Error",
      {
        status: 500,
      }
    );
  }
}