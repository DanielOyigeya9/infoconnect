import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function ParticipantsPage() {
  const supabase = await createClient();

  // Load all participants
  const { data: participants = [] } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      country,
      status,
      completed_surveys,
      created_at,
      referral_code
    `)
    .eq("role", "participant")
    .order("created_at", { ascending: false });

  // Load all wallets
  const { data: wallets = [] } = await supabase
    .from("wallets")
    .select(`
      user_id,
      balance,
      lifetime_earnings,
      pending
    `);

  // Merge wallet with participant
  const rows = (participants ?? []).map((participant: any) => {
    const wallet = (wallets ?? []).find(
      (w: any) => w.user_id === participant.id
    );

    return {
      ...participant,
      balance: wallet?.balance ?? 0,
      lifetime_earnings:
        wallet?.lifetime_earnings ?? 0,
      pending: wallet?.pending ?? 0,
    };
  });

  return (
    <div className="space-y-8">

      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-4xl font-bold">
            Participants
          </h1>

          <p className="mt-2 text-slate-500">
            Manage every participant on InfoConnect.
          </p>
        </div>

      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow">

        <table className="w-full">

          <thead className="bg-slate-100">

            <tr>

              <th className="px-6 py-4 text-left">
                Name
              </th>

              <th className="px-6 py-4 text-left">
                Country
              </th>

              <th className="px-6 py-4 text-left">
                Balance
              </th>

              <th className="px-6 py-4 text-left">
                Lifetime
              </th>

              <th className="px-6 py-4 text-left">
                Surveys
              </th>

              <th className="px-6 py-4 text-left">
                Status
              </th>

              <th className="px-6 py-4 text-right">
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {rows.length === 0 && (

              <tr>

                <td
                  colSpan={7}
                  className="py-10 text-center text-slate-500"
                >
                  No participants found.
                </td>

              </tr>

            )}

            {rows.map((participant: any) => (

              <tr
                key={participant.id}
                className="border-t hover:bg-slate-50"
              >

                <td className="px-6 py-4 font-semibold">
                  {participant.full_name}
                </td>

                <td className="px-6 py-4">
                  {participant.country}
                </td>

                <td className="px-6 py-4">
                  $
                  {Number(participant.balance).toFixed(2)}
                </td>

                <td className="px-6 py-4">
                  $
                  {Number(
                    participant.lifetime_earnings
                  ).toFixed(2)}
                </td>

                <td className="px-6 py-4">
                  {participant.completed_surveys}
                </td>

                <td className="px-6 py-4 capitalize">
                  {participant.status}
                </td>

                <td className="px-6 py-4 text-right">

                  <Link
                    href={`/admin/participants/${participant.id}`}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                  >
                    View
                  </Link>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}