"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Clock3,
  Globe2,
  Smartphone,
  Wifi,
} from "lucide-react";

interface Task {
  id: string;
  provider: string;
  provider_task_id: string | null;
  title: string;
  description: string | null;
  category: string | null;
  user_reward: number | string;
  currency: string;
  countries: string[] | string | null;
  carriers: string[] | string | null;
  platforms: string[] | string | null;
  connection_types: string[] | string | null;
  language: string | null;
  starts_at: string | null;
  expires_at: string | null;
  completion_window_minutes: number | null;
  proof_required: boolean;
  status: string;
}

interface TaskCardProps {
  task: Task;
  mobile?: boolean;
}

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

    try {
      const parsed = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim())
          .filter(Boolean);
      }
    } catch {
      // Treat as comma-separated text.
    }

    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getTimeRemaining(expiresAt: string | null) {
  if (!expiresAt) {
    return null;
  }

  const difference =
    new Date(expiresAt).getTime() - Date.now();

  if (difference <= 0) {
    return {
      expired: true,
      text: "Expired",
    };
  }

  const totalSeconds = Math.floor(
    difference / 1000
  );

  const days = Math.floor(
    totalSeconds / 86400
  );

  const hours = Math.floor(
    (totalSeconds % 86400) / 3600
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  if (days > 0) {
    return {
      expired: false,
      text: `${days}d ${hours}h left`,
    };
  }

  if (hours > 0) {
    return {
      expired: false,
      text: `${hours}h ${minutes}m left`,
    };
  }

  return {
    expired: false,
    text: `${minutes}:${seconds
      .toString()
      .padStart(2, "0")} left`,
  };
}

export default function TaskCard({
  task,
  mobile = false,
}: TaskCardProps) {
  /*
   * Start with null so the server and client initially
   * render the same HTML. The countdown is calculated
   * after hydration.
   */
  const [timeRemaining, setTimeRemaining] =
    useState<ReturnType<typeof getTimeRemaining>>(
      null
    );

  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const result = getTimeRemaining(
        task.expires_at
      );

      setTimeRemaining(result);
      setExpired(Boolean(result?.expired));
    };

    updateTimer();

    if (!task.expires_at) {
      return;
    }

    const interval = window.setInterval(
      updateTimer,
      1000
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [task.expires_at]);

  const countries = useMemo(
    () => normalizeList(task.countries),
    [task.countries]
  );

  const carriers = useMemo(
    () => normalizeList(task.carriers),
    [task.carriers]
  );

  const platforms = useMemo(
    () => normalizeList(task.platforms),
    [task.platforms]
  );

  const connectionTypes = useMemo(
    () => normalizeList(task.connection_types),
    [task.connection_types]
  );

  if (expired) {
    return null;
  }

  const reward = Number(task.user_reward ?? 0);

  return (
    <article
      className={`
        overflow-hidden rounded-2xl
        border border-slate-200
        bg-white shadow-sm
        transition hover:border-blue-300
        hover:shadow-md
        ${mobile ? "h-full" : ""}
      `}
    >
      <div
        className={`
          p-5 sm:p-6
          ${mobile ? "flex min-h-[340px] flex-col" : ""}
        `}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {task.category && (
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {task.category}
                </span>
              )}

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {task.provider}
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {task.title}
            </h2>

            {task.description && (
              <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-slate-500">
                {task.description}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-2xl font-bold text-slate-900">
              {task.currency === "USD" ? "$" : ""}
              {reward.toFixed(2)}
            </p>

            <p className="text-xs text-slate-500">
              Your reward
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {countries.length > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <Globe2 size={14} />
              {countries.join(", ")}
            </div>
          )}

          {platforms.length > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <Smartphone size={14} />
              {platforms.join(", ")}
            </div>
          )}

          {carriers.length > 0 && (
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              📡 {carriers.join(", ")}
            </div>
          )}

          {connectionTypes.length > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <Wifi size={14} />
              {connectionTypes.join(", ")}
            </div>
          )}

          {task.language && (
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              {task.language}
            </div>
          )}
        </div>

        <div
          className={`
            mt-6 flex gap-4
            border-t border-slate-100 pt-5
            ${
              mobile
                ? "mt-auto flex-col"
                : "items-center justify-between"
            }
          `}
        >
          <div className="flex flex-wrap items-center gap-4">
            {timeRemaining && (
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-600">
                <Clock3 size={16} />
                {timeRemaining.text}
              </div>
            )}

            {task.completion_window_minutes && (
              <div className="text-xs text-slate-500">
                {task.completion_window_minutes} min
                completion window
              </div>
            )}

            {task.proof_required && (
              <div className="text-xs font-medium text-slate-500">
                Proof required
              </div>
            )}
          </div>

          <Link
            href={`/participant/tasks/${task.id}`}
            className="
              inline-flex items-center justify-center
              gap-2 rounded-xl
              bg-blue-600 px-5 py-3
              text-sm font-semibold text-white
              transition hover:bg-blue-700
            "
          >
            View Task
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}