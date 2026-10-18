import { NextRequest } from "next/server";
import crypto from "crypto";

import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";
import { reverseReward } from "@/lib/reverseReward";

const PROVIDER = "rapidoreach";

function md5(value: string): string {
  return crypto
    .createHash("md5")
    .update(value, "utf8")
    .digest("hex");
}

// -----------------------------------------
// RapidoReach sends back our Internal User ID
// with dashes stripped (they are not allowed
// in their userId).
//
// Convert 32-char hex back to a valid UUID:
//
// fb29d27a2896486e95d7c1e07a976650
// -> fb29d27a-2896-486e-95d7-c1e07a976650
// -----------------------------------------

function normalizeUuid(value: string): string {
  if (
    /^[0-9a-f]{32}$/i.test(value)
  ) {
    return [
      value.slice(0, 8),
      value.slice(8, 12),
      value.slice(12, 16),
      value.slice(16, 20),
      value.slice(20, 32),
    ].join("-");
  }

  return value;
}

function safeCompare(
  received: string,
  expected: string
): boolean {
  const receivedBuffer = Buffer.from(
    received.toLowerCase(),
    "utf8"
  );

  const expectedBuffer = Buffer.from(
    expected.toLowerCase(),
    "utf8"
  );

  if (
    receivedBuffer.length !==
    expectedBuffer.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    receivedBuffer,
    expectedBuffer
  );
}

export async function GET(
  request: NextRequest
) {
  try {
    const { searchParams } = new URL(
      request.url
    );

    // -----------------------------------------
    // Read RapidoReach callback parameters
    // -----------------------------------------

    const cmd =
      searchParams.get("cmd");

    const userId =
      searchParams.get("userId");

    const endUserId =
      searchParams.get("endUserId");

    const amt =
      searchParams.get("amt");

    const currencyAmt =
      searchParams.get("currencyAmt");

    const offerInvitationId =
      searchParams.get(
        "offerInvitationId"
      );

    const transactionId =
      searchParams.get(
        "transactionId"
      );

    const status =
      searchParams.get("status");

    const offerHash =
      searchParams.get(
        "offerHash"
      );

    const txnHash =
      searchParams.get(
        "txnHash"
      );

    const currencyName =
      searchParams.get(
        "currencyName"
      );

    const offerType =
      searchParams.get(
        "offerType"
      );

    const deviceType =
      searchParams.get(
        "deviceType"
      );

    const integrationMethod =
      searchParams.get(
        "intergrationMethod"
      );

    // -----------------------------------------
    // Log callback
    // -----------------------------------------

    console.log(
      "RapidoReach callback received:",
      {
        cmd,
        userId,
        endUserId,
        amt,
        currencyAmt,
        offerInvitationId,
        transactionId,
        status,
        offerHash,
        txnHash,
        currencyName,
        offerType,
        deviceType,
        integrationMethod,
      }
    );

    // -----------------------------------------
    // Environment variables
    // -----------------------------------------

    const appKey =
      process.env.RAPIDOREACH_APP_KEY;

    const appSecret =
      process.env.RAPIDOREACH_TRANSACTION_KEY;

    if (!appKey) {
      console.error(
        "RAPIDOREACH_APP_KEY is missing."
      );

      return new Response("0", {
        status: 500,
      });
    }

    if (!appSecret) {
      console.error(
        "RAPIDOREACH_TRANSACTION_KEY is missing."
      );

      return new Response("0", {
        status: 500,
      });
    }

    // -----------------------------------------
    // Required callback parameters
    // -----------------------------------------

    if (
      !transactionId ||
      !endUserId ||
      !txnHash ||
      !offerHash
    ) {
      console.error(
        "RapidoReach callback is missing required parameters.",
        {
          transactionId,
          endUserId,
          hasTxnHash: Boolean(txnHash),
          hasOfferHash: Boolean(
            offerHash
          ),
        }
      );

      return new Response("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // Verify offerHash
    //
    // RapidoReach:
    //
    // offerHash =
    // MD5(transactionId + AppKey)
    // -----------------------------------------

    const expectedOfferHash =
      md5(
        `${transactionId}${appKey}`
      );

    if (
      !safeCompare(
        offerHash,
        expectedOfferHash
      )
    ) {
      console.error(
        "RapidoReach offerHash mismatch.",
        {
          transactionId,
          expectedOfferHash,
          receivedOfferHash:
            offerHash,
        }
      );

      return new Response("0", {
        status: 401,
      });
    }

    // -----------------------------------------
    // Verify txnHash
    //
    // RapidoReach:
    //
    // txnHash =
    // MD5(transactionId + AppSecret)
    // -----------------------------------------

    const expectedTxnHash =
      md5(
        `${transactionId}${appSecret}`
      );

    if (
      !safeCompare(
        txnHash,
        expectedTxnHash
      )
    ) {
      console.error(
        "RapidoReach txnHash mismatch.",
        {
          transactionId,
          expectedTxnHash,
          receivedTxnHash:
            txnHash,
        }
      );

      return new Response("0", {
        status: 401,
      });
    }

    // -----------------------------------------
    // Identify callback status
    // -----------------------------------------

    const normalizedStatus =
      (status || cmd || "")
        .trim()
        .toUpperCase();

    // -----------------------------------------
    // Reversal / reconciliation
    //
    // RapidoReach documents R as a possible
    // reconciliation/reversal status.
    // -----------------------------------------

    if (
      normalizedStatus === "R" ||
      cmd?.toUpperCase() === "R"
    ) {
      console.log(
        "RapidoReach reversal received:",
        {
          transactionId,
          endUserId,
        }
      );

      try {
        await reverseReward({
          supabase: admin,
          transactionId,
          provider: PROVIDER,
        });
      } catch (error) {
        console.error(
          "RapidoReach reversal failed:",
          error
        );

        return new Response("0", {
          status: 500,
        });
      }

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Reward amount
    //
    // currencyAmt is the virtual currency
    // amount configured for your application.
    // -----------------------------------------

    const reward =
      Number(currencyAmt);

    if (!Number.isFinite(reward)) {
      console.error(
        "RapidoReach currencyAmt is invalid:",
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
    // Screenout / overquota
    //
    // F = screenout / termination
    // P = overquota
    //
    // If RapidoReach sends a positive
    // currencyAmt for these, reward it.
    // If zero, simply acknowledge it.
    // -----------------------------------------

    if (
      normalizedStatus === "F" ||
      normalizedStatus === "P"
    ) {
      console.log(
        "RapidoReach non-complete callback:",
        {
          status: normalizedStatus,
          transactionId,
          endUserId,
          reward,
        }
      );

      if (reward <= 0) {
        return new Response("1", {
          status: 200,
        });
      }

      // Continue below so a configured
      // screenout reward can be credited.
    }

    // -----------------------------------------
    // Only C is a normal completion.
    // -----------------------------------------

    const isComplete =
      normalizedStatus === "C" ||
      normalizedStatus === "COMPLETE";

    const isScreenout =
      normalizedStatus === "F";

    const isOverquota =
      normalizedStatus === "P";

    if (
      !isComplete &&
      !isScreenout &&
      !isOverquota
    ) {
      console.log(
        "RapidoReach callback acknowledged without reward:",
        {
          status: normalizedStatus,
          transactionId,
        }
      );

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Zero reward
    // -----------------------------------------

    if (reward === 0) {
      console.log(
        "RapidoReach zero-value callback acknowledged:",
        {
          transactionId,
          endUserId,
          status: normalizedStatus,
        }
      );

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Find OPINIX user
    //
    // endUserId comes back WITHOUT dashes because
    // RapidoReach does not allow "-" in user IDs.
    // Restore UUID format before lookup.
    // -----------------------------------------

    const supabaseUserId =
      normalizeUuid(endUserId);

    const {
      data: infoUser,
      error: userError,
    } =
      await admin.auth.admin.getUserById(
        supabaseUserId
      );

    if (
      userError ||
      !infoUser.user
    ) {
      console.error(
        "OPINIX user not found:",
        {
          endUserId,
          supabaseUserId,
          userError,
        }
      );

      return new Response("0", {
        status: 404,
      });
    }

    // -----------------------------------------
    // Description
    // -----------------------------------------

    let description =
      "RapidoReach Survey Reward";

    if (isScreenout) {
      description =
        "RapidoReach Screenout Reward";
    } else if (isOverquota) {
      description =
        "RapidoReach Overquota Reward";
    } else if (
      offerInvitationId
    ) {
      description =
        `RapidoReach Survey Reward (${offerInvitationId})`;
    }

    // -----------------------------------------
    // Credit wallet
    // -----------------------------------------

    const result =
      await creditUser({
        supabase: admin,
        userId: infoUser.user.id,
        amount: reward,
        provider: PROVIDER,
        transactionId,
        description,
      });

    // -----------------------------------------
    // Log successful processing
    // -----------------------------------------

    console.log(
      "RapidoReach reward processed:",
      {
        userId: endUserId,
        transactionId,
        reward,
        duplicate:
          result.duplicate,
        status: normalizedStatus,
      }
    );

    // -----------------------------------------
    // Tell RapidoReach success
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
