import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const { responseId } = await req.json();

    if (!responseId) {
      return NextResponse.json(
        {
          error: "Missing responseId",
        },
        {
          status: 400,
        }
      );
    }

    // Make sure the response belongs to this user
    const { data: response, error } = await supabase
      .from("survey_responses")
      .select("*")
      .eq("id", responseId)
      .eq("user_id", user.id)
      .single();

    if (error || !response) {
      return NextResponse.json(
        {
          error: "Survey response not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Execute PostgreSQL reward engine
    const { error: rewardError } = await supabase.rpc(
      "reward_engine",
      {
        p_response_id: responseId,
      }
    );

    if (rewardError) {
      console.error(rewardError);

      return NextResponse.json(
        {
          error: rewardError.message,
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
}