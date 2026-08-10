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

  const [showWannads, setShowWannads] = useState(false);
  const [userId, setUserId] = useState("");

  useEffect(() => {
    loadSurveys();
    loadUser();
  }, []);

  async function loadUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      setUserId(user.id);
    }
  }

  async function loadSurveys() {
    const { data } = await supabase
      .from("surveys")
      .select("*")
      .eq("status", "published")
      .order("created_at", {
        ascending: false,
      });

    setSurveys(data || []);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 shadow-sm border">
        <p className="text-center text-slate-500">
          Loading surveys...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">

      {/* ---------------------- */}
      {/* Internal Surveys */}
      {/* ---------------------- */}

      <section>

        <div className="mb-6 flex items-center justify-between">

          <div>

            <h2 className="text-2xl font-bold text-slate-900">
              Internal Surveys
            </h2>

            <p className="text-slate-500 mt-1">
              Complete surveys created directly by InfoConnect.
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
              Don't worry! You can still earn money through our trusted survey partners below.
            </p>

          </div>
        )}

      </section>

      {/* ---------------------- */}
      {/* Survey Partners */}
      {/* ---------------------- */}

      <section>

        <h2 className="text-2xl font-bold text-slate-900">
          Survey Partners
        </h2>

        <p className="mt-2 text-slate-500">
          Complete surveys from our verified partners and get rewarded instantly.
        </p>

        <div className="mt-8 grid gap-6">

          {/* ---------------------- */}
          {/* Wannads */}
          {/* ---------------------- */}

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

                <p className="mt-3 text-slate-500 max-w-xl">
                  Complete surveys and offers provided by Wannads.
                  Rewards are credited directly into your InfoConnect wallet.
                </p>

              </div>

              <button
                onClick={() => setShowWannads(!showWannads)}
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
                  src={`https://earn.wannads.com/surveywall?apiKey=${process.env.WANNADS_API_KEY}&userId=${userId}`}
                  style={{
                    width: "100%",
                    height: "900px",
                    border: "none",
                  }}
                />

              </div>

            )}

          </div>

          {/* ---------------------- */}
          {/* BitLabs */}
          {/* ---------------------- */}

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

          {/* ---------------------- */}
          {/* CPX */}
          {/* ---------------------- */}

          <div className="rounded-2xl border bg-slate-50 p-8">

            <div className="flex items-center justify-between">

              <div>

                <h3 className="text-xl font-bold">
                  🟣 CPX Research
                </h3>

                <p className="mt-2 text-slate-500">
                  High-quality global survey opportunities.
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