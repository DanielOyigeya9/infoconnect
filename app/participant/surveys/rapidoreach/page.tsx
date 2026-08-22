"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function RapidoReachPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadRapidoReach() {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        "/api/rapidoreach/user",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      console.log("RapidoReach User ID response:", {
        status: response.status,
        data,
      });

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Request failed with status ${response.status}`
        );
      }

      if (!data?.userId) {
        throw new Error(
          "RapidoReach did not return a User ID."
        );
      }

      setUserId(data.userId);
    } catch (err) {
      console.error(
        "RapidoReach loading error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load RapidoReach surveys."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRapidoReach();
  }, []);

  const iframeUrl = userId
    ? `https://www.rapidoreach.com/ofw/?userId=${encodeURIComponent(
        userId
      )}`
    : null;

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto w-full max-w-6xl">

        {/* Back */}
        <Link
          href="/participant/surveys"
          className="mb-4 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 hover:bg-white hover:text-slate-900"
        >
          ← Back to surveys
        </Link>

        {/* Header */}
        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-4">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-2 sm:h-16 sm:w-16">
              <img
                src="/providers/rapidoreach.png"
                alt="RapidoReach"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                RapidoReach Surveys
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Complete surveys and earn rewards directly
                into your InfoConnect wallet.
              </p>
            </div>

          </div>
        </div>

        {/* Survey area */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {loading && (
            <div className="flex min-h-[500px] items-center justify-center p-6">
              <div className="text-center">

                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />

                <p className="mt-4 text-sm font-medium text-slate-700">
                  Loading RapidoReach...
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
                  onClick={loadRapidoReach}
                  className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Try again
                </button>

              </div>
            </div>
          )}

          {!loading && !error && iframeUrl && (
            <iframe
              src={iframeUrl}
              title="RapidoReach Rewards Center"
              className="block h-[2500px] w-full border-0"
              frameBorder="0"
              scrolling="no"
              allow="clipboard-write"
            />
          )}

        </div>
      </div>
    </main>
  );
}