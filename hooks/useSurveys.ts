"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export interface Survey {
  id: string;
  provider: string;
  company_id: string | null;
  title: string;
  description: string;
  reward: number;
  estimated_minutes: number;
  status: string;
  external_url: string | null;
  owner_type: string | null;
  source_id: string | null;
  created_at: string;
}

export function useSurveys() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadSurveys() {
    setLoading(true);

    const { data, error } = await supabase
      .from("surveys")
      .select("*")
      .eq("status", "active")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(error);
      setSurveys([]);
    } else {
      setSurveys(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadSurveys();
  }, []);

  return {
    surveys,
    loading,
    refresh: loadSurveys,
  };
}