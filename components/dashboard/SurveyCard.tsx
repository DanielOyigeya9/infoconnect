import Link from "next/link";
import { Globe, Clock3, ArrowRight } from "lucide-react";

interface SurveyCardProps {
  title: string;
  description: string;
  buttonText: string;
  onClick?: () => void;
}

export default function SurveyCard({
  title,
  description,
  buttonText,
  onClick,
}: SurveyCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-lg">

      <div className="flex items-start justify-between">

        <div>

          <h3 className="text-2xl font-bold">
            {title}
          </h3>

          <p className="mt-2 text-slate-500">
            {description}
          </p>

        </div>

        <div className="rounded-xl bg-blue-100 p-4">
          🌍
        </div>

      </div>

      <div className="mt-6 flex flex-wrap gap-3">

        <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm">
          <Globe size={16} />
          Worldwide
        </div>

        <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm">
          <Clock3 size={16} />
          5–20 min
        </div>

      </div>

    <Link
  href="/participant/surveys/cpx"
  className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
>
  {buttonText}

  <ArrowRight size={18} />
</Link>
    </div>
  );
}