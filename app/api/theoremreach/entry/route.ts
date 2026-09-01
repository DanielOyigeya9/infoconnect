import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import crypto from "crypto";

export async function GET() {
  try {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },

          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(
                ({ name, value, options }) => {
                  cookieStore.set(
                    name,
                    value,
                    options
                  );
                }
              );
            } catch {
              /*
               * This can happen in Server Components
               * where cookies cannot be written.
               */
            }
          },
        },
      }
    );

    /*
     * Get the currently authenticated
     * InfoConnect participant.
     */
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error(
        "Supabase auth error:",
        userError
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify your account.",
        },
        { status: 401 }
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          error:
            "You must be logged in to access surveys.",
        },
        { status: 401 }
      );
    }

    /*
     * This is the real InfoConnect/Supabase
     * participant UUID.
     */
    const userId = user.id;

    /*
     * Every TheoremReach session needs its
     * own unique transaction ID.
     */
    const transactionId =
      crypto.randomUUID();

    const apiKey =
      process.env.THEOREMREACH_API_KEY;

    if (!apiKey) {
      console.error(
        "THEOREMREACH_API_KEY is missing."
      );

      return NextResponse.json(
        {
          error:
            "TheoremReach is not configured.",
        },
        { status: 500 }
      );
    }

    /*
     * Build TheoremReach entry URL.
     */
    const params = new URLSearchParams({
      api_key: apiKey,
      user_id: userId,
      transaction_id: transactionId,
    });

    const iframeUrl =
      `https://theoremreach.com/respondent_entry/direct?${params.toString()}`;

    console.log(
      "TheoremReach session created:",
      {
        userId,
        transactionId,
      }
    );

    return NextResponse.json({
      iframeUrl,
      userId,
      transactionId,
    });
  } catch (error) {
    console.error(
      "TheoremReach entry route error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to create TheoremReach session.",
      },
      { status: 500 }
    );
  }
}