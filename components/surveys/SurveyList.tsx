"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import SurveyItem from "./SurveyItem";

interface Survey {
  id: string;
  title: string;
  description: string;
  reward: number;
  estimated_minutes: number;
}

export default function SurveyList() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  // -----------------------------
  // Wannads
  // -----------------------------

  const [showWannads, setShowWannads] = useState(false);

  // -----------------------------
  // RapidoReach
  // -----------------------------

  const [showRapidoReach, setShowRapidoReach] = useState(false);
  const [rapidoReachUserId, setRapidoReachUserId] = useState("");
  const [rapidoReachLoading, setRapidoReachLoading] =
    useState(false);
  const [rapidoReachError, setRapidoReachError] =
    useState("");

  // -----------------------------
  // InfoConnect user
  // -----------------------------

  const [userId, setUserId] = useState("");

  useEffect(() => {
    loadSurveys();
    loadUser();
  }, []);

  // -----------------------------
  // Load authenticated user
  // -----------------------------

  async function loadUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      setUserId(user.id);
    }
  }

  // -----------------------------
  // Load internal surveys
  // -----------------------------

  async function loadSurveys() {
    try {
      const { data, error } = await supabase
        .from("surveys")
        .select("*")
        .eq("status", "published")
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        console.error(
          "Error loading surveys:",
          error
        );

        setSurveys([]);
      } else {
        setSurveys(data || []);
      }
    } catch (error) {
      console.error(
        "Unexpected survey loading error:",
        error
      );

      setSurveys([]);
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // Load RapidoReach user ID
  // -----------------------------

  async function loadRapidoReach() {
    setRapidoReachLoading(true);
    setRapidoReachError("");

    try {
      const response = await fetch(
        "/api/rapidoreach/user",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Unable to connect to RapidoReach."
        );
      }

      if (!data?.userId) {
        throw new Error(
          "RapidoReach user ID was not generated."
        );
      }

      setRapidoReachUserId(data.userId);
      setShowRapidoReach(true);
    } catch (error) {
      console.error(
        "RapidoReach initialization error:",
        error
      );

      setRapidoReachError(
        error instanceof Error
          ? error.message
          : "Unable to load RapidoReach surveys."
      );
    } finally {
      setRapidoReachLoading(false);
    }
  }

  // -----------------------------
  // Loading state
  // -----------------------------

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-10 shadow-sm">
        <p className="text-center text-slate-500">
          Loading surveys...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">

      {/* ================================================== */}
      {/* INTERNAL SURVEYS */}
      {/* ================================================== */}

      <section>

        <div className="mb-6 flex items-center justify-between">

          <div>

            <h2 className="text-2xl font-bold text-slate-900">
              Internal Surveys
            </h2>

            <p className="mt-1 text-slate-500">
              Complete surveys created directly by
              InfoConnect.
            </p>

          </div>

        </div>

        {surveys.length > 0 ? (

          <div className="grid gap-6">

            {surveys.map((survey) => (
              <SurveyItem
                key={survey.id}
                survey={survey}
              />
            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">

            <h3 className="text-2xl font-bold text-slate-900">
              No Internal Surveys Available
            </h3>

            <p className="mt-3 text-slate-500">
              Don't worry! You can still earn money
              through our trusted survey partners below.
            </p>

          </div>

        )}

      </section>


      {/* ================================================== */}
      {/* SURVEY PARTNERS */}
      {/* ================================================== */}

      <section>

        <h2 className="text-2xl font-bold text-slate-900">
          Survey Partners
        </h2>

        <p className="mt-2 text-slate-500">
          Complete surveys from our survey partners
          and receive rewards in your InfoConnect wallet.
        </p>


        <div className="mt-8 grid gap-6">


          {/* ================================================== */}
          {/* WANNADS */}
          {/* ================================================== */}

          <div className="rounded-2xl border bg-white p-8 shadow-sm">

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

              <div>

                <div className="flex items-center gap-3">

                  <h3 className="text-2xl font-bold">
                    🟢 Wannads
                  </h3>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    ONLINE
                  </span>

                </div>

                <p className="mt-3 max-w-xl text-slate-500">
                  Complete surveys and offers provided
                  by Wannads. Rewards are credited
                  directly into your InfoConnect wallet.
                </p>

              </div>


              <button
                onClick={() =>
                  setShowWannads(!showWannads)
                }
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                {showWannads
                  ? "Hide Surveys"
                  : "Start Surveys"}
              </button>

            </div>


            {showWannads && (

              <div className="mt-8 overflow-hidden rounded-xl border">

                <iframe
                  title="Wannads SurveyWall"
                  src={`https://earn.wannads.com/surveywall?apiKey=${process.env.NEXT_PUBLIC_WANNADS_API_KEY || ""}&userId=${encodeURIComponent(
                    userId
                  )}`}
                  style={{
                    width: "100%",
                    height: "900px",
                    border: "none",
                  }}
                />

              </div>

            )}

          </div>


          {/* ================================================== */}
          {/* RAPIDOREACH */}
          {/* ================================================== */}

          <div className="rounded-2xl border bg-white p-8 shadow-sm">

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

              <div>

                <div className="flex items-center gap-3">

                  <h3 className="text-2xl font-bold">
                    🟠 RapidoReach
                  </h3>

                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                    ONLINE
                  </span>

                </div>

                <p className="mt-3 max-w-xl text-slate-500">
                  Complete available RapidoReach
                  surveys and earn rewards directly
                  through InfoConnect.
                </p>

              </div>


              <button
                onClick={() => {

                  if (showRapidoReach) {
                    setShowRapidoReach(false);
                    return;
                  }

                  loadRapidoReach();

                }}
                disabled={rapidoReachLoading}
                className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {rapidoReachLoading
                  ? "Loading..."
                  : showRapidoReach
                  ? "Hide Surveys"
                  : "Start Surveys"}

              </button>

            </div>


            {/* RapidoReach error */}

            {rapidoReachError && (

              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">

                <h4 className="font-semibold text-red-700">
                  Unable to load RapidoReach
                </h4>

                <p className="mt-1 text-sm text-red-600">
                  {rapidoReachError}
                </p>

                <button
                  onClick={loadRapidoReach}
                  className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Try Again
                </button>

              </div>

            )}


            {/* RapidoReach iframe */}

            {showRapidoReach &&
              rapidoReachUserId && (

                <div className="mt-8 overflow-hidden rounded-xl border bg-white">

                  <iframe
                    title="RapidoReach SurveyWall"
                    src={`https://www.rapidoreach.com/ofw/?userId=${encodeURIComponent(
                      rapidoReachUserId
                    )}`}
                    className="block w-full border-0"
                    style={{
                      height: "2500px",
                    }}
                    allow="clipboard-write"
                  />

                </div>

              )}

          </div>


          {/* ================================================== */}
          {/* BITLABS */}
          {/* ================================================== */}

          <div className="rounded-2xl border bg-slate-50 p-8">

            <div className="flex items-center justify-between">

              <div>

                <h3 className="text-xl font-bold">
                  🔵 BitLabs
                </h3>

                <p className="mt-2 text-slate-500">
                  Premium surveys with higher payouts.
                </p>

              </div>

              <span className="rounded-full bg-slate-200 px-4 py-1 text-xs font-semibold text-slate-700">
                COMING SOON
              </span>

            </div>

          </div>


          {/* ================================================== */}
          {/* CPX RESEARCH */}
          {/* ================================================== */}

          <div className="rounded-2xl border bg-slate-50 p-8">

            <div className="flex items-center justify-between">

              <div>

                <h3 className="text-xl font-bold">
                  🟣 CPX Research
                </h3>

                <p className="mt-2 text-slate-500">
                  High-quality global survey
                  opportunities.
                </p>

              </div>

              <span className="rounded-full bg-slate-200 px-4 py-1 text-xs font-semibold text-slate-700">
                COMING SOON
              </span>

            </div>

          </div>


        </div>

      </section>

    </div>
  );
}