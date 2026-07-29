"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { toast } from "react-hot-toast/headless";

export function useSurveyResponse(
  surveyId: string,
  reward: number,
  provider: string
) {
  const [responseId, setResponseId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      // Has user already completed?

      const { data: completed } = await supabase
        .from("survey_responses")
        .select("id")
        .eq("survey_id", surveyId)
        .eq("user_id", user.id)
        .eq("status", "completed")
        .maybeSingle();

      if (completed) {
        toast.error("You have already completed this survey.");

        window.location.href =
          "/participant/surveys";

        return;
      }

      // Resume unfinished survey

      const { data: existing } = await supabase
        .from("survey_responses")
        .select("id")
        .eq("survey_id", surveyId)
        .eq("user_id", user.id)
        .eq("status", "in_progress")
        .maybeSingle();

      if (existing) {
        setResponseId(existing.id);
        setLoading(false);
        return;
      }

      // Create new response

      const { data: created, error } =
        await supabase
          .from("survey_responses")
          .insert({
            survey_id: surveyId,
            user_id: user.id,
            provider,
            reward,
            status: "in_progress",
          })
          .select("id")
          .single();

      if (error) {
        console.error(error);
      } else {
        setResponseId(created.id);
      }

      setLoading(false);
    }

    init();
  }, [surveyId]);

  return {
    responseId,
    loading,
  };
}