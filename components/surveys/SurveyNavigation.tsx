interface Props {
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
  loading?: boolean;
}

export default function SurveyNavigation({
  isFirst,
  isLast,
  onPrevious,
  onNext,
  onFinish,
  loading = false,
}: Props) {
  return (
    <div className="mt-10 flex justify-between">

      <button
        disabled={isFirst || loading}
        onClick={onPrevious}
        className="rounded-xl border px-6 py-3 disabled:opacity-50"
      >
        Previous
      </button>

      {isLast ? (

        <button
          disabled={loading}
          onClick={onFinish}
          className="rounded-xl bg-green-600 px-8 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Finish Survey"}
        </button>

      ) : (

        <button
          disabled={loading}
          onClick={onNext}
          className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Next
        </button>

      )}

    </div>
  );
}