import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";
import { reverseReward } from "@/lib/reverseReward";

export async function GET(request: NextRequest) {
  try {
    //--------------------------------------------------
    // Read callback parameters
    //--------------------------------------------------

    const searchParams = request.nextUrl.searchParams;

    const userId = searchParams.get("user_id");
    const reward = searchParams.get("reward");
    const status = searchParams.get("status");
    const transactionId = searchParams.get("transaction_id");
    const offerId = searchParams.get("offer_id");
    const offerName = searchParams.get("offer_name");
    const signature = searchParams.get("signature");

    //--------------------------------------------------
    // Validate required parameters
    //--------------------------------------------------

    if (
      !userId ||
      !reward ||
      !status ||
      !transactionId ||
      !signature
    ) {
      return new NextResponse("Missing Parameters", {
        status: 400,
      });
    }

    //--------------------------------------------------
    // Verify callback signature
    //--------------------------------------------------

    const secret = process.env.WANNADS_POSTBACK_SECRET!;

    const expectedSignature = crypto
      .createHash("md5")
      .update(
        `${userId}${transactionId}${reward}${secret}`
      )
      .digest("hex");

    if (expectedSignature !== signature) {
      console.error("Invalid Wannads Signature");

      return new NextResponse(
        "ERROR: Signature doesn't match",
        {
          status: 403,
        }
      );
    }

    //--------------------------------------------------
    // Reward amount
    //--------------------------------------------------

    const rewardAmount = Number(reward);

    if (Number.isNaN(rewardAmount)) {
      return new NextResponse("Invalid Reward", {
        status: 400,
      });
    }

        //--------------------------------------------------
    // Process reward
    //--------------------------------------------------

    if (status === "credited") {
      await creditUser({
        supabase: admin,
        userId,
        amount: rewardAmount,
        provider: "Wannads",
        transactionId,
        description: offerName
          ? `Wannads - ${offerName}`
          : "Wannads Survey Reward",
      });

      return new NextResponse("OK", {
        status: 200,
      });
    }

    //--------------------------------------------------
    // Process reversal
    //--------------------------------------------------

    if (status === "rejected") {
      await reverseReward({
        supabase: admin,
        transactionId,
        provider: "Wannads",
      });

      return new NextResponse("OK", {
        status: 200,
      });
    }

      //--------------------------------------------------
    // Unknown status
    //--------------------------------------------------

    return new NextResponse("OK", {
      status: 200,
    });

  } catch (error) {
    console.error("Wannads Callback Error:", error);

    return new NextResponse("ERROR", {
      status: 500,
    });
  }
}