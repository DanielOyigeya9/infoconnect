"use client";

import Link from "next/link";
import {
  CheckCircle2,
  CircleDashed,
  ArrowRight,
  Rocket,
} from "lucide-react";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function OnboardingChecklist() {
  const {
    steps,
    completedCount,
    total,
    allDone,
    loading,
  } = useOnboarding();

  // Hide entirely once everything's done (or while loading).
  if (loading || allDone || total === 0) {
    return null;
  }

  const percent = Math.round((completedCount / total) * 100);
  const nextId =
    steps.find((step) => !step.done)?.id ?? null;

  return (
    <section className="animate-rise-in rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Rocket size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Get the most out of OPINIX
            </h2>

            <p className="text-sm text-slate-500">
              {completedCount} of {total} done — a few quick wins
              to unlock more rewards.
            </p>
          </div>
        </div>

        <span className="hidden shrink-0 text-2xl font-extrabold tabular-nums text-blue-600 sm:block">
          {percent}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Steps */}
      <ul className="mt-5 space-y-2">
        {steps.map((step) => {
          const isNext = step.id === nextId;

          return (
            <li
              key={step.id}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                isNext
                  ? "bg-blue-50/60 ring-1 ring-blue-100"
                  : "hover:bg-slate-50"
              }`}
            >
              {/* Status icon */}
              {step.done ? (
                <CheckCircle2
                  size={22}
                  className="shrink-0 text-green-500"
                />
              ) : (
                <CircleDashed
                  size={22}
                  className={`shrink-0 ${
                    isNext ? "text-blue-500" : "text-slate-300"
                  }`}
                />
              )}

              {/* Text */}
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-semibold ${
                    step.done
                      ? "text-slate-400 line-through"
                      : "text-slate-800"
                  }`}
                >
                  {step.title}
                </p>

                {!step.done && (
                  <p className="truncate text-xs text-slate-500">
                    {step.description}
                  </p>
                )}
              </div>

              {/* CTA */}
              {!step.done && (
                <Link
                  href={step.href}
                  className={`group flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    isNext
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {step.ctaLabel}

                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
