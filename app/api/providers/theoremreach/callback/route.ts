import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";
import { reverseReward } from "@/lib/reverseReward";

const PROVIDER = "TheoremReach";

/**
 * Generate the TheoremReach HMAC-SHA1 signature.
 *
 * TheoremReach:
 * 1. HMAC-SHA1 signs the callback URL
 * 2. Result is Base64 encoded
 * 3. "+" becomes "-"
 * 4. "/" becomes "_"
 * 5. "=" is removed
 */
function generateTheoremReachHash(
  url: string,
  secret: string
): string {
  const digest = crypto
    .createHmac("sha1", secret)
    .update(url, "utf8")
    .digest("base64");

  return digest
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

/**
 * Remove the hash parameter from the callback URL.
 *
 * TheoremReach normally appends hash as the final parameter:
 *
 * ?reward=1&currency=1&user_id=123&tx_id=abc&hash=...
 *
 * We remove only the hash portion so the URL that is
 * verified is the URL that existed before the hash was added.
 */
function getUrlWithoutHash(url: string): string {
  const hashMarker = "&hash=";
  const hashIndex = url.indexOf(hashMarker);

  if (hashIndex !== -1) {
    return url.substring(0, hashIndex);
  }

  const firstHashMarker = "?hash=";
  const firstHashIndex = url.indexOf(firstHashMarker);

  if (firstHashIndex !== -1) {
    return url.substring(0, firstHashIndex);
  }

  return url;
}

/**
 * Safely parse a number.
 */
function parseNumber(
  value: string | null
): number | null {
  if (value === null || value.trim() === "") {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return parsed;
}

/**
 * Compare signatures safely.
 */
function signaturesMatch(
  received: string,
  expected: string
): boolean {
  const receivedBuffer = Buffer.from(
    received,
    "utf8"
  );

  const expectedBuffer = Buffer.from(
    expected,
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
    //--------------------------------------------------
    // Environment
    //--------------------------------------------------

    const secret =
      process.env.THEOREMREACH_SECRET;

    if (!secret) {
      console.error(
        "TheoremReach callback: THEOREMREACH_SECRET is not configured."
      );

      return new NextResponse(
        "Server Configuration Error",
        {
          status: 500,
        }
      );
    }

    //--------------------------------------------------
    // Read callback parameters
    //--------------------------------------------------

    const searchParams =
      request.nextUrl.searchParams;

    const userId =
      searchParams.get("user_id");

    const reward =
      searchParams.get("reward");

    const currency =
      searchParams.get("currency");

    const transactionId =
      searchParams.get("tx_id");

    const hash =
      searchParams.get("hash");

    const reversal =
      searchParams.get("reversal");

    const debug =
      searchParams.get("debug");

    const screenout =
      searchParams.get("screenout");

    const profiler =
      searchParams.get("profiler");

    const offer =
      searchParams.get("offer");

    const offerName =
      searchParams.get("offer_name");

    const offerId =
      searchParams.get("offer_id");

    const placementId =
      searchParams.get("placement_id");

    const ip =
      searchParams.get("ip");

    const router =
      searchParams.get("router");

    const totalPayment =
      searchParams.get("total_payment");

    //--------------------------------------------------
    // Ignore debug callbacks
    //--------------------------------------------------

    if (debug === "true") {
      console.log(
        "TheoremReach debug callback received."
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
      !transactionId ||
      !hash
    ) {
      console.error(
        "TheoremReach callback: missing required parameters.",
        {
          userId,
          transactionId,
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
    // Verify TheoremReach signature
    //--------------------------------------------------

    const callbackUrl =
      request.url;

    const urlWithoutHash =
      getUrlWithoutHash(callbackUrl);

    const expectedHash =
      generateTheoremReachHash(
        urlWithoutHash,
        secret
      );

    if (
      !signaturesMatch(
        hash,
        expectedHash
      )
    ) {
      console.error(
        "TheoremReach callback: invalid signature."
      );

      return new NextResponse(
        "Invalid Signature",
        {
          status: 403,
        }
      );
    }

    //--------------------------------------------------
    // Handle reversal
    //--------------------------------------------------

    if (reversal === "true") {
      console.log(
        "TheoremReach reward reversal received.",
        {
          userId,
          transactionId,
          offerId,
          offerName,
        }
      );

      await reverseReward({
        supabase: admin,
        transactionId,
        provider: PROVIDER,
      });

      return new NextResponse("OK", {
        status: 200,
      });
    }

    //--------------------------------------------------
    // Determine USD reward
    //--------------------------------------------------

    /*
     * TheoremReach sends:
     *
     * reward:
     *     amount in your app's currency
     *
     * currency:
     *     amount in USD being paid for the transaction
     *
     * Our current InfoConnect wallet uses dollar
     * amounts, so currency is used for the wallet credit.
     */

    const rewardInUsd =
      parseNumber(currency);

    if (
      rewardInUsd === null ||
      rewardInUsd < 0
    ) {
      console.error(
        "TheoremReach callback: invalid currency value.",
        {
          currency,
          reward,
          transactionId,
        }
      );

      return new NextResponse(
        "Invalid Reward",
        {
          status: 400,
        }
      );
    }

    //--------------------------------------------------
    // Zero reward
    //--------------------------------------------------

    if (rewardInUsd === 0) {
      console.log(
        "TheoremReach callback: zero reward.",
        {
          userId,
          transactionId,
          reward,
          currency,
        }
      );

      return new NextResponse("OK", {
        status: 200,
      });
    }

    //--------------------------------------------------
    // Transaction description
    //--------------------------------------------------

    let description =
      "TheoremReach Survey Reward";

    if (
      offer === "true" &&
      offerName
    ) {
      description =
        `TheoremReach Offer - ${offerName}`;
    } else if (offerName) {
      description =
        `TheoremReach - ${offerName}`;
    } else if (
      screenout === "1"
    ) {
      description =
        "TheoremReach Partial Survey Reward";
    } else if (
      profiler === "1"
    ) {
      description =
        "TheoremReach Profiler Reward";
    }

    //--------------------------------------------------
    // Log callback information
    //--------------------------------------------------

    console.log(
      "TheoremReach reward callback received.",
      {
        userId,
        transactionId,
        rewardAppCurrency: reward,
        rewardUsd: rewardInUsd,
        screenout,
        profiler,
        offer,
        offerName,
        offerId,
        placementId,
        router,
        totalPayment,
        ip,
      }
    );

    //--------------------------------------------------
    // Credit wallet
    //--------------------------------------------------

    const result =
      await creditUser({
        supabase: admin,
        userId,
        amount: rewardInUsd,
        provider: PROVIDER,
        transactionId,
        description,
      });

    //--------------------------------------------------
    // Duplicate callback
    //--------------------------------------------------

    if (result.duplicate) {
      console.log(
        "TheoremReach duplicate transaction ignored.",
        {
          userId,
          transactionId,
        }
      );
    } else {
      console.log(
        "TheoremReach reward credited successfully.",
        {
          userId,
          transactionId,
          amount: rewardInUsd,
        }
      );
    }

    //--------------------------------------------------
    // Success
    //--------------------------------------------------

    return new NextResponse("OK", {
      status: 200,
    });
  } catch (error) {
    console.error(
      "TheoremReach callback error:",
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