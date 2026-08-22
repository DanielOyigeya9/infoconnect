import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function BitLabsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const token = process.env.BITLABS_APP_TOKEN;

  if (!token) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <h1 className="text-3xl font-bold">
          BitLabs isn't configured yet.
        </h1>

        <p className="mt-4 text-slate-600">
          Please add your BitLabs App Token.
        </p>
      </div>
    );
  }

  const offerwallUrl =
    `https://web.bitlabs.ai/?uid=${user.id}` +
    `&token=${token}` +
    `&display_mode=surveys`;

  return (
    <div className="h-[calc(100vh-80px)]">

      <iframe
        src={offerwallUrl}
        className="h-full w-full border-0"
        allow="clipboard-read; clipboard-write"
      />

    </div>
  );
}