"use client";

import Link from "next/link";
import { Clock, DollarSign } from "lucide-react";

export default function SurveyItem({
  survey,
}: any) {
  return (
    <div className="w-full max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

      <div className="flex w-full min-w-0 flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">

        {/* Survey Information */}
        <div className="min-w-0 flex-1">

          <h2 className="break-words text-xl font-bold text-slate-900 sm:text-2xl">
            {survey.title}
          </h2>

          <p className="mt-3 break-words text-sm leading-6 text-slate-500 sm:text-base">
            {survey.description}
          </p>

          {/* Survey Details */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-700 sm:mt-6">

            <div className="flex items-center gap-2 whitespace-nowrap">
              <DollarSign size={18} />
              <span>${survey.reward}</span>
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap">
              <Clock size={18} />
              <span>{survey.estimated_minutes} mins</span>
            </div>

          </div>

        </div>

        {/* Start Survey Button */}
        <Link
          href={`/participant/surveys/${survey.id}`}
          className="flex w-full shrink-0 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:w-auto sm:min-w-[130px]"
        >
          Start Survey
        </Link>

      </div>

    </div>
  );
}