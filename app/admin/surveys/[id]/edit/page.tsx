import { createClient } from "@/lib/supabase/server";
import QuestionBuilder from "@/components/admin/QuestionBuilder";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditSurveyPage({
  params,
}: Props) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: survey } = await supabase
    .from("surveys")
    .select("*")
    .eq("id", id)
    .single();

  if (!survey) {
    return (
      <div className="p-10">
        Survey not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-8">

      <h1 className="text-4xl font-bold">
        {survey.title}
      </h1>

      <p className="mt-2 text-slate-500">
        {survey.description}
      </p>

      <QuestionBuilder survey={survey} />

    </div>
  );
}