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

    const { data: task, error: taskError } = await supabase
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
      .single();

    if (taskError || !task) {
      console.error("Task lookup error:", taskError);

      return NextResponse.json(
        { error: "Task not found." },
        { status: 404 }
      );
    }

    if (task.status !== "active") {
      return NextResponse.json(
        { error: "This task is no longer active." },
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

    // Don't allow another attempt while one is active.
    const { data: activeAttempt, error: activeError } =
      await supabase
        .from("task_attempts")
        .select("id")
        .eq("task_id", id)
        .eq("user_id", user.id)
        .in("status", ["started", "submitted"])
        .maybeSingle();

    if (activeError) {
      console.error("Active attempt error:", activeError);

      return NextResponse.json(
        { error: "Unable to check your current attempt." },
        { status: 500 }
      );
    }

    if (activeAttempt) {
      return NextResponse.json(
        { error: "You already have an active attempt." },
        { status: 400 }
      );
    }

    // Approved task = already rewarded, so no retry.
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
        "Approved submission error:",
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
            "You have already completed this task successfully.",
        },
        { status: 400 }
      );
    }

    const startedAt = new Date();

    let completionExpiresAt: Date | null = null;

    if (task.completion_window_minutes) {
      completionExpiresAt = new Date(
        startedAt.getTime() +
          Number(task.completion_window_minutes) * 60 * 1000
      );
    }

    // Never let the personal timer exceed the task expiry.
    if (task.expires_at) {
      const taskExpiry = new Date(task.expires_at);

      if (
        !completionExpiresAt ||
        completionExpiresAt.getTime() > taskExpiry.getTime()
      ) {
        completionExpiresAt = taskExpiry;
      }
    }

    const { data: attempt, error: attemptError } = await supabase
      .from("task_attempts")
      .insert({
        task_id: id,
        user_id: user.id,
        started_at: startedAt.toISOString(),
        completion_expires_at: completionExpiresAt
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

    if (attemptError) {
      console.error(
        "Create task attempt error:",
        attemptError
      );

      return NextResponse.json(
        { error: "Unable to start task." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      attemptId: attempt.id,
      startedAt: attempt.started_at,
      completionExpiresAt: attempt.completion_expires_at,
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