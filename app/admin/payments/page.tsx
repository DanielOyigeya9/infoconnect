import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function PaymentsPage() {
  const supabase = await createClient();

  // Load payment requests
  const { data: payments = [] } = await supabase
    .from("withdrawal_requests")
    .select(`
      id,
      user_id,
      amount,
      method,
      status,
      created_at
    `)
    .order("created_at", { ascending: false });

  // Load participant profiles
  const { data: profiles = [] } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      country
    `);

  // Merge profile data into payment requests
 const rows = (payments ?? []).map((payment: any) => {
   const participant = (profiles ?? []).find(
      (profile: any) => profile.id === payment.user_id
    );

    return {
      ...payment,
      participant_name:
        participant?.full_name ?? "Unknown Participant",
      country:
        participant?.country ?? "-",
    };
  });

  return (
    <div className="space-y-8">

      <div>

        <h1 className="text-4xl font-bold">
          Payments
        </h1>

        <p className="mt-2 text-slate-500">
          Review and process participant payment requests.
        </p>

      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow">

        <table className="w-full">

          <thead className="bg-slate-100">

            <tr>

              <th className="px-6 py-4 text-left">
                Participant
              </th>

              <th className="px-6 py-4 text-left">
                Country
              </th>

              <th className="px-6 py-4 text-left">
                Amount
              </th>

              <th className="px-6 py-4 text-left">
                Method
              </th>

              <th className="px-6 py-4 text-left">
                Status
              </th>

              <th className="px-6 py-4 text-left">
                Requested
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
                  className="py-12 text-center text-slate-500"
                >
                  No payment requests found.
                </td>

              </tr>

            )}

            {rows.map((payment: any) => (

              <tr
                key={payment.id}
                className="border-t hover:bg-slate-50"
              >

                <td className="px-6 py-4 font-semibold">
                  {payment.participant_name}
                </td>

                <td className="px-6 py-4">
                  {payment.country}
                </td>

                <td className="px-6 py-4">
                  ${Number(payment.amount).toFixed(2)}
                </td>

                <td className="px-6 py-4">
                  {payment.method}
                </td>

                <td className="px-6 py-4">

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium
                      ${
                        payment.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : payment.status === "approved"
                          ? "bg-blue-100 text-blue-700"
                          : payment.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }
                    `}
                  >
                    {payment.status}
                  </span>

                </td>

                <td className="px-6 py-4">
                  {new Date(payment.created_at).toLocaleDateString()}
                </td>

                <td className="px-6 py-4 text-right">

                  <Link
                    href={`/admin/payments/${payment.id}`}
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