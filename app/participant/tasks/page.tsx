import { createClient } from "@/lib/supabase/server";
import TaskCard from "./TaskCard";

export default async function ParticipantTasksPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm text-red-600">
            You must be logged in.
          </p>
        </div>
      </main>
    );
  }

  const now = new Date().toISOString();

  /*
   * Get tasks already approved for this user.
   */
  const { data: approvedSubmissions } =
    await supabase
      .from("task_submissions")
      .select("task_id")
      .eq("user_id", user.id)
      .eq("status", "approved");

  const approvedTaskIds = new Set(
    (approvedSubmissions || []).map(
      (submission) => submission.task_id
    )
  );

  const { data: tasks, error } =
    await supabase
      .from("tasks")
      .select(`
        id,
        provider,
        provider_task_id,
        title,
        description,
        category,
        user_reward,
        currency,
        countries,
        carriers,
        platforms,
        connection_types,
        language,
        starts_at,
        expires_at,
        completion_window_minutes,
        proof_required,
        status,
        created_at
      `)
      .eq("status", "active")
      .or(
        `starts_at.is.null,starts_at.lte.${now}`
      )
      .or(
        `expires_at.is.null,expires_at.gt.${now}`
      )
      .order("created_at", {
        ascending: false,
      });

  if (error) {
    console.error(
      "Participant tasks error:",
      error
    );
  }

  /*
   * Remove tasks already approved
   * for this participant.
   */
  const visibleTasks =
    (tasks || []).filter(
      (task) =>
        !approvedTaskIds.has(task.id)
    );

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto w-full max-w-6xl">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Tasks
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Complete available tasks and earn rewards.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load tasks right now.
          </div>
        )}

        {visibleTasks.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h2 className="font-semibold text-slate-900">
              No tasks available
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              New tasks will appear here when they become available.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden space-y-4 md:block">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                />
              ))}
            </div>

            {/* Mobile */}
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:hidden">
              {visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="w-[88vw] shrink-0 snap-start"
                >
                  <TaskCard task={task} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}