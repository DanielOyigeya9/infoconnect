import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function WannadsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const apiKey = process.env.WANNADS_API_KEY;

  if (!apiKey) {
    return (
      <div className="p-10">
        <h1 className="text-2xl font-bold">
          Wannads API Key Missing
        </h1>
      </div>
    );
  }

  const surveyWall =
    `https://earn.wannads.com/surveywall?apiKey=${encodeURIComponent(
      apiKey
    )}&userId=${encodeURIComponent(user.id)}`;

  return (
    <div className="h-[calc(100vh-80px)] w-full">
      <iframe
        src={surveyWall}
        title="Wannads Survey Wall"
        className="h-full w-full border-0"
      />
    </div>
  );
}