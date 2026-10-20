import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import {
  ArrowLeft,
  User,
  ClipboardList,
  Calendar,
  DollarSign,
} from "lucide-react";

interface Props {
  params: Promise<{
    surveyId: string;
    responseId: string;
  }>;
}

export default async function ResponseDetailsPage({
  params,
}: Props) {
  const { surveyId, responseId } = await params;

  const supabase = await createClient();

  //--------------------------------------------------
  // Survey
  //--------------------------------------------------

  const { data: survey } = await supabase
    .from("surveys")
    .select("*")
    .eq("id", surveyId)
    .single();

  if (!survey) notFound();

  //--------------------------------------------------
  // Response
  //--------------------------------------------------

  const { data: response } = await supabase
    .from("survey_responses")
    .select("*")
    .eq("id", responseId)
    .single();

  if (!response) notFound();

  //--------------------------------------------------
  // Participant
  //--------------------------------------------------

  const { data: participant } = await supabase
    .from("profiles")
    .select("full_name,country")
    .eq("id", response.user_id)
    .single();

  //--------------------------------------------------
  // Questions
  //--------------------------------------------------

  const { data: questions } = await supabase
    .from("survey_questions")
    .select("*")
    .eq("survey_id", surveyId)
    .order("position");

  //--------------------------------------------------
  // Answers
  //--------------------------------------------------

  const { data: answers } = await supabase
    .from("survey_answers")
    .select("*")
    .eq("response_id", responseId);

  const answerMap =
    answers?.reduce(
      (acc: Record<string, string>, answer: any) => {
        acc[answer.question_id] = answer.answer;
        return acc;
      },
      {}
    ) ?? {};

  //--------------------------------------------------
  // Options — choice questions store the option ID,
  // so map id -> text to show the real answer here
  // (mirrors the CSV export logic).
  //--------------------------------------------------

  const questionIds =
    questions?.map((q: any) => q.id) ?? [];

  const { data: options } =
    questionIds.length > 0
      ? await supabase
          .from("survey_options")
          .select("id,option_text")
          .in("question_id", questionIds)
      : { data: [] };

  const optionText = new Map<string, string>();

  options?.forEach((option: any) => {
    optionText.set(option.id, option.option_text);
  });

  // Resolve a stored answer (may be an option id, a
  // JSON array of ids, or free text) into display text.
  function displayAnswer(question: any, raw: string) {
    if (question.type === "radio" || question.type === "select") {
      return optionText.get(raw) ?? raw;
    }

    if (question.type === "checkbox") {
      try {
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
          return parsed
            .map((id: string) => optionText.get(id) ?? id)
            .join(", ");
        }
      } catch {
        // Not JSON — fall through to plain text.
      }
    }

    return raw;
  }

  return (
    <div className="space-y-8">

      <Link
        href={`/admin/responses/${surveyId}`}
        className="inline-flex items-center gap-2 text-blue-600 hover:underline"
      >
        <ArrowLeft size={18} />
        Back to Responses
      </Link>

      <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">

        <h1 className="text-4xl font-bold">
          Survey Response
        </h1>

        <p className="mt-2 text-blue-100">
          {survey.title}
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-4">

        <div className="rounded-2xl bg-white p-6 shadow">

          <User
            size={34}
            className="mb-4 text-blue-600"
          />

          <p className="text-slate-500">
            Participant
          </p>

          <h2 className="mt-2 text-xl font-bold">
            {participant?.full_name}
          </h2>

          <p className="text-sm text-slate-500">
            {participant?.country}
          </p>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <DollarSign
            size={34}
            className="mb-4 text-green-600"
          />

          <p className="text-slate-500">
            Reward
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            ${Number(response.reward).toFixed(2)}
          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <ClipboardList
            size={34}
            className="mb-4 text-purple-600"
          />

          <p className="text-slate-500">
            Status
          </p>

          <h2 className="mt-2 text-xl font-bold capitalize">
            {response.status}
          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <Calendar
            size={34}
            className="mb-4 text-orange-500"
          />

          <p className="text-slate-500">
            Submitted
          </p>

          <h2 className="mt-2 text-lg font-bold">
            {response.completed_at
              ? new Date(
                  response.completed_at
                ).toLocaleString()
              : "-"}
          </h2>

        </div>

      </div>

      <div className="rounded-2xl bg-white p-6 shadow">

        <h2 className="mb-8 text-2xl font-bold">
          Answers
        </h2>
                {questions && questions.length > 0 ? (

          <div className="space-y-6">

            {questions.map((question: any, index: number) => (

              <div
                key={question.id}
                className="rounded-xl border border-slate-200 p-6"
              >

                <div className="mb-4 flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">

                    {index + 1}

                  </div>

                  <div>

                    <h3 className="text-lg font-semibold">

                      {question.question}

                    </h3>

                    <p className="text-sm capitalize text-slate-500">

                      {question.type}

                    </p>

                  </div>

                </div>

                <div className="rounded-lg bg-slate-50 p-4">

                  {answerMap[question.id] ? (

                    <p className="whitespace-pre-wrap break-words text-slate-700">

                      {displayAnswer(
                        question,
                        answerMap[question.id]
                      )}

                    </p>

                  ) : (

                    <p className="italic text-slate-400">

                      No answer submitted

                    </p>

                  )}

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="rounded-xl border border-dashed p-10 text-center">

            <ClipboardList
              size={48}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 text-slate-500">

              This survey has no questions.

            </p>

          </div>

        )}

      </div>

    </div>
  );
}