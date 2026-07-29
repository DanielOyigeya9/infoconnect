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

  useEffect(() => {
    loadSurveys();
  }, []);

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
    return <p>Loading surveys...</p>;
  }

  if (surveys.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-16 text-center">

        <h2 className="text-2xl font-bold">
          No Surveys Available
        </h2>

        <p className="mt-3 text-slate-500">
          Check back later.
        </p>

      </div>
    );
  }

  return (
    <div className="grid gap-6">

      {surveys.map((survey) => (
        <SurveyItem
          key={survey.id}
          survey={survey}
        />
      ))}

    </div>
    
  );
  
}