import { FileText, Circle } from "lucide-react";

interface Props {
  title: string;
  description: string;
  questionCount: number;
}

export default function SurveyHeader({
  title,
  description,
  questionCount,
}: Props) {
  return (
    <div className="mb-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <div className="mb-3 flex items-center gap-2">

            <FileText className="text-blue-600" size={22} />

            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700 flex items-center gap-2">
              <Circle size={8} fill="currentColor" />
              Draft
            </span>

          </div>

          <h1 className="text-4xl font-bold text-slate-900">
            {title}
          </h1>

          <p className="mt-3 max-w-3xl text-slate-500">
            {description}
          </p>

        </div>

        <div className="rounded-2xl bg-slate-100 px-6 py-4 text-center">

          <p className="text-sm text-slate-500">
            Questions
          </p>

          <h2 className="text-3xl font-bold">
            {questionCount}
          </h2>

        </div>

      </div>

    </div>
  );
}