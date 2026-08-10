import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";
import { reverseReward } from "@/lib/reverseReward";

/**
 * Convert a normal Base64 HMAC result into
 * TheoremReach's URL-safe Base64 format.
 */
function toTheoremReachBase64(base64: string) {
  return base64
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "")
    .replace(/\n/g, "");
}

/**
 * Generate the TheoremReach HMAC-SHA1 signature.
 *
 * TheoremReach signs the callback URL BEFORE the hash
 * parameter is added.
 */
function generateTheoremReachHash(
  secret: string,
  url: string
) {
  const digest = crypto
    .createHmac("sha1", secret)
    .update(url, "utf8")
    .digest("base64");

  return toTheoremReachBase64(digest);
}

/**
 * Remove the hash parameter from the incoming URL.
 *
 * TheoremReach calculates the HMAC using the callback URL
 * without the hash parameter itself.
 */
function getUrlWithoutHash(request: NextRequest) {
  const rawUrl = request.url;

  // Hash is normally the final parameter.
  const hashAtEnd = rawUrl.replace(
    /([?&])hash=[^&]*$/,
    ""
  );

  if (hashAtEnd !== rawUrl) {
    return hashAtEnd;
  }

  // Fallback in case hash isn't the final parameter.
  return rawUrl.replace(
    /([?&])hash=[^&]*(&)?/,
    (match, separator, trailingAmpersand) => {
      if (separator === "?") {
        return trailingAmpersand ? "?" : "";
      }

      return trailingAmpersand ? "&" : "";
    }
  );
}

export async function GET(request: NextRequest) {
  try {
    //--------------------------------------------------
    // Read callback parameters
    //--------------------------------------------------

    const searchParams = request.nextUrl.searchParams;

    const reward = searchParams.get("reward");
    const currency = searchParams.get("currency");

    const userId = searchParams.get("user_id");
    const txId = searchParams.get("tx_id");

    const hash = searchParams.get("hash");

    const reversal =
      searchParams.get("reversal") === "true";

    const debug =
      searchParams.get("debug") === "true";

    const screenout =
      searchParams.get("screenout") === "1";

    const profiler =
      searchParams.get("profiler") === "1";

    const offer =
      searchParams.get("offer") === "true";

    const offerName =
      searchParams.get("offer_name");

    const offerId =
      searchParams.get("offer_id");

    const placementId =
      searchParams.get("placement_id");

    const router =
      searchParams.get("router") === "true";

    const ip =
      searchParams.get("ip");

    //--------------------------------------------------
    // Debug/Test callback
    //--------------------------------------------------
    //
    // TheoremReach specifically says that callbacks
    // containing debug=true must be completely ignored.
    //
    // We return 200 so TheoremReach knows the callback
    // was received, but we DO NOT credit anyone.
    //--------------------------------------------------

    if (debug) {
      console.log(
        "TheoremReach debug callback received. Ignoring reward."
      );

      return new NextResponse("OK", {
        status: 200,
      });
    }

    //--------------------------------------------------
    // Validate required parameters
    //--------------------------------------------------

    if (
      !userId ||
      !txId ||
      !reward ||
      !hash
    ) {
      console.error(
        "TheoremReach Callback: Missing required parameters",
        {
          userId,
          txId,
          reward,
          hasHash: Boolean(hash),
        }
      );

      return new NextResponse(
        "Missing Parameters",
        {
          status: 400,
        }
      );
    }

    //--------------------------------------------------
    // Validate reward amount
    //--------------------------------------------------

    const rewardAmount = Number(reward);

    if (
      !Number.isFinite(rewardAmount) ||
      rewardAmount <= 0
    ) {
      console.error(
        "TheoremReach Callback: Invalid reward",
        reward
      );

      return new NextResponse(
        "Invalid Reward",
        {
          status: 400,
        }
      );
    }

    //--------------------------------------------------
    // Get TheoremReach secret
    //--------------------------------------------------

    const secret =
      process.env.THEOREMREACH_SECRET;

    if (!secret) {
      console.error(
        "THEOREMREACH_SECRET is not configured"
      );

      return new NextResponse(
        "Server Configuration Error",
        {
          status: 500,
        }
      );
    }

    //--------------------------------------------------
    // Verify TheoremReach HMAC-SHA1 signature
    //--------------------------------------------------

    const urlWithoutHash =
      getUrlWithoutHash(request);

    const expectedHash =
      generateTheoremReachHash(
        secret,
        urlWithoutHash
      );

    //--------------------------------------------------
    // Timing-safe hash comparison
    //--------------------------------------------------

    const receivedHashBuffer =
      Buffer.from(hash, "utf8");

    const expectedHashBuffer =
      Buffer.from(expectedHash, "utf8");

    if (
      receivedHashBuffer.length !==
      expectedHashBuffer.length
    ) {
      console.error(
        "TheoremReach Callback: Invalid hash"
      );

      return new NextResponse(
        "Invalid Signature",
        {
          status: 403,
        }
      );
    }

    const validSignature =
      crypto.timingSafeEqual(
        receivedHashBuffer,
        expectedHashBuffer
      );

    if (!validSignature) {
      console.error(
        "TheoremReach Callback: Invalid hash",
        {
          userId,
          txId,
        }
      );

      return new NextResponse(
        "Invalid Signature",
        {
          status: 403,
        }
      );
    }

    //--------------------------------------------------
    // Log callback information
    //--------------------------------------------------

    console.log(
      "TheoremReach callback verified",
      {
        userId,
        txId,
        reward: rewardAmount,
        currency,
        reversal,
        screenout,
        profiler,
        offer,
        offerName,
        offerId,
        placementId,
        router,
        ip,
      }
    );

    //--------------------------------------------------
    // Handle reversal
    //--------------------------------------------------

    if (reversal) {
      console.log(
        "TheoremReach reversal received",
        {
          userId,
          txId,
        }
      );

      await reverseReward({
        supabase: admin,
        transactionId: txId,
        provider: "TheoremReach",
      });

      return new NextResponse("OK", {
        status: 200,
      });
    }

    //--------------------------------------------------
    // Credit normal reward
    //--------------------------------------------------

    await creditUser({
      supabase: admin,
      userId,
      amount: rewardAmount,
      provider: "TheoremReach",
      transactionId: txId,
      description: offer
        ? offerName
          ? `TheoremReach - ${offerName}`
          : "TheoremReach Offer Reward"
        : screenout
          ? "TheoremReach Survey Screenout Reward"
          : profiler
            ? "TheoremReach Profiler Reward"
            : "TheoremReach Survey Reward",
    });

    //--------------------------------------------------
    // Success
    //--------------------------------------------------

    return new NextResponse("OK", {
      status: 200,
    });

  } catch (error) {
    console.error(
      "TheoremReach Callback Error:",
      error
    );

    return new NextResponse(
      "ERROR",
      {
        status: 500,
      }
    );
  }
}