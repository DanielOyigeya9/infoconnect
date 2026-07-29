import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SurveysPage() {
  const supabase = await createClient();

  const { data: surveys } = await supabase
    .from("surveys")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="p-8">

      <div className="mb-8 flex items-center justify-between">

        <div>
          <h1 className="text-4xl font-bold">
            Surveys
          </h1>

          <p className="text-slate-500 mt-2">
            Manage all InfoConnect surveys.
          </p>
        </div>

        <Link
          href="/admin/surveys/create"
          className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          + New Survey
        </Link>

      </div>

      {!surveys?.length ? (
        <div className="rounded-xl border bg-white p-12 text-center">

          <h2 className="text-2xl font-bold">
            No surveys yet
          </h2>

          <p className="mt-3 text-slate-500">
            Create your first survey.
          </p>

        </div>
      ) : (
        <div className="space-y-4">

          {surveys.map((survey) => (
            <Link
              key={survey.id}
              href={`/admin/surveys/${survey.id}/edit`}
              className="block rounded-xl border bg-white p-6 hover:border-blue-500 hover:shadow-md"
            >
              <div className="flex justify-between">

                <div>

                  <h2 className="text-xl font-bold">
                    {survey.title}
                  </h2>

                  <p className="mt-2 text-slate-500">
                    {survey.description}
                  </p>

                </div>

                <div className="text-right">

                  <p className="font-semibold">
                    ${survey.reward}
                  </p>

                  <p className="text-sm text-slate-500">
                    {survey.status}
                  </p>

                </div>

              </div>
            </Link>
          ))}

        </div>
      )}

    </div>
  );
}