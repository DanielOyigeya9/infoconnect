import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    // -----------------------------------------
    // Create authenticated Supabase client
    // -----------------------------------------

    const supabase = await createClient();

    // -----------------------------------------
    // Get currently logged-in InfoConnect user
    // -----------------------------------------

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // -----------------------------------------
    // RapidoReach credentials
    // -----------------------------------------

    const appId = process.env.RAPIDOREACH_APP_ID;
    const appKey = process.env.RAPIDOREACH_APP_KEY;

    if (!appId || !appKey) {
      console.error(
        "RapidoReach environment variables are missing."
      );

      return NextResponse.json(
        {
          error: "RapidoReach is not configured.",
        },
        {
          status: 500,
        }
      );
    }

    // -----------------------------------------
    // Internal InfoConnect user ID
    // -----------------------------------------

    const internalUserId = user.id;

    // -----------------------------------------
    // Generate RapidoReach checksum
    //
    // MD5(userId + appId + appKey)
    // -----------------------------------------

    const checksum = crypto
      .createHash("md5")
      .update(
        `${internalUserId}-${appId}-${appKey}`
      )
      .digest("hex");

    // -----------------------------------------
    // Build RapidoReach user ID
    // -----------------------------------------

    const rapidoreachUserId =
      `${internalUserId}-${appId}-${checksum}`;

    // -----------------------------------------
    // Return only information needed by frontend
    // -----------------------------------------

    return NextResponse.json({
      userId: rapidoreachUserId,
    });
  } catch (error) {
    console.error(
      "RapidoReach user ID error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to generate RapidoReach user ID.",
      },
      {
        status: 500,
      }
    );
  }
}