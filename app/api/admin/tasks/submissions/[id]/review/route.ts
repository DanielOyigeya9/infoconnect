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
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          error: "You must be logged in.",
        },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      console.error(
        "Review profile error:",
        profileError
      );

      return NextResponse.json(
        {
          error: "Unable to verify admin access.",
        },
        { status: 500 }
      );
    }

    if (profile?.role !== "admin") {
      return NextResponse.json(
        {
          error: "Admin access required.",
        },
        { status: 403 }
      );
    }

    const formData =
      await request.formData();

    const action = String(
      formData.get("action") || ""
    );

    // ----------------------------------------------------
    // APPROVE
    // ----------------------------------------------------

    if (action === "approve") {
      const {
        data,
        error,
      } = await supabase.rpc(
        "approve_task_submission",
        {
          p_submission_id: id,
        }
      );

      if (error) {
        console.error(
          "Approve task RPC error:",
          error
        );

        return NextResponse.json(
          {
            error:
              error.message ||
              "Unable to approve task.",
          },
          { status: 400 }
        );
      }

      console.log(
        "Task approved:",
        data
      );

      return NextResponse.redirect(
        new URL(
          "/admin/tasks/submissions",
          request.url
        )
      );
    }

    // ----------------------------------------------------
    // DECLINE
    // ----------------------------------------------------

    if (action === "decline") {
      const { data: submission, error } =
        await supabase
          .from("task_submissions")
          .select(`
            id,
            user_id,
            attempt_id,
            status
          `)
          .eq("id", id)
          .maybeSingle();

      if (error || !submission) {
        return NextResponse.json(
          {
            error:
              "Submission not found.",
          },
          { status: 404 }
        );
      }

      if (submission.status !== "pending") {
        return NextResponse.json(
          {
            error:
              "This submission has already been reviewed.",
          },
          { status: 400 }
        );
      }

      const { error: updateError } =
        await supabase
          .from("task_submissions")
          .update({
            status: "declined",
            reviewed_at:
              new Date().toISOString(),
            reviewed_by: user.id,
          })
          .eq("id", id)
          .eq("status", "pending");

      if (updateError) {
        console.error(
          "Decline submission error:",
          updateError
        );

        return NextResponse.json(
          {
            error:
              "Unable to decline submission.",
          },
          { status: 500 }
        );
      }

      // Make the previous attempt available for retry.
      const {
        error: attemptError,
      } = await supabase
        .from("task_attempts")
        .update({
          status: "cancelled",
        })
        .eq(
          "id",
          submission.attempt_id
        );

      if (attemptError) {
        console.error(
          "Cancel attempt error:",
          attemptError
        );
      }

      // Notify participant.
      const { error: notificationError } =
        await supabase
          .from("notifications")
          .insert({
            user_id: submission.user_id,
            title: "Task Submission Declined",
            message:
              "Your task submission was declined. You can try the task again while it is still available.",
            is_read: false,
          });

      if (notificationError) {
        console.error(
          "Decline notification error:",
          notificationError
        );
      }

      return NextResponse.redirect(
        new URL(
          "/admin/tasks/submissions",
          request.url
        )
      );
    }

    return NextResponse.json(
      {
        error: "Invalid review action.",
      },
      { status: 400 }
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