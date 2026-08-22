import { createClient } from "@/lib/supabase/server";
import SurveyPlayer from "@/components/surveys/SurveyPlayer";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function SurveyPage({
  params,
}: Props) {
  const { id } = await params;

  const supabase = await createClient();

  // Load survey
  const { data: survey } = await supabase
    .from("surveys")
    .select("*")
    .eq("id", id)
    .single();

  if (!survey) {
    notFound();
  }

  // Load questions
  const { data: questions } = await supabase
    .from("survey_questions")
    .select("*")
    .eq("survey_id", id)
    .order("position");

  // Load options
  const { data: options } = await supabase
    .from("survey_options")
    .select("*")
    .order("position");

  return (
    <SurveyPlayer
      survey={survey}
      questions={questions ?? []}
      options={options ?? []}
    />
  );
}