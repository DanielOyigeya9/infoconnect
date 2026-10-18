import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";
import { creditUser } from "@/lib/rewards";
import {
  SEGMENTS,
  pickWeightedSegmentIndex,
  computeNewStreak,
  computeReward,
  utcDayString,
} from "@/lib/engagement";

// --------------------------------------------------
// POST /api/engagement/spin
//
// The winning slice, the streak and the reward are
// ALL decided here on the server. The client cannot
// influence the outcome, so the wheel can't be
// cheated. One free spin per UTC day.
// --------------------------------------------------

export async function POST() {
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

    const userId = user.id;
    const today = utcDayString();

    // ------------------------------------------
    // Load current engagement state
    // ------------------------------------------

    const { data: engagement, error: loadError } =
      await admin
        .from("user_engagement")
        .select(
          "current_streak, longest_streak, last_spin_date, total_spins"
        )
        .eq("user_id", userId)
        .maybeSingle();

    if (loadError) {
      console.error("SPIN - load engagement:", loadError);

      return NextResponse.json(
        { error: "Unable to start your spin." },
        { status: 500 }
      );
    }

    const lastSpinDate =
      engagement?.last_spin_date ?? null;

    // ------------------------------------------
    // Daily gate — one spin per UTC day
    // ------------------------------------------

    if (lastSpinDate === today) {
      return NextResponse.json(
        { error: "You've already spun today. Come back tomorrow!" },
        { status: 400 }
      );
    }

    const currentStreak =
      engagement?.current_streak ?? 0;

    // ------------------------------------------
    // Decide outcome server-side
    // ------------------------------------------

    const segmentIndex =
      pickWeightedSegmentIndex();

    const newStreak = computeNewStreak(
      currentStreak,
      lastSpinDate,
      today
    );

    const reward = computeReward(
      SEGMENTS[segmentIndex].value,
      newStreak
    );

    // ------------------------------------------
    // Credit the wallet. Uses a per-day unique
    // external id so creditUser's own duplicate
    // guard is a second layer of protection.
    // ------------------------------------------

    const result = await creditUser({
      supabase: admin,
      userId,
      amount: reward.final,
      provider: "daily_spin",
      transactionId: `spin:${today}:${userId}`,
      description:
        newStreak > 1
          ? `Daily Spin • ${newStreak}-day streak (x${reward.multiplier})`
          : "Daily Spin Reward",
    });

    if (result.duplicate) {
      return NextResponse.json(
        { error: "You've already spun today. Come back tomorrow!" },
        { status: 400 }
      );
    }

    // ------------------------------------------
    // Persist engagement state
    // ------------------------------------------

    const newLongest = Math.max(
      engagement?.longest_streak ?? 0,
      newStreak
    );

    const { error: upsertError } = await admin
      .from("user_engagement")
      .upsert(
        {
          user_id: userId,
          current_streak: newStreak,
          longest_streak: newLongest,
          last_spin_date: today,
          total_spins: (engagement?.total_spins ?? 0) + 1,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (upsertError) {
      // Reward already landed — log so state can be
      // reconciled, but still tell the client it won.
      console.error(
        "SPIN - persist engagement:",
        upsertError
      );
    }

    return NextResponse.json({
      success: true,
      segmentIndex,
      base: reward.base,
      multiplier: reward.multiplier,
      amount: reward.final,
      currentStreak: newStreak,
      longestStreak: newLongest,
      streakIncreased: newStreak > currentStreak,
    });
  } catch (error) {
    console.error("SPIN ERROR:", error);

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
