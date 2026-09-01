"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/dashboardlayout";
import { RefreshCw } from "lucide-react";

export default function TheoremReachPage() {
  const [iframeUrl, setIframeUrl] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  async function loadTheoremReach() {
    try {
      setLoading(true);
      setError(null);
      setIframeUrl(null);

      const response = await fetch(
        "/api/theoremreach/entry",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data =
        await response.json();

      console.log(
        "TheoremReach entry response:",
        {
          status: response.status,
          data,
        }
      );

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Request failed with status ${response.status}`
        );
      }

      if (!data?.iframeUrl) {
        throw new Error(
          "TheoremReach did not return a survey URL."
        );
      }

      setIframeUrl(
        data.iframeUrl
      );
    } catch (err) {
      console.error(
        "TheoremReach loading error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load TheoremReach surveys."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTheoremReach();
  }, []);

  return (
    <DashboardLayout>
      <div className="w-full max-w-7xl space-y-6">

        {/* Back */}
        <Link
          href="/participant/surveys"
          className="inline-flex items-center rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
        >
          ← Back to surveys
        </Link>

        {/* Header */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-center gap-4">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-2 sm:h-16 sm:w-16">

              <img
                src="/providers/theoremreach.png"
                alt="TheoremReach"
                className="max-h-full max-w-full object-contain"
              />

            </div>

            <div>

              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                TheoremReach Surveys
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Complete surveys and earn rewards
                directly into your InfoConnect wallet.
              </p>

            </div>

          </div>

        </section>

        {/* Survey wall */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {loading && (
            <div className="flex min-h-[600px] items-center justify-center p-6">

              <div className="text-center">

                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-slate-400"
                />

                <p className="mt-4 text-sm font-medium text-slate-700">
                  Loading TheoremReach surveys...
                </p>

              </div>

            </div>
          )}

          {!loading && error && (
            <div className="flex min-h-[500px] items-center justify-center p-6 text-center">

              <div className="max-w-md">

                <h2 className="text-lg font-semibold text-slate-900">
                  Unable to load surveys
                </h2>

                <p className="mt-2 text-sm text-red-500">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={loadTheoremReach}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  <RefreshCw size={16} />
                  Try again
                </button>

              </div>

            </div>
          )}

          {!loading &&
            !error &&
            iframeUrl && (
              <iframe
                src={iframeUrl}
                title="TheoremReach Surveys"
                className="block min-h-[900px] w-full border-0"
                frameBorder="0"
                scrolling="auto"
                allow="clipboard-write"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation"
              />
            )}

        </section>

      </div>
    </DashboardLayout>
  );
}