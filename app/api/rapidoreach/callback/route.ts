import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";
import { reverseReward } from "@/lib/rewards/reversereward";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // -----------------------------------------
    // RapidoReach callback parameters
    // -----------------------------------------

    const cmd = searchParams.get("cmd");
    const userId = searchParams.get("userId");
    const endUserId = searchParams.get("endUserId");

    const amt = searchParams.get("amt");
    const currencyAmt = searchParams.get("currencyAmt");

    const offerInvitationId =
      searchParams.get("offerInvitationId");

    const transactionId =
      searchParams.get("transactionId");

    const status = searchParams.get("status");

    const txnHash =
      searchParams.get("txnHash");

    const offerHash =
      searchParams.get("offerHash");

    // -----------------------------------------
    // Basic validation
    // -----------------------------------------

    if (
      !transactionId ||
      !endUserId ||
      !txnHash ||
      !status
    ) {
      console.error(
        "RapidoReach callback missing parameters",
        {
          transactionId,
          endUserId,
          txnHash,
          status,
        }
      );

      return new NextResponse("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // RapidoReach transaction key
    // -----------------------------------------

    const transactionKey =
      process.env.RAPIDOREACH_TRANSACTION_KEY;

    if (!transactionKey) {
      console.error(
        "RAPIDOREACH_TRANSACTION_KEY is missing."
      );

      return new NextResponse("0", {
        status: 500,
      });
    }

    // -----------------------------------------
    // Verify RapidoReach transaction hash
    //
    // txnHash =
    // MD5(transactionId + TransactionKey)
    // -----------------------------------------

    const expectedHash = crypto
      .createHash("md5")
      .update(
        `${transactionId}${transactionKey}`
      )
      .digest("hex");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(expectedHash, "utf8"),
        Buffer.from(txnHash, "utf8")
      )
    ) {
      console.error(
        "RapidoReach transaction hash mismatch.",
        {
          transactionId,
        }
      );

      return new NextResponse("0", {
        status: 401,
      });
    }

    // -----------------------------------------
    // Make sure this is a completion
    // -----------------------------------------

    if (
      status !== "C" &&
      status !== "COMPLETE"
    ) {
      console.log(
        "RapidoReach non-complete callback:",
        {
          status,
          transactionId,
        }
      );

      // We acknowledge the callback without
      // giving a reward.
      return new NextResponse("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Find the InfoConnect user
    // -----------------------------------------

    const {
      data: infoUser,
      error: userError,
    } = await admin.auth.admin.getUserById(
      endUserId
    );

    if (userError || !infoUser.user) {
      console.error(
        "InfoConnect user not found:",
        endUserId,
        userError
      );

      return new NextResponse("0", {
        status: 404,
      });
    }

    // -----------------------------------------
    // Reward amount
    //
    // currencyAmt is the amount in the
    // virtual currency configured in
    // RapidoReach.
    // -----------------------------------------

    const reward = Number(currencyAmt);

    if (
      !Number.isFinite(reward) ||
      reward <= 0
    ) {
      console.error(
        "Invalid RapidoReach reward amount:",
        {
          currencyAmt,
          transactionId,
        }
      );

      return new NextResponse("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // Credit user
    // -----------------------------------------

    const result = await creditUser({
      supabase: admin,
      userId: endUserId,
      amount: reward,
      provider: "rapidoreach",
      transactionId,
      description:
        offerInvitationId
          ? `RapidoReach Survey Reward (${offerInvitationId})`
          : "RapidoReach Survey Reward",
    });

    console.log(
      "RapidoReach reward processed:",
      {
        userId: endUserId,
        transactionId,
        reward,
        duplicate: result.duplicate,
        status,
      }
    );

    // -----------------------------------------
    // Tell RapidoReach the callback succeeded
    // -----------------------------------------

    return new NextResponse("1", {
      status: 200,
    });
  } catch (error) {
    console.error(
      "RapidoReach callback error:",
      error
    );

    // Returning 0 tells RapidoReach that the
    // callback was not successfully processed
    // and may be retried.
    return new NextResponse("0", {
      status: 500,
    });
  }
}