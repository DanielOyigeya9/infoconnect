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
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    // --------------------------------------------------
    // Load task
    // --------------------------------------------------

    const { data: task, error: taskError } =
      await supabase
        .from("tasks")
        .select(`
          id,
          status,
          task_url,
          starts_at,
          expires_at,
          completion_window_minutes
        `)
        .eq("id", id)
        .maybeSingle();

    if (taskError) {
      console.error("START TASK - task lookup:", taskError);

      return NextResponse.json(
        { error: "Unable to load task." },
        { status: 500 }
      );
    }

    if (!task) {
      return NextResponse.json(
        { error: "Task not found." },
        { status: 404 }
      );
    }

    if (task.status !== "active") {
      return NextResponse.json(
        { error: "This task is not active." },
        { status: 400 }
      );
    }

    const now = new Date();

    if (
      task.starts_at &&
      new Date(task.starts_at).getTime() > now.getTime()
    ) {
      return NextResponse.json(
        { error: "This task has not started yet." },
        { status: 400 }
      );
    }

    if (
      task.expires_at &&
      new Date(task.expires_at).getTime() <= now.getTime()
    ) {
      return NextResponse.json(
        { error: "This task has expired." },
        { status: 400 }
      );
    }

    if (!task.task_url) {
      return NextResponse.json(
        { error: "This task has no provider URL." },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // Block if already approved
    // --------------------------------------------------

    const { data: approvedSubmission, error: approvedError } =
      await supabase
        .from("task_submissions")
        .select("id")
        .eq("task_id", id)
        .eq("user_id", user.id)
        .eq("status", "approved")
        .limit(1)
        .maybeSingle();

    if (approvedError) {
      console.error(
        "START TASK - approved check:",
        approvedError
      );

      return NextResponse.json(
        { error: "Unable to check task history." },
        { status: 500 }
      );
    }

    if (approvedSubmission) {
      return NextResponse.json(
        {
          error:
            "You have already completed this task.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // Look for existing active attempt
    // --------------------------------------------------

    const { data: existingAttempt, error: existingError } =
      await supabase
        .from("task_attempts")
        .select(`
          id,
          started_at,
          completion_expires_at,
          status
        `)
        .eq("task_id", id)
        .eq("user_id", user.id)
        .eq("status", "started")
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (existingError) {
      console.error(
        "START TASK - existing attempt:",
        existingError
      );

      return NextResponse.json(
        {
          error:
            "Unable to check your existing task attempt.",
        },
        { status: 500 }
      );
    }

    // --------------------------------------------------
    // EXISTING ATTEMPT
    // --------------------------------------------------

    if (existingAttempt) {
      const completionExpired =
        existingAttempt.completion_expires_at &&
        new Date(
          existingAttempt.completion_expires_at
        ).getTime() <= now.getTime();

      const taskExpired =
        task.expires_at &&
        new Date(task.expires_at).getTime() <=
          now.getTime();

      if (completionExpired || taskExpired) {
        // Mark old attempt expired.
        await supabase
          .from("task_attempts")
          .update({
            status: "expired",
          })
          .eq("id", existingAttempt.id)
          .eq("user_id", user.id);

        // Continue below and create a fresh attempt.
      } else {
        // IMPORTANT:
        // User already started this task.
        // Return the existing attempt instead
        // of creating another one.
        return NextResponse.json({
          success: true,
          existingAttempt: true,
          attemptId: existingAttempt.id,
          startedAt: existingAttempt.started_at,
          completionExpiresAt:
            existingAttempt.completion_expires_at,
          taskUrl: task.task_url,
        });
      }
    }

    // --------------------------------------------------
    // CREATE NEW ATTEMPT
    // --------------------------------------------------

    const startedAt = new Date();

    let completionExpiresAt: Date | null = null;

    if (
      task.completion_window_minutes &&
      Number(task.completion_window_minutes) > 0
    ) {
      completionExpiresAt = new Date(
        startedAt.getTime() +
          Number(task.completion_window_minutes) *
            60 *
            1000
      );
    }

    // Never exceed global task expiry.
    if (task.expires_at) {
      const taskExpiry = new Date(task.expires_at);

      if (
        !completionExpiresAt ||
        completionExpiresAt.getTime() >
          taskExpiry.getTime()
      ) {
        completionExpiresAt = taskExpiry;
      }
    }

    const { data: attempt, error: insertError } =
      await supabase
        .from("task_attempts")
        .insert({
          task_id: id,
          user_id: user.id,
          started_at: startedAt.toISOString(),
          completion_expires_at:
            completionExpiresAt
              ? completionExpiresAt.toISOString()
              : null,
          status: "started",
        })
        .select(`
          id,
          started_at,
          completion_expires_at
        `)
        .single();

    if (insertError) {
      console.error(
        "START TASK - create attempt:",
        insertError
      );

      return NextResponse.json(
        {
          error:
            "Unable to create task attempt.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      existingAttempt: false,
      attemptId: attempt.id,
      startedAt: attempt.started_at,
      completionExpiresAt:
        attempt.completion_expires_at,
      taskUrl: task.task_url,
    });
  } catch (error) {
    console.error("START TASK ERROR:", error);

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