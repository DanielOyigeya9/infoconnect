import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

import {
  ClipboardList,
  Users,
  Building2,
  BarChart3,
  Plus,
  ArrowRight,
} from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Total Surveys
  const { count: totalSurveys } = await supabase
    .from("surveys")
    .select("*", {
      count: "exact",
      head: true,
    });

  // Published Surveys
  const { count: publishedSurveys } = await supabase
    .from("surveys")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("status", "published");

  // Participants
  const { count: participants } = await supabase
    .from("profiles")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("role", "participant");

  // Companies
  const { count: companies } = await supabase
    .from("companies")
    .select("*", {
      count: "exact",
      head: true,
    });

  // Responses
  const { count: responses } = await supabase
    .from("survey_responses")
    .select("*", {
      count: "exact",
      head: true,
    });

  // Recent Surveys
  const { data: recentSurveys } = await supabase
    .from("surveys")
    .select("id,title,status")
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8">

      <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">

        <h1 className="text-4xl font-bold">
          Welcome back 👋
        </h1>

        <p className="mt-2 text-blue-100 text-lg">
          Manage surveys, participants and companies.
        </p>

        <Link
          href="/admin/surveys/create"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-blue-600 transition hover:scale-105"
        >
          <Plus size={20} />
          Create Survey
        </Link>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <ClipboardList
            className="mb-4 text-blue-600"
            size={34}
          />

          <p className="text-slate-500">
            Total Surveys
          </p>

          <h2 className="mt-2 text-4xl font-bold">
            {totalSurveys ?? 0}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {publishedSurveys ?? 0} Published
          </p>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <Users
            className="mb-4 text-green-600"
            size={34}
          />

          <p className="text-slate-500">
            Participants
          </p>

          <h2 className="mt-2 text-4xl font-bold">
            {participants ?? 0}
          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <Building2
            className="mb-4 text-purple-600"
            size={34}
          />

          <p className="text-slate-500">
            Companies
          </p>

          <h2 className="mt-2 text-4xl font-bold">
            {companies ?? 0}
          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <BarChart3
            className="mb-4 text-orange-500"
            size={34}
          />

          <p className="text-slate-500">
            Responses
          </p>

          <h2 className="mt-2 text-4xl font-bold">
            {responses ?? 0}
          </h2>

        </div>

      </div>

      <div className="grid gap-6 xl:grid-cols-2">

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-2xl font-bold">
              Recent Surveys
            </h2>

            <Link
              href="/admin/surveys"
              className="flex items-center gap-2 text-blue-600"
            >
              View All
              <ArrowRight size={18} />
            </Link>

          </div>

          {recentSurveys?.length ? (

            <div className="space-y-4">

              {recentSurveys.map((survey) => (

                <div
                  key={survey.id}
                  className="flex items-center justify-between rounded-xl border p-4"
                >

                  <div>

                    <h3 className="font-semibold">
                      {survey.title}
                    </h3>

                    <p className="text-sm text-slate-500 capitalize">
                      {survey.status}
                    </p>

                  </div>

                  <Link
                    href={`/admin/surveys/${survey.id}`}
                    className="text-blue-600"
                  >
                    View
                  </Link>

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
                No surveys created yet.
              </p>

            </div>

          )}

        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-2xl font-bold">
            Platform Status
          </h2>

          <div className="space-y-4">

            <div className="flex justify-between rounded-xl border p-4">
              <span>Total Surveys</span>
              <strong>{totalSurveys ?? 0}</strong>
            </div>

            <div className="flex justify-between rounded-xl border p-4">
              <span>Published</span>
              <strong>{publishedSurveys ?? 0}</strong>
            </div>

            <div className="flex justify-between rounded-xl border p-4">
              <span>Participants</span>
              <strong>{participants ?? 0}</strong>
            </div>

            <div className="flex justify-between rounded-xl border p-4">
              <span>Responses</span>
              <strong>{responses ?? 0}</strong>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}