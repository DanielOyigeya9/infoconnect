import { SupabaseClient } from "@supabase/supabase-js";

interface CompleteSurveyParams {
  supabase: SupabaseClient;
  responseId: string;
}

export async function completeSurvey({
  supabase,
  responseId,
}: CompleteSurveyParams) {
  // ---------------------------------------
  // Load Survey Response
  // ---------------------------------------

  const { data: response, error } = await supabase
    .from("survey_responses")
    .select("*")
    .eq("id", responseId)
    .single();

  if (error || !response) {
    throw new Error("Survey response not found.");
  }

  // ---------------------------------------
  // Prevent duplicate completion
  // ---------------------------------------

  if (response.status === "completed") {
    throw new Error("Survey already completed.");
  }

  // ---------------------------------------
  // Mark completed
  // ---------------------------------------

  const { error: updateError } = await supabase
    .from("survey_responses")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", responseId);

  if (updateError) {
    throw updateError;
  }

  return response;
}

interface HasCompletedSurveyParams {
  supabase: SupabaseClient;
  surveyId: string;
  userId: string;
}

export async function hasCompletedSurvey({
  supabase,
  surveyId,
  userId,
}: HasCompletedSurveyParams) {
  const { data } = await supabase
    .from("survey_responses")
    .select("id")
    .eq("survey_id", surveyId)
    .eq("user_id", userId)
    .eq("status", "completed")
    .maybeSingle();

  return !!data;
}

interface HasStartedSurveyParams {
  supabase: SupabaseClient;
  surveyId: string;
  userId: string;
}

export async function hasStartedSurvey({
  supabase,
  surveyId,
  userId,
}: HasStartedSurveyParams) {
  const { data } = await supabase
    .from("survey_responses")
    .select("id")
    .eq("survey_id", surveyId)
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .maybeSingle();

  return !!data;
}

interface GetSurveyResponseParams {
  supabase: SupabaseClient;
  surveyId: string;
  userId: string;
}

export async function getSurveyResponse({
  supabase,
  surveyId,
  userId,
}: GetSurveyResponseParams) {
  const { data } = await supabase
    .from("survey_responses")
    .select("*")
    .eq("survey_id", surveyId)
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .maybeSingle();

  return data;
}