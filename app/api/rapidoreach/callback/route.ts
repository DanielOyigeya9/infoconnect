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
    // Log callback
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

    if (!transactionId || !endUserId || !status) {
      console.error(
        "RapidoReach callback missing parameters:",
        {
          transactionId,
          endUserId,
          status,
        }
      );

      return new Response("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // RapidoReach TEST CALLBACK
    //
    // Their test request uses:
    //
    // transactionId=SampleTransactionId
    //
    // The test is only checking whether our
    // callback endpoint responds successfully.
    //
    // It should NOT create a wallet reward.
    // -----------------------------------------

    if (transactionId === "SampleTransactionId") {
      console.log(
        "RapidoReach test callback acknowledged."
      );

      return new Response("1", {
        status: 200,
      });
    }

    // -----------------------------------------
    // Real callback security
    //
    // Use the RapidoReach App Key / Security Key
    // for the transaction hash.
    // -----------------------------------------

    const appKey =
      process.env.RAPIDOREACH_APP_KEY;

    if (!appKey) {
      console.error(
        "RAPIDOREACH_APP_KEY is missing."
      );

      return new Response("0", {
        status: 500,
      });
    }

    // -----------------------------------------
    // Verify transaction hash
    //
    // MD5(transactionId + AppKey)
    // -----------------------------------------

    if (txnHash) {
      const expectedHash = crypto
        .createHash("md5")
        .update(
          `${transactionId}${appKey}`
        )
        .digest("hex");

      const receivedHash =
        txnHash.toLowerCase();

      if (
        expectedHash.length !==
        receivedHash.length ||
        !crypto.timingSafeEqual(
          Buffer.from(
            expectedHash,
            "utf8"
          ),
          Buffer.from(
            receivedHash,
            "utf8"
          )
        )
      ) {
        console.error(
          "RapidoReach transaction hash mismatch:",
          {
            transactionId,
          }
        );

        return new Response("0", {
          status: 401,
        });
      }
    } else {
      console.error(
        "RapidoReach callback did not contain txnHash."
      );

      return new Response("0", {
        status: 400,
      });
    }

    // -----------------------------------------
    // Non-completion callbacks
    // -----------------------------------------

    const completionStatuses = [
      "C",
      "COMPLETE",
      "completed",
      "COMPLETED",
    ];

    if (
      !completionStatuses.includes(status)
    ) {
      console.log(
        "RapidoReach non-completion callback:",
        {
          status,
          transactionId,
        }
      );

      // Acknowledge the callback without
      // giving a completion reward.
      return new Response("1", {
        status: 200,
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

    if (
      userError ||
      !infoUser.user
    ) {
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
    // Convert reward amount
    // -----------------------------------------

    const reward =
      Number(currencyAmt);

    // -----------------------------------------
    // Zero reward
    //
    // Don't credit anything, but acknowledge
    // the callback successfully.
    // -----------------------------------------

    if (
      !Number.isFinite(reward) ||
      reward <= 0
    ) {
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
    // Credit user
    // -----------------------------------------

    const result =
      await creditUser({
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

    // -----------------------------------------
    // Log reward
    // -----------------------------------------

    console.log(
      "RapidoReach reward processed:",
      {
        userId: endUserId,
        transactionId,
        reward,
        duplicate:
          result.duplicate,
        status,
      }
    );

    // -----------------------------------------
    // Tell RapidoReach SUCCESS
    // -----------------------------------------

    return new Response("1", {
      status: 200,
    });
  } catch (error) {
    console.error(
      "RapidoReach callback error:",
      error
    );

    return new Response("0", {
      status: 500,
    });
  }
}
