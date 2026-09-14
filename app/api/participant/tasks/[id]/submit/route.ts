import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id: taskId } = await context.params;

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

    const body = await request.json();

    const attemptId =
      typeof body.attemptId === "string"
        ? body.attemptId.trim()
        : "";

    const proofUrl =
      typeof body.proofUrl === "string"
        ? body.proofUrl.trim()
        : "";

    const reference =
      typeof body.reference === "string"
        ? body.reference.trim()
        : "";

    if (!attemptId) {
      return NextResponse.json(
        { error: "Task attempt is missing." },
        { status: 400 }
      );
    }

    // Get task
    const { data: task, error: taskError } =
      await supabase
        .from("tasks")
        .select(`
          id,
          status,
          proof_required,
          starts_at,
          expires_at
        `)
        .eq("id", taskId)
        .maybeSingle();

    if (taskError) {
      console.error("SUBMIT - task lookup:", taskError);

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

    // Get this user's attempt
    const { data: attempt, error: attemptError } =
      await supabase
        .from("task_attempts")
        .select(`
          id,
          task_id,
          user_id,
          started_at,
          completion_expires_at,
          status
        `)
        .eq("id", attemptId)
        .eq("task_id", taskId)
        .eq("user_id", user.id)
        .maybeSingle();

    if (attemptError) {
      console.error(
        "SUBMIT - attempt lookup:",
        attemptError
      );

      return NextResponse.json(
        { error: "Unable to load your task attempt." },
        { status: 500 }
      );
    }

    if (!attempt) {
      return NextResponse.json(
        { error: "Task attempt not found." },
        { status: 404 }
      );
    }

    if (attempt.status !== "started") {
      return NextResponse.json(
        {
          error:
            "This task attempt is no longer available for submission.",
        },
        { status: 400 }
      );
    }

    // Check personal completion timer
    if (
      attempt.completion_expires_at &&
      new Date(
        attempt.completion_expires_at
      ).getTime() <= now.getTime()
    ) {
      await supabase
        .from("task_attempts")
        .update({
          status: "expired",
        })
        .eq("id", attempt.id)
        .eq("user_id", user.id);

      return NextResponse.json(
        {
          error:
            "Your task completion window has expired. You can try again.",
        },
        { status: 400 }
      );
    }

    // If proof is required, require at least one proof field.
    if (
      task.proof_required &&
      !proofUrl &&
      !reference
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide proof or a reference before submitting.",
        },
        { status: 400 }
      );
    }

    // Check whether this attempt has already been submitted.
    const { data: existingSubmission, error: existingError } =
      await supabase
        .from("task_submissions")
        .select("id")
        .eq("attempt_id", attempt.id)
        .maybeSingle();

    if (existingError) {
      console.error(
        "SUBMIT - existing submission:",
        existingError
      );

      return NextResponse.json(
        {
          error:
            "Unable to check your previous submission.",
        },
        { status: 500 }
      );
    }

    if (existingSubmission) {
      return NextResponse.json(
        {
          error:
            "This task attempt has already been submitted.",
        },
        { status: 400 }
      );
    }

    // Create submission
    const { data: submission, error: submissionError } =
      await supabase
        .from("task_submissions")
        .insert({
          task_id: taskId,
          user_id: user.id,
          attempt_id: attempt.id,
          started_at: attempt.started_at,
          completion_expires_at:
            attempt.completion_expires_at,
          submitted_at: now.toISOString(),
          proof_url: proofUrl || null,
          reference: reference || null,
          status: "pending",
        })
        .select(`
          id,
          status,
          submitted_at
        `)
        .single();

    if (submissionError) {
      console.error(
        "SUBMIT - create submission:",
        submissionError
      );

      return NextResponse.json(
        {
          error:
            "Unable to submit the task for review.",
        },
        { status: 500 }
      );
    }

    // Mark attempt as submitted.
    const { error: updateAttemptError } =
      await supabase
        .from("task_attempts")
        .update({
          status: "submitted",
        })
        .eq("id", attempt.id)
        .eq("user_id", user.id);

    if (updateAttemptError) {
      console.error(
        "SUBMIT - update attempt:",
        updateAttemptError
      );

      return NextResponse.json(
        {
          error:
            "Submission was created, but the attempt status could not be updated.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      submissionId: submission.id,
      status: submission.status,
      submittedAt: submission.submitted_at,
    });
  } catch (error) {
    console.error("SUBMIT TASK ERROR:", error);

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