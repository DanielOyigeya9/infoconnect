"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Task = {
  id: string;
  provider: string;
  provider_task_id: string | null;
  title: string;
  description: string | null;
  instructions: string | null;
  category: string | null;
  provider_payout: number | null;
  user_reward: number | null;
  currency: string | null;
  countries: string[] | string | null;
  carriers: string[] | string | null;
  platforms: string[] | string | null;
  connection_types: string[] | string | null;
  language: string | null;
  promotion_restrictions: string | null;
  proof_required: boolean;
  starts_at: string | null;
  expires_at: string | null;
  completion_window_minutes: number | null;
  task_url?: string | null;
};

type InitialAttempt = {
  id: string;
  started_at: string;
  completion_expires_at: string | null;
} | null;

type InitialSubmission = {
  status: string | null;
  reference: string | null;
  proof_url: string | null;
} | null;

type Props = {
  task: Task;
  initialAttempt: InitialAttempt;
  initialSubmission?: InitialSubmission;
};

function normalizeList(
  value: string[] | string | null | undefined
): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter(Boolean).map(String);
  }

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return parsed.filter(Boolean).map(String);
    }
  } catch {}

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getSeconds(
  target: string | null
): number | null {
  if (!target) return null;

  const difference =
    new Date(target).getTime() - Date.now();

  return Math.max(
    0,
    Math.floor(difference / 1000)
  );
}

function formatTime(
  seconds: number | null
): string {
  if (seconds === null) {
    return "No expiry";
  }

  if (seconds <= 0) {
    return "Expired";
  }

  const hours = Math.floor(
    seconds / 3600
  );

  const minutes = Math.floor(
    (seconds % 3600) / 60
  );

  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m ${secs}s`;
}

export default function TaskDetails({
  task,
  initialAttempt,
  initialSubmission = null,
}: Props) {
  const [loading, setLoading] = useState(false);

  // Existing attempt survives page reload.
  const [attemptId, setAttemptId] =
    useState<string | null>(
      initialAttempt?.id || null
    );

  const [
    completionExpiresAt,
    setCompletionExpiresAt,
  ] = useState<string | null>(
    initialAttempt?.completion_expires_at ||
      null
  );

  const [started, setStarted] =
    useState(!!initialAttempt);

  const [submissionStatus, setSubmissionStatus] =
    useState<string | null>(
      initialSubmission?.status || null
    );

  const [reference, setReference] =
    useState(
      initialSubmission?.reference || ""
    );

  const [proofUrl, setProofUrl] =
    useState(
      initialSubmission?.proof_url || ""
    );

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [globalRemaining, setGlobalRemaining] =
    useState<number | null>(
      getSeconds(task.expires_at)
    );

  const [
    completionRemaining,
    setCompletionRemaining,
  ] = useState<number | null>(
    getSeconds(
      initialAttempt?.completion_expires_at ||
        null
    )
  );

  const countries = normalizeList(
    task.countries
  );

  const carriers = normalizeList(
    task.carriers
  );

  const platforms = normalizeList(
    task.platforms
  );

  const connectionTypes = normalizeList(
    task.connection_types
  );

  const providerPayout = Number(
    task.provider_payout || 0
  );

  const userReward = Number(
    task.user_reward || 0
  );

  const opinixShare = Math.max(
    0,
    providerPayout - userReward
  );

  const pending =
    submissionStatus === "pending";

  const approved =
    submissionStatus === "approved";

  const declined =
    submissionStatus === "declined";

  const expired =
    submissionStatus === "expired";

  const globalExpired =
    globalRemaining !== null &&
    globalRemaining <= 0;

  const completionExpired =
    completionRemaining !== null &&
    completionRemaining <= 0;

  /*
   * Global task timer.
   */
  useEffect(() => {
    const timer = setInterval(() => {
      setGlobalRemaining(
        getSeconds(task.expires_at)
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [task.expires_at]);

  /*
   * Personal timer.
   */
  useEffect(() => {
    if (!completionExpiresAt) {
      setCompletionRemaining(null);
      return;
    }

    const timer = setInterval(() => {
      setCompletionRemaining(
        getSeconds(
          completionExpiresAt
        )
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [completionExpiresAt]);

  /*
   * FIRST START
   */
  async function startTask() {
  if (loading || globalExpired || approved) {
    return;
  }

  setLoading(true);
  setError("");

  // Open a new tab immediately from the user's click.
  const newTab = window.open(
    "about:blank",
    "_blank"
  );

  try {
    const response = await fetch(
      `/api/participant/tasks/${task.id}/start`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const text = await response.text();

    let data: any = {};

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(
        `Unable to start task (${response.status}).`
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.error || "Unable to start task."
      );
    }

    if (!data?.taskUrl) {
      throw new Error(
        "No provider task URL was returned."
      );
    }

    // Save the attempt.
    setAttemptId(data.attemptId || null);

    setCompletionExpiresAt(
      data.completionExpiresAt || null
    );

    setCompletionRemaining(
      getSeconds(
        data.completionExpiresAt || null
      )
    );

    setStarted(true);

    // Send the new tab to the real provider task.
    if (newTab && !newTab.closed) {
      newTab.location.href = data.taskUrl;
    } else {
      // Popup was blocked.
      setError(
        "Your browser blocked the new tab. Please allow popups for Opinix and try again."
      );
    }
  } catch (err) {
    // Close the blank tab when starting fails.
    if (newTab && !newTab.closed) {
      newTab.close();
    }

    console.error(
      "Start task error:",
      err
    );

    setError(
      err instanceof Error
        ? err.message
        : "Unable to start task."
    );
  } finally {
    setLoading(false);
  }
}

  /*
   * CONTINUE EXISTING TASK
   */
  function continueTask() {
    if (!task.task_url) {
      setError(
        "This task does not have a provider URL."
      );
      return;
    }

    window.open(
      task.task_url,
      "_blank",
      "noopener,noreferrer"
    );
  }

  /*
   * SUBMIT TASK
   */
  async function submitTask() {
    if (
      submitting ||
      !attemptId ||
      completionExpired
    ) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(
        `/api/participant/tasks/${task.id}/submit`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            attemptId,
            proofUrl:
              proofUrl.trim() ||
              undefined,
            reference:
              reference.trim() ||
              undefined,
          }),
        }
      );

      const text =
        await response.text();

      let data: any = {};

      try {
        data = text
          ? JSON.parse(text)
          : {};
      } catch {
        throw new Error(
          "The submission server returned an invalid response."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Unable to submit task."
        );
      }

      setSubmissionStatus(
        "pending"
      );

      setStarted(false);
      setAttemptId(null);
      setCompletionExpiresAt(null);
      setCompletionRemaining(null);
    } catch (err) {
      console.error(
        "Submit task error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit task."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/participant/tasks"
          className="mb-5 inline-flex text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back to Tasks
        </Link>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* HEADER */}
          <div className="border-b border-slate-200 p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

              <div>
                <div className="mb-3 flex flex-wrap gap-2">

                  {task.category && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      {task.category}
                    </span>
                  )}

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    {task.provider}
                  </span>

                </div>

                <h1 className="text-2xl font-bold text-slate-900">
                  {task.title}
                </h1>

                {task.provider_task_id && (
                  <p className="mt-2 text-sm text-slate-500">
                    Provider Task ID:{" "}
                    <span className="font-medium text-slate-700">
                      {task.provider_task_id}
                    </span>
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-emerald-50 px-5 py-4 sm:text-right">
                <p className="text-xs text-emerald-700">
                  Your reward
                </p>

                <p className="mt-1 text-2xl font-bold text-emerald-700">
                  {task.currency || "$"}
                  {userReward.toFixed(2)}
                </p>
              </div>

            </div>
          </div>

          <div className="space-y-7 p-6">

            {/* ERROR */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* PENDING */}
            {pending && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="font-semibold text-blue-900">
                  Under Review
                </p>

                <p className="mt-1 text-sm text-blue-700">
                  Your submission has been sent to Opinix for review.
                </p>
              </div>
            )}

            {/* DECLINED */}
            {declined && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="font-semibold text-red-900">
                  Submission Declined
                </p>

                <p className="mt-1 text-sm text-red-700">
                  Your previous submission was declined. You can start the task again.
                </p>
              </div>
            )}

            {/* EXPIRED */}
            {expired && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="font-semibold text-amber-900">
                  Previous Attempt Expired
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  Your previous attempt expired. You can start another attempt while the task is still available.
                </p>
              </div>
            )}

            {/* ABOUT */}
            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                About this task
              </h2>

              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                {task.description ||
                  "No description provided."}
              </p>
            </section>

            {/* EARNINGS */}
            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                Earnings
              </h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">
                    Provider payout
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {task.currency || "$"}
                    {providerPayout.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs text-emerald-700">
                    You receive
                  </p>

                  <p className="mt-1 font-semibold text-emerald-700">
                    {task.currency || "$"}
                    {userReward.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">
                    Opinix share
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {task.currency || "$"}
                    {opinixShare.toFixed(2)}
                  </p>
                </div>

              </div>
            </section>

            {/* ELIGIBILITY */}
            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                Eligibility
              </h2>

              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">

                {countries.length > 0 && (
                  <div>
                    <span className="font-medium">
                      Countries:
                    </span>{" "}
                    {countries.join(", ")}
                  </div>
                )}

                {carriers.length > 0 && (
                  <div>
                    <span className="font-medium">
                      Carriers:
                    </span>{" "}
                    {carriers.join(", ")}
                  </div>
                )}

                {platforms.length > 0 && (
                  <div>
                    <span className="font-medium">
                      Platforms:
                    </span>{" "}
                    {platforms.join(", ")}
                  </div>
                )}

                {connectionTypes.length > 0 && (
                  <div>
                    <span className="font-medium">
                      Connection:
                    </span>{" "}
                    {connectionTypes.join(", ")}
                  </div>
                )}

                {task.language && (
                  <div>
                    <span className="font-medium">
                      Language:
                    </span>{" "}
                    {task.language}
                  </div>
                )}

              </div>
            </section>

            {/* INSTRUCTIONS */}
            {task.instructions && (
              <section>
                <h2 className="text-lg font-semibold text-slate-900">
                  Instructions
                </h2>

                <div className="mt-3 rounded-xl bg-slate-50 p-4">
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                    {task.instructions}
                  </p>
                </div>
              </section>
            )}

            {/* RESTRICTIONS */}
            {task.promotion_restrictions && (
              <section>
                <h2 className="text-lg font-semibold text-slate-900">
                  Restrictions
                </h2>

                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {task.promotion_restrictions}
                </p>
              </section>
            )}

            {/* TIMERS */}
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-slate-500">
                    Task availability
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {formatTime(
                      globalRemaining
                    )}
                  </p>
                </div>

                {started &&
                  completionRemaining !== null && (
                    <div>
                      <p className="text-xs text-slate-500">
                        Your completion window
                      </p>

                      <p
                        className={`mt-1 font-semibold ${
                          completionExpired
                            ? "text-red-600"
                            : "text-slate-900"
                        }`}
                      >
                        {formatTime(
                          completionRemaining
                        )}
                      </p>
                    </div>
                  )}

              </div>

            </section>

            {/* CONTINUE EXISTING ATTEMPT */}
            {started &&
              !pending &&
              !approved && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">

                  <h2 className="text-lg font-semibold text-blue-900">
                    Task in progress
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-blue-700">
                    You already started this task. Continue the provider task or submit your proof when you are finished.
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">

                    <button
                      type="button"
                      onClick={continueTask}
                      className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
                    >
                      Continue Task
                    </button>

                  </div>

                </div>
              )}

            {/* SUBMISSION FORM */}
            {started &&
              !pending &&
              !approved &&
              !completionExpired && (
                <section className="rounded-xl border border-slate-200 p-5">

                  <h2 className="text-lg font-semibold text-slate-900">
                    Submit your task
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Once you finish the provider task, submit your proof below.
                  </p>

                  {task.proof_required && (
                    <p className="mt-2 text-sm font-medium text-red-600">
                      Proof or a reference is required.
                    </p>
                  )}

                  <div className="mt-4 space-y-4">

                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Proof URL
                      </label>

                      <input
                        type="url"
                        value={proofUrl}
                        onChange={(e) =>
                          setProofUrl(
                            e.target.value
                          )
                        }
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Reference / Confirmation
                      </label>

                      <textarea
                        value={reference}
                        onChange={(e) =>
                          setReference(
                            e.target.value
                          )
                        }
                        rows={4}
                        placeholder="Enter your task reference or proof..."
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={submitTask}
                      disabled={
                        submitting ||
                        !attemptId
                      }
                      className="w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting
                        ? "Submitting..."
                        : "Submit for Review"}
                    </button>

                  </div>

                </section>
              )}

            {/* START / START AGAIN */}
            {!started &&
              !pending &&
              !approved && (
                <button
                  type="button"
                  onClick={startTask}
                  disabled={
                    loading ||
                    globalExpired
                  }
                  className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading
                    ? "Starting..."
                    : declined ||
                      expired
                    ? "Start Again"
                    : globalExpired
                    ? "Task Expired"
                    : "Start Task"}
                </button>
              )}

          </div>
        </div>
      </div>
    </main>
  );
}