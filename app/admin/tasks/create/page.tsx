"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";

function splitValues(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function CreateTaskPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [provider, setProvider] = useState("");
  const [providerTaskId, setProviderTaskId] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [taskUrl, setTaskUrl] = useState("");
  const [category, setCategory] = useState("");

  const [providerPayout, setProviderPayout] = useState("");
  const [userReward, setUserReward] = useState("");
  const [currency, setCurrency] = useState("USD");

  const [countries, setCountries] = useState("");
  const [carriers, setCarriers] = useState("");
  const [platforms, setPlatforms] = useState("");
  const [connectionTypes, setConnectionTypes] = useState("");
  const [language, setLanguage] = useState("");

  const [promotionRestrictions, setPromotionRestrictions] =
    useState("");

  const [proofRequired, setProofRequired] = useState(false);

  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const [completionWindow, setCompletionWindow] = useState("");

  const providerPayoutNumber = Number(providerPayout || 0);
  const userRewardNumber = Number(userReward || 0);

  const opinixShare = useMemo(() => {
    return Math.max(
      0,
      providerPayoutNumber - userRewardNumber
    );
  }, [providerPayoutNumber, userRewardNumber]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);

    if (!provider.trim()) {
      setError("Please enter the provider name.");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    if (!taskUrl.trim()) {
      setError("Please enter the task URL.");
      return;
    }

    if (
      !Number.isFinite(providerPayoutNumber) ||
      providerPayoutNumber < 0
    ) {
      setError("Please enter a valid provider payout.");
      return;
    }

    if (
      !Number.isFinite(userRewardNumber) ||
      userRewardNumber < 0
    ) {
      setError("Please enter a valid user reward.");
      return;
    }

    if (userRewardNumber > providerPayoutNumber) {
      setError(
        "User reward cannot be greater than the provider payout."
      );
      return;
    }

    if (startsAt && expiresAt) {
      const startDate = new Date(startsAt);
      const expiryDate = new Date(expiresAt);

      if (expiryDate <= startDate) {
        setError(
          "Expiry time must be later than the start time."
        );
        return;
      }
    }

    const parsedCompletionWindow = completionWindow
      ? Number(completionWindow)
      : null;

    if (
      parsedCompletionWindow !== null &&
      (!Number.isInteger(parsedCompletionWindow) ||
        parsedCompletionWindow <= 0)
    ) {
      setError(
        "Completion window must be a positive whole number."
      );
      return;
    }

    try {
      setLoading(true);

      const { error: insertError } = await supabase
        .from("tasks")
        .insert({
          provider: provider.trim(),
          provider_task_id:
            providerTaskId.trim() || null,

          title: title.trim(),
          description:
            description.trim() || null,
          instructions:
            instructions.trim() || null,
          task_url: taskUrl.trim(),
          category:
            category.trim() || null,

          provider_payout: providerPayoutNumber,
          user_reward: userRewardNumber,
          currency,

          countries: splitValues(countries),
          carriers: splitValues(carriers),
          platforms: splitValues(platforms),
          connection_types:
            splitValues(connectionTypes),
          language:
            language.trim() || null,

          promotion_restrictions:
            promotionRestrictions.trim() || null,

          proof_required: proofRequired,

          // Empty = starts immediately
          starts_at: startsAt
            ? new Date(startsAt).toISOString()
            : null,

          expires_at: expiresAt
            ? new Date(expiresAt).toISOString()
            : null,

          completion_window_minutes:
            parsedCompletionWindow,

          status: "active",
        });

      if (insertError) {
        console.error(insertError);
        throw new Error(insertError.message);
      }

      router.push("/admin/tasks");
      router.refresh();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create task."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <Link
            href="/admin/tasks"
            className="text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            ← Back to Tasks
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Create Task
          </h1>

          <p className="mt-2 text-slate-500">
            Add an earning task from a provider.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Provider */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Provider
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Provider *
                </label>

                <input
                  value={provider}
                  onChange={(e) =>
                    setProvider(e.target.value)
                  }
                  placeholder="LeadGid"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Provider Task ID
                </label>

                <input
                  value={providerTaskId}
                  onChange={(e) =>
                    setProviderTaskId(e.target.value)
                  }
                  placeholder="27132"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Use the ID shown by the provider.
                </p>
              </div>
            </div>
          </section>

          {/* Task information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Task Information
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Task title *
                </label>

                <input
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  placeholder="Cashout Play Mfilter"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category
                </label>

                <input
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                  placeholder="Games, Sweepstakes"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  rows={4}
                  placeholder="Complete the required action to earn your reward."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Instructions
                </label>

                <textarea
                  value={instructions}
                  onChange={(e) =>
                    setInstructions(e.target.value)
                  }
                  rows={7}
                  placeholder={`1. Open the task link.
2. Complete the required action.
3. Follow all provider requirements.
4. Return to Opinix and submit your task.`}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Task URL *
                </label>

                <input
                  type="url"
                  value={taskUrl}
                  onChange={(e) =>
                    setTaskUrl(e.target.value)
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-slate-400">
                  The URL the participant will open when
                  starting the task.
                </p>
              </div>
            </div>
          </section>

          {/* Money */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Earnings
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Provider payout *
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={providerPayout}
                  onChange={(e) =>
                    setProviderPayout(e.target.value)
                  }
                  placeholder="0.35"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  User reward *
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={userReward}
                  onChange={(e) =>
                    setUserReward(e.target.value)
                  }
                  placeholder="0.20"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Currency
                </label>

                <select
                  value={currency}
                  onChange={(e) =>
                    setCurrency(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="USD">USD</option>
                  <option value="NGN">NGN</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  Provider payout
                </span>

                <span className="font-semibold">
                  ${providerPayoutNumber.toFixed(2)}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  User reward
                </span>

                <span className="font-semibold">
                  ${userRewardNumber.toFixed(2)}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="font-semibold text-slate-700">
                  Opinix share
                </span>

                <span className="font-bold text-blue-600">
                  ${opinixShare.toFixed(2)}
                </span>
              </div>
            </div>
          </section>

          {/* Eligibility */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Eligibility
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Separate multiple values with commas.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Countries
                </label>

                <input
                  value={countries}
                  onChange={(e) =>
                    setCountries(e.target.value)
                  }
                  placeholder="Nigeria, Ghana"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Carriers
                </label>

                <input
                  value={carriers}
                  onChange={(e) =>
                    setCarriers(e.target.value)
                  }
                  placeholder="MTN, WiFi"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Platforms
                </label>

                <input
                  value={platforms}
                  onChange={(e) =>
                    setPlatforms(e.target.value)
                  }
                  placeholder="Android, iOS"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Connection types
                </label>

                <input
                  value={connectionTypes}
                  onChange={(e) =>
                    setConnectionTypes(e.target.value)
                  }
                  placeholder="3G/LTE, WiFi"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Language
                </label>

                <input
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value)
                  }
                  placeholder="English"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Restrictions */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Provider Rules
            </h2>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold">
                Promotion restrictions
              </label>

              <textarea
                value={promotionRestrictions}
                onChange={(e) =>
                  setPromotionRestrictions(e.target.value)
                }
                rows={5}
                placeholder={`NO Misleading creatives
Campaign stops if advertiser sends a complaint`}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <label className="mt-5 flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={proofRequired}
                onChange={(e) =>
                  setProofRequired(e.target.checked)
                }
                className="h-4 w-4 rounded"
              />

              <span className="text-sm font-medium text-slate-700">
                Require proof when the participant submits
                the task
              </span>
            </label>
          </section>

          {/* Timing */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Timing
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Leave Start empty to make the task available
              immediately.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Starts at
                </label>

                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) =>
                    setStartsAt(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Expires at
                </label>

                <input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) =>
                    setExpiresAt(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  User completion window (minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={completionWindow}
                  onChange={(e) =>
                    setCompletionWindow(e.target.value)
                  }
                  placeholder="30"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Starts when the user clicks Start Task.
                </p>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/admin/tasks"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-center font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}