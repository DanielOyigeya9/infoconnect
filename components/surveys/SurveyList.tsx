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

      

    </div>
  );
}