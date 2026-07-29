"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export function useSurveyAnswers(responseId: string) {
  const [loading, setLoading] = useState(false);

  async function loadAnswer(questionId: string) {
    const { data } = await supabase
      .from("survey_answers")
      .select("answer")
      .eq("response_id", responseId)
      .eq("question_id", questionId)
      .maybeSingle();

    return data?.answer ?? "";
  }

  async function loadAllAnswers() {
    const { data } = await supabase
      .from("survey_answers")
      .select("*")
      .eq("response_id", responseId);

    return data ?? [];
  }

  async function saveAnswer(
    questionId: string,
    answer: string
  ) {
    setLoading(true);

    const { data: existing } = await supabase
      .from("survey_answers")
      .select("id")
      .eq("response_id", responseId)
      .eq("question_id", questionId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("survey_answers")
        .update({
          answer,
        })
        .eq("id", existing.id);
    } else {
      await supabase
        .from("survey_answers")
        .insert({
          response_id: responseId,
          question_id: questionId,
          answer,
        });
    }

    setLoading(false);
  }

  async function finishSurvey() {
    setLoading(true);

    const response = await fetch("/api/surveys/finish", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        responseId,
      }),
    });

    const result = await response.json();

    setLoading(false);

    if (!response.ok) {
      throw new Error(result.error);
    }

    return result;
  }

  return {
    loading,
    loadAnswer,
    loadAllAnswers,
    saveAnswer,
    finishSurvey,
  };
}