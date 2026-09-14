import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) {
      return [];
    }

    // Handle JSON strings such as '["Nigeria","Ghana"]'
    try {
      const parsed = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim())
          .filter(Boolean);
      }
    } catch {
      // Not JSON — treat it as a comma-separated string.
    }

    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function formatMoney(value: unknown) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "0.00";
  }

  return amount.toFixed(2);
}

export default async function TasksPage() {
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-slate-50 p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Tasks
            </h1>

            <p className="mt-2 text-slate-500">
              Manage all OPINIX earning tasks.
            </p>
          </div>

          <Link
            href="/admin/tasks/create"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            + New Task
          </Link>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
            <h2 className="font-semibold text-red-600">
              Unable to load tasks
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              There was a problem loading the tasks.
            </p>

            <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-white">
              {error.message}
            </pre>
          </div>
        ) : !tasks?.length ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">
              No tasks yet
            </h2>

            <p className="mt-3 text-slate-500">
              Create your first earning task.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => {
              const countries = normalizeList(task.countries);
              const carriers = normalizeList(task.carriers);
              const platforms = normalizeList(task.platforms);

              const connectionTypes = normalizeList(
                task.connection_types
              );

              const now = Date.now();

              const isExpired =
                !!task.expires_at &&
                new Date(task.expires_at).getTime() <= now;

              const providerPayout = Number(
                task.provider_payout ?? 0
              );

              const userReward = Number(
                task.user_reward ?? 0
              );

              const opinixShare = Math.max(
                0,
                providerPayout - userReward
              );

              return (
                <Link
                  key={task.id}
                  href={`/admin/tasks/${task.id}/edit`}
                  className="block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md"
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        {task.category && (
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            {task.category}
                          </span>
                        )}

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          {task.provider}
                        </span>

                        {task.provider_task_id && (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                            ID: {task.provider_task_id}
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl font-bold text-slate-900">
                        {task.title}
                      </h2>

                      {task.description && (
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                          {task.description}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {countries.length > 0 && (
                          <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                            🌍 {countries.join(", ")}
                          </span>
                        )}

                        {carriers.length > 0 && (
                          <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                            📡 {carriers.join(", ")}
                          </span>
                        )}

                        {platforms.length > 0 && (
                          <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                            📱 {platforms.join(", ")}
                          </span>
                        )}

                        {connectionTypes.length > 0 && (
                          <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                            📶 {connectionTypes.join(", ")}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 lg:text-right">
                      <p className="text-2xl font-bold text-slate-900">
                        {task.currency === "USD" ? "$" : ""}
                        {formatMoney(userReward)}
                      </p>

                      <p className="text-xs text-slate-500">
                        User reward
                      </p>

                      <span
                        className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          isExpired
                            ? "bg-red-100 text-red-700"
                            : task.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isExpired ? "Expired" : task.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-400">
                        Provider payout
                      </p>

                      <p className="mt-1 font-semibold text-slate-900">
                        ${formatMoney(providerPayout)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        User reward
                      </p>

                      <p className="mt-1 font-semibold text-slate-900">
                        ${formatMoney(userReward)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Opinix share
                      </p>

                      <p className="mt-1 font-semibold text-blue-600">
                        ${formatMoney(opinixShare)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Expires
                      </p>

                      <p className="mt-1 font-semibold text-slate-900">
                        {task.expires_at
                          ? new Date(
                              task.expires_at
                            ).toLocaleString()
                          : "No expiry"}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}