"use client";

import Link from "next/link";
import { Clock, DollarSign } from "lucide-react";

export default function SurveyItem({
  survey,
}: any) {
  return (
    <div className="rounded-2xl border bg-white p-8 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <h2 className="text-2xl font-bold">
            {survey.title}
          </h2>

          <p className="mt-3 text-slate-500">
            {survey.description}
          </p>

          <div className="mt-6 flex gap-6">

            <div className="flex items-center gap-2">

              <DollarSign size={18} />

              ${survey.reward}

            </div>

            <div className="flex items-center gap-2">

              <Clock size={18} />

              {survey.estimated_minutes} mins

            </div>

          </div>

        </div>

        <Link
          href={`/participant/surveys/${survey.id}`}
          className="rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Start Survey
        </Link>

      </div>

    </div>
  );
}