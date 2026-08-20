import { NextRequest } from "next/server";
import crypto from "crypto";

import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";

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
    // Log callback for debugging
    // -----------------------------------------

    console.log("RapidoReach callback received:", {
      cmd,
      userId,
      endUserId,
      amt,
      currencyAmt,
      offerInvitationId,
      transactionId,
      status,
      txnHash,
      offerHash,
    });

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
        "RapidoReach callback missing required parameters:",
        {
          transactionId,
          endUserId,
          txnHash,
          status,
        }
      );

      return new Response("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // RapidoReach Transaction Key
    // -----------------------------------------

    const transactionKey =
      process.env.RAPIDOREACH_TRANSACTION_KEY;

    if (!transactionKey) {
      console.error(
        "RAPIDOREACH_TRANSACTION_KEY is missing."
      );

      return new Response("0", {
        status: 500,
      });
    }

    // -----------------------------------------
    // Verify transaction hash
    //
    // RapidoReach:
    //
    // MD5(transactionId + TransactionKey)
    // -----------------------------------------

    const expectedTxnHash = crypto
      .createHash("md5")
      .update(`${transactionId}${transactionKey}`)
      .digest("hex");

    const receivedHash = txnHash.toLowerCase();

    if (
      expectedTxnHash.length !== receivedHash.length ||
      !crypto.timingSafeEqual(
        Buffer.from(expectedTxnHash, "utf8"),
        Buffer.from(receivedHash, "utf8")
      )
    ) {
      console.error(
        "RapidoReach transaction hash mismatch:",
        {
          transactionId,
          expectedHash: expectedTxnHash,
          receivedHash,
        }
      );

      return new Response("0", {
        status: 401,
      });
    }

    // -----------------------------------------
    // Test callback
    //
    // RapidoReach's test callback may send:
    //
    // currencyAmt=0.00
    //
    // We acknowledge the callback but do not
    // create a reward.
    // -----------------------------------------

    const reward = Number(currencyAmt);

    if (
      currencyAmt === "0" ||
      currencyAmt === "0.00" ||
      currencyAmt === "0.0" ||
      reward === 0
    ) {
      console.log(
        "RapidoReach test/zero-value callback acknowledged:",
        {
          transactionId,
          endUserId,
          status,
        }
      );

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Handle non-completion callbacks
    //
    // Examples:
    // TERMINATION
    // QUOTAFULL
    // F
    // P
    //
    // We acknowledge them without creating
    // a normal survey completion reward.
    // -----------------------------------------

    const completionStatuses = [
      "C",
      "COMPLETE",
      "completed",
      "COMPLETED",
    ];

    if (!completionStatuses.includes(status)) {
      console.log(
        "RapidoReach non-completion callback:",
        {
          status,
          transactionId,
          endUserId,
          currencyAmt,
        }
      );

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Validate reward amount
    // -----------------------------------------

    if (
      !Number.isFinite(reward) ||
      reward < 0
    ) {
      console.error(
        "Invalid RapidoReach reward amount:",
        {
          currencyAmt,
          transactionId,
        }
      );

      return new Response("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // Find InfoConnect user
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
        {
          endUserId,
          userError,
        }
      );

      return new Response("0", {
        status: 404,
      });
    }

    // -----------------------------------------
    // Make sure reward is actually positive
    // -----------------------------------------

    if (reward <= 0) {
      console.log(
        "RapidoReach callback has no reward:",
        {
          transactionId,
          currencyAmt,
        }
      );

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Credit InfoConnect user
    // -----------------------------------------

    const result = await creditUser({
      supabase: admin,
      userId: endUserId,
      amount: reward,
      provider: "rapidoreach",
      transactionId,
      description: offerInvitationId
        ? `RapidoReach Survey Reward (${offerInvitationId})`
        : "RapidoReach Survey Reward",
    });

    // -----------------------------------------
    // Log result
    // -----------------------------------------

    console.log(
      "RapidoReach reward processed successfully:",
      {
        userId: endUserId,
        transactionId,
        reward,
        duplicate: result.duplicate,
        status,
      }
    );

    // -----------------------------------------
    // Tell RapidoReach callback succeeded
    // -----------------------------------------

    return new Response("1", {
      status: 200,
    });
  } catch (error) {
    console.error(
      "RapidoReach callback unexpected error:",
      error
    );

    return new Response("0", {
      status: 500,
    });
  }
}
