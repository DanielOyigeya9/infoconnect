import { createClient } from "@/lib/supabase/server";

export default async function AdminTaskSubmissionsPage() {
  const supabase = await createClient();

  const {
    data: submissions,
    error,
  } = await supabase
    .from("task_submissions")
    .select(`
      id,
      task_id,
      user_id,
      attempt_id,
      started_at,
      completion_expires_at,
      submitted_at,
      proof_url,
      reference,
      status,
      admin_note,
      reviewed_at,
      reviewed_by,
      created_at
    `)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Admin task submissions error:",
      error
    );
  }

  const submissionRows =
    submissions || [];

  const taskIds = [
    ...new Set(
      submissionRows.map(
        (submission) =>
          submission.task_id
      )
    ),
  ];

  const userIds = [
    ...new Set(
      submissionRows.map(
        (submission) =>
          submission.user_id
      )
    ),
  ];

  const { data: tasks } =
    taskIds.length > 0
      ? await supabase
          .from("tasks")
          .select(`
            id,
            title,
            provider,
            provider_task_id,
            user_reward,
            currency
          `)
          .in("id", taskIds)
      : { data: [] };

  const { data: profiles } =
    userIds.length > 0
      ? await supabase
          .from("profiles")
          .select(`
            id,
            full_name
          `)
          .in("id", userIds)
      : { data: [] };

  const taskMap = new Map(
    (tasks || []).map((task) => [
      task.id,
      task,
    ])
  );

  const profileMap = new Map(
    (profiles || []).map((profile) => [
      profile.id,
      profile,
    ])
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Task Submissions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review participant task completions.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load submissions.
          </div>
        )}

        <div className="space-y-4">

          {submissionRows.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="font-semibold text-slate-900">
                No submissions yet
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Participant submissions will appear here.
              </p>
            </div>
          ) : (
            submissionRows.map(
              (submission) => {
                const task =
                  taskMap.get(
                    submission.task_id
                  );

                const profile =
                  profileMap.get(
                    submission.user_id
                  );

                return (
                  <SubmissionCard
                    key={
                      submission.id
                    }
                    submission={
                      submission
                    }
                    task={task}
                    participantName={
                      profile?.full_name ||
                      "Participant"
                    }
                  />
                );
              }
            )
          )}

        </div>
      </div>
    </main>
  );
}

function SubmissionCard({
  submission,
  task,
  participantName,
}: {
  submission: any;
  task: any;
  participantName: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {task?.title ||
              "Unknown Task"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {task?.provider ||
              "Unknown Provider"}
          </p>

          {task?.provider_task_id && (
            <p className="mt-1 text-xs text-slate-400">
              Provider Task ID:{" "}
              {task.provider_task_id}
            </p>
          )}
        </div>

        <StatusBadge
          status={submission.status}
        />

      </div>

      <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">

        <Info
          label="Participant"
          value={participantName}
        />

        <Info
          label="User ID"
          value={submission.user_id}
        />

        <Info
          label="Reward"
          value={`${task?.currency || "$"}${Number(
            task?.user_reward || 0
          ).toFixed(2)}`}
        />

        <Info
          label="Submitted"
          value={
            submission.submitted_at
              ? new Date(
                  submission.submitted_at
                ).toLocaleString()
              : "—"
          }
        />

      </div>

      {submission.reference && (
        <div className="mt-5">
          <p className="text-xs font-medium text-slate-500">
            Reference
          </p>

          <div className="mt-1 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            {submission.reference}
          </div>
        </div>
      )}

      {submission.proof_url && (
        <div className="mt-5">
          <p className="text-xs font-medium text-slate-500">
            Proof
          </p>

          <a
            href={
              submission.proof_url
            }
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            Open proof →
          </a>
        </div>
      )}

      {submission.status ===
        "pending" && (
        <div className="mt-5 flex flex-wrap gap-3">
          <ReviewButton
            submissionId={
              submission.id
            }
            action="approve"
          />

          <ReviewButton
            submissionId={
              submission.id
            }
            action="decline"
          />
        </div>
      )}

    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-all font-medium text-slate-900">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const styles =
    status === "approved"
      ? "bg-emerald-50 text-emerald-700"
      : status === "declined"
      ? "bg-red-50 text-red-700"
      : status === "expired"
      ? "bg-amber-50 text-amber-700"
      : "bg-blue-50 text-blue-700";

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles}`}
    >
      {status}
    </span>
  );
}

function ReviewButton({
  submissionId,
  action,
}: {
  submissionId: string;
  action: "approve" | "decline";
}) {
  return (
    <form
      action={`/api/admin/tasks/submissions/${submissionId}/review`}
      method="POST"
    >
      <input
        type="hidden"
        name="action"
        value={action}
      />

      <button
        type="submit"
        className={
          action === "approve"
            ? "rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            : "rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        }
      >
        {action === "approve"
          ? "Approve"
          : "Decline"}
      </button>
    </form>
  );
}