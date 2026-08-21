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

    const appId =
      process.env.RAPIDOREACH_APP_ID;

    const appKey =
      process.env.RAPIDOREACH_APP_KEY;

    if (!appId || !appKey) {
      console.error(
        "RapidoReach App ID or App Key is missing."
      );

      return NextResponse.json(
        {
          error:
            "RapidoReach is not configured.",
        },
        {
          status: 500,
        }
      );
    }

    // -----------------------------------------
    // Internal User ID
    //
    // RapidoReach does NOT allow "-" in the
    // Internal User ID.
    //
    // Supabase UUID:
    //
    // 33126050-5e76-46d3-9c45-d714d304e8a5
    //
    // becomes:
    //
    // 331260505e7646d39c45d714d304e8a5
    // -----------------------------------------

    const internalUserId =
      user.id.replace(/-/g, "");

    // -----------------------------------------
    // Generate RapidoReach checksum
    //
    // IMPORTANT:
    //
    // The Internal User ID itself has NO dashes.
    //
    // But the checksum input DOES use dashes:
    //
    // InternalUserId-AppId-AppKey
    //
    // MD5 of that exact string.
    // -----------------------------------------

    const checksum = crypto
      .createHash("md5")
      .update(
        `${internalUserId}-${appId}-${appKey}`,
        "utf8"
      )
      .digest("hex");

    // -----------------------------------------
    // Build final RapidoReach User ID
    //
    // InternalUserId-AppId-Checksum
    // -----------------------------------------

    const rapidoreachUserId =
      `${internalUserId}-${appId}-${checksum}`;

    // -----------------------------------------
    // Debug information
    //
    // NEVER log the App Key or checksum input.
    // -----------------------------------------

    console.log(
      "RapidoReach User ID generated:",
      {
        internalUserId,
        appId,
        userIdLength:
          rapidoreachUserId.length,
      }
    );

    // -----------------------------------------
    // Return UID to frontend
    // -----------------------------------------

    return NextResponse.json({
      userId: rapidoreachUserId,
    });
  } catch (error) {
    console.error(
      "RapidoReach User ID error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to generate RapidoReach user ID.",
      },
      {
        status: 500,
      }
    );
  }
}
