import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";
import {
  multiplierForStreak,
  msUntilNextUtcDay,
  utcDayString,
  computeNewStreak,
} from "@/lib/engagement";

// --------------------------------------------------
// GET /api/engagement/status
// Returns the current user's streak + spin state.
// Read-only, safe to poll.
// --------------------------------------------------

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const { data, error } = await admin
      .from("user_engagement")
      .select(
        "current_streak, longest_streak, last_spin_date, total_spins"
      )
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("ENGAGEMENT STATUS - read:", error);

      return NextResponse.json(
        { error: "Unable to load your streak." },
        { status: 500 }
      );
    }

    const today = utcDayString();

    const lastSpinDate =
      data?.last_spin_date ?? null;

    const currentStreak =
      data?.current_streak ?? 0;

    const canSpinToday =
      lastSpinDate !== today;

    // The multiplier the user would earn on their
    // next spin (their streak if they spin today).
    const projectedStreak = canSpinToday
      ? computeNewStreak(currentStreak, lastSpinDate, today)
      : currentStreak;

    return NextResponse.json({
      currentStreak,
      longestStreak: data?.longest_streak ?? 0,
      totalSpins: data?.total_spins ?? 0,
      lastSpinDate,
      canSpinToday,
      nextSpinInMs: canSpinToday
        ? 0
        : msUntilNextUtcDay(),
      currentMultiplier: multiplierForStreak(
        Math.max(currentStreak, 1)
      ),
      nextMultiplier: multiplierForStreak(
        Math.max(projectedStreak, 1)
      ),
    });
  } catch (error) {
    console.error("ENGAGEMENT STATUS ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error.",
      },
      { status: 500 }
    );
  }
}
