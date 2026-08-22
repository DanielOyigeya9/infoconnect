import Link from "next/link";

export default function TheoremReachPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <Link
          href="/surveys"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back to surveys
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-50 p-3">
              <img
                src="/providers/theoremreach.png"
                alt="TheoremReach"
                className="max-h-12 max-w-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                TheoremReach Surveys
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Find available surveys and earn rewards through InfoConnect.
              </p>
            </div>
          </div>

          <div className="mt-8 flex min-h-[400px] items-center justify-center rounded-xl bg-slate-50 p-6 text-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Surveys are coming soon
              </h2>

              <p className="mt-2 max-w-md text-sm text-slate-500">
                TheoremReach is being connected to InfoConnect. Your rewards
                integration is already being prepared.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}