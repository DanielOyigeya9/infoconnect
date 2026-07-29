interface Props {
  current: number;
  total: number;
}

export default function SurveyProgress({
  current,
  total,
}: Props) {
  const progress =
    total === 0 ? 0 : ((current + 1) / total) * 100;

  return (
    <div className="mt-8">

      <div className="mb-2 flex justify-between text-sm">

        <span>
          Question {current + 1} of {total}
        </span>

        <span>
          {Math.round(progress)}%
        </span>

      </div>

      <div className="h-3 rounded-full bg-slate-200">

        <div
          className="h-3 rounded-full bg-blue-600 transition-all duration-300"
          style={{
            width: `${progress}%`,
          }}
        />

      </div>

    </div>
  );
}