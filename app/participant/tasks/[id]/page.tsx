import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TaskDetails from "./TaskDetails";

export default async function ParticipantTaskDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  // --------------------------------------------------
  // Load task
  // --------------------------------------------------

  const { data: task, error: taskError } =
    await supabase
      .from("tasks")
      .select("*")
      .eq("id", id)
      .eq("status", "active")
      .maybeSingle();

  if (taskError || !task) {
    notFound();
  }

  const now = new Date();

  if (
    task.starts_at &&
    new Date(task.starts_at).getTime() >
      now.getTime()
  ) {
    notFound();
  }

  if (
    task.expires_at &&
    new Date(task.expires_at).getTime() <=
      now.getTime()
  ) {
    notFound();
  }

  // --------------------------------------------------
  // Check if already approved
  // --------------------------------------------------

  const { data: approvedSubmission } =
    await supabase
      .from("task_submissions")
      .select(`
        id,
        status
      `)
      .eq("task_id", id)
      .eq("user_id", user.id)
      .eq("status", "approved")
      .limit(1)
      .maybeSingle();

  if (approvedSubmission) {
    // Approved tasks should not be accessible again.
    notFound();
  }

  // --------------------------------------------------
  // Get latest active attempt
  // --------------------------------------------------

  const { data: activeAttempt } =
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
      .order("started_at", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

  // --------------------------------------------------
  // Automatically expire old active attempt
  // --------------------------------------------------

  let validAttempt = activeAttempt;

  if (
    validAttempt?.completion_expires_at &&
    new Date(
      validAttempt.completion_expires_at
    ).getTime() <= now.getTime()
  ) {
    await supabase
      .from("task_attempts")
      .update({
        status: "expired",
      })
      .eq(
        "id",
        validAttempt.id
      );

    validAttempt = null;
  }

  // --------------------------------------------------
  // Latest submission
  // Only pending/declined/expired matter to UI.
  // --------------------------------------------------

  const { data: latestSubmission } =
    await supabase
      .from("task_submissions")
      .select(`
        id,
        status,
        reference,
        proof_url
      `)
      .eq("task_id", id)
      .eq("user_id", user.id)
      .order("created_at", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

  return (
    <TaskDetails
      task={task}
      initialAttempt={
        validAttempt
          ? {
              id: validAttempt.id,
              started_at:
                validAttempt.started_at,
              completion_expires_at:
                validAttempt.completion_expires_at,
            }
          : null
      }
      initialSubmission={
        latestSubmission
          ? {
              status:
                latestSubmission.status,
              reference:
                latestSubmission.reference,
              proof_url:
                latestSubmission.proof_url,
            }
          : null
      }
    />
  );
}