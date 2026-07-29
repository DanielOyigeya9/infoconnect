import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  ClipboardList,
  ArrowRight,
  Building2,
  DollarSign,
  CheckCircle,
} from "lucide-react";

export default async function ResponsesPage() {
  const supabase = await createClient();

  //---------------------------------------------------
  // Load Surveys
  //---------------------------------------------------

  const { data: surveys } = await supabase
    .from("surveys")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  //---------------------------------------------------
  // Load Response Counts
  //---------------------------------------------------

  const { data: responses } = await supabase
    .from("survey_responses")
    .select("survey_id");

  const responseCounts =
    responses?.reduce(
      (
        acc: Record<string, number>,
        response: any
      ) => {
        acc[response.survey_id] =
          (acc[response.survey_id] || 0) + 1;

        return acc;
      },
      {}
    ) ?? {};

  return (
    <div className="space-y-8">

      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white">

        <h1 className="text-4xl font-bold">

          Survey Responses

        </h1>

        <p className="mt-2 text-blue-100">

          Browse every survey and view participant responses.

        </p>

      </div>

      <div className="space-y-5">

        {surveys && surveys.length > 0 ? (

          surveys.map((survey: any) => (

            <div
              key={survey.id}
              className="rounded-2xl bg-white p-6 shadow-sm border"
            >

              <div className="flex items-center justify-between">

                <div className="space-y-4">

                  <h2 className="text-2xl font-bold">

                    {survey.title}

                  </h2>

                  <div className="flex flex-wrap gap-6 text-sm">

                    <div className="flex items-center gap-2">

                      <Building2 size={18} />

                      {survey.provider}

                    </div>

                    <div className="flex items-center gap-2">

                      <DollarSign size={18} />

                      ${survey.reward}

                    </div>

                    <div className="flex items-center gap-2">

                      <ClipboardList size={18} />

                      {responseCounts[survey.id] ?? 0}
                      {" "}
                      Responses

                    </div>

                    <div className="flex items-center gap-2">

                      <CheckCircle size={18} />

                      <span className="capitalize">

                        {survey.status}

                      </span>

                    </div>

                  </div>

                </div>

                <Link
                  href={`/admin/responses/${survey.id}`}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  View
                  <ArrowRight size={18} />
                </Link>

              </div>

            </div>

          ))

        ) : (

          <div className="rounded-2xl border border-dashed p-12 text-center">

            <ClipboardList
              size={50}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 text-slate-500">

              No surveys available.

            </p>

          </div>

        )}

      </div>

    </div>
  );
}