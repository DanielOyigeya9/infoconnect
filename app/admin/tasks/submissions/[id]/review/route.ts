import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(
        new URL(
          "/login",
          request.url
        )
      );
    }

    const { data: profile } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const formData =
      await request.formData();

    const action =
      String(
        formData.get("action") || ""
      ).toLowerCase();

    if (
      action !== "approve" &&
      action !== "decline"
    ) {
      return NextResponse.json(
        { error: "Invalid review action." },
        { status: 400 }
      );
    }

    const newStatus =
      action === "approve"
        ? "approved"
        : "declined";

    const now =
      new Date().toISOString();

    const { data: submission, error } =
      await supabase
        .from("task_submissions")
        .select(`
          id,
          task_id,
          user_id,
          attempt_id,
          status
        `)
        .eq("id", id)
        .maybeSingle();

    if (error) {
      console.error(
        "Submission lookup error:",
        error
      );

      return NextResponse.json(
        {
          error:
            "Unable to load submission.",
        },
        { status: 500 }
      );
    }

    if (!submission) {
      return NextResponse.json(
        {
          error:
            "Submission not found.",
        },
        { status: 404 }
      );
    }

    if (
      submission.status !==
      "pending"
    ) {
      return NextResponse.json(
        {
          error:
            "This submission has already been reviewed.",
        },
        { status: 400 }
      );
    }

    /*
     * Approve/decline the submission.
     */
    const {
      error: updateError,
    } = await supabase
      .from("task_submissions")
      .update({
        status: newStatus,
        reviewed_at: now,
        reviewed_by: user.id,
      })
      .eq("id", id)
      .eq("status", "pending");

    if (updateError) {
      console.error(
        "Submission review error:",
        updateError
      );

      return NextResponse.json(
        {
          error:
            "Unable to review submission.",
        },
        { status: 500 }
      );
    }

    /*
     * The attempt remains historical.
     *
     * A declined submission means the participant
     * can create a new attempt.
     *
     * An approved submission permanently blocks
     * another successful completion.
     */
    if (
      newStatus === "declined"
    ) {
      await supabase
        .from("task_attempts")
        .update({
          status: "cancelled",
        })
        .eq(
          "id",
          submission.attempt_id
        );
    }

    /*
     * IMPORTANT:
     * Wallet credit is NOT done here yet.
     *
     * We need to connect this to your EXISTING
     * Opinix wallet/transaction system instead
     * of guessing its table/RPC.
     */

    return NextResponse.redirect(
      new URL(
        "/admin/tasks/submissions",
        request.url
      )
    );
  } catch (error) {
    console.error(
      "REVIEW TASK ERROR:",
      error
    );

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