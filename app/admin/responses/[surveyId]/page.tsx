import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import {
  ArrowLeft,
  Eye,
  Download,
  Users,
  DollarSign,
  ClipboardCheck,
} from "lucide-react";

interface Props {
  params: Promise<{
    surveyId: string;
  }>;
}

export default async function SurveyResponsesPage({
  params,
}: Props) {
  const { surveyId } = await params;

  const supabase = await createClient();

  //--------------------------------------------------
  // Load Survey
  //--------------------------------------------------

  const { data: survey } = await supabase
    .from("surveys")
    .select("*")
    .eq("id", surveyId)
    .single();

  if (!survey) {
    notFound();
  }

  //--------------------------------------------------
  // Load Responses
  //--------------------------------------------------

  const { data: responses } = await supabase
    .from("survey_responses")
    .select("*")
    .eq("survey_id", surveyId)
    .order("completed_at", {
      ascending: false,
    });

  //--------------------------------------------------
  // Load Participant Names
  //--------------------------------------------------

  const userIds =
    responses?.map((r) => r.user_id) ?? [];

  const { data: profiles } = userIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", userIds)
    : { data: [] };

  const profileMap =
    profiles?.reduce(
      (acc: Record<string, string>, profile: any) => {
        acc[profile.id] = profile.full_name;
        return acc;
      },
      {}
    ) ?? {};

  return (
    <div className="space-y-8">

      <Link
        href="/admin/responses"
        className="inline-flex items-center gap-2 text-blue-600 hover:underline"
      >
        <ArrowLeft size={18} />
        Back to Surveys
      </Link>

      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white">

        <h1 className="text-4xl font-bold">
          {survey.title}
        </h1>

        <p className="mt-2 text-blue-100">
          Survey Responses
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-3">

        <div className="rounded-2xl bg-white p-6 shadow">

          <Users
            className="mb-4 text-blue-600"
            size={34}
          />

          <p className="text-slate-500">
            Total Responses
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {responses?.length ?? 0}
          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <DollarSign
            className="mb-4 text-green-600"
            size={34}
          />

          <p className="text-slate-500">
            Reward
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            ${Number(survey.reward).toFixed(2)}
          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <ClipboardCheck
            className="mb-4 text-purple-600"
            size={34}
          />

          <p className="text-slate-500">
            Provider
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            {survey.provider}
          </h2>

        </div>

      </div>

      <div className="rounded-2xl bg-white p-6 shadow">

        <div className="mb-6 flex items-center justify-between">

          <h2 className="text-2xl font-bold">
            Participants
          </h2>

         <Link
    href={`/api/admin/responses/export?surveyId=${surveyId}`}
    className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
>

    <Download size={18} />

    Export CSV

</Link>

        </div>
                {responses && responses.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="min-w-full">

              <thead>

                <tr className="border-b">

                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                    Participant
                  </th>

                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                    Status
                  </th>

                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                    Reward
                  </th>

                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600">
                    Completed
                  </th>

                  <th className="px-4 py-3 text-right text-sm font-semibold text-slate-600">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {responses.map((response: any) => (

                  <tr
                    key={response.id}
                    className="border-b hover:bg-slate-50"
                  >

                    <td className="px-4 py-4 font-medium">

                      {profileMap[response.user_id] ??
                        "Unknown Participant"}

                    </td>

                    <td className="px-4 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          response.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >

                        {response.status}

                      </span>

                    </td>

                    <td className="px-4 py-4">

                      $
                      {Number(
                        response.reward ??
                          survey.reward
                      ).toFixed(2)}

                    </td>

                    <td className="px-4 py-4 text-slate-500">

                      {response.completed_at
                        ? new Date(
                            response.completed_at
                          ).toLocaleString()
                        : "-"}

                    </td>

                    <td className="px-4 py-4 text-right">

                      <Link
                        href={`/admin/responses/${surveyId}/${response.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >

                        <Eye size={16} />

                        View Answers

                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed p-12 text-center">

            <Users
              size={48}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 text-slate-500">

              No responses have been submitted for this survey yet.

            </p>

          </div>

        )}

      </div>

    </div>
  );
}