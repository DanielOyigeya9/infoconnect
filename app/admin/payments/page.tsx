
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import WithdrawalWindowControl from "@/components/admin/WithdrawalWindowControl";
import { FAST_PAYOUT_MAX } from "@/lib/withdrawals";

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
    .order("created_at", {
      ascending: false,
    });

  // Load participant profiles
  const { data: profiles = [] } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      country
    `);

  // Merge participant data
  const rows = (payments ?? []).map((payment: any) => {
    const participant = (profiles ?? []).find(
      (profile: any) =>
        profile.id === payment.user_id
    );

    return {
      ...payment,

      participant_name:
        participant?.full_name ??
        "Unknown Participant",

      country:
        participant?.country ?? "-",
    };
  });

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>

        <h1 className="text-4xl font-bold text-slate-900">
          Payments
        </h1>

        <p className="mt-2 text-slate-500">
          Review and process participant payment requests.
        </p>

      </div>

      {/* Withdrawal Control */}
       <WithdrawalWindowControl />

      {/* Payment Requests */}
      <div className="overflow-x-auto rounded-2xl border bg-white shadow">

        <table className="w-full min-w-[900px]">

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
                className="border-t transition hover:bg-slate-50"
              >

                <td className="px-6 py-4 font-semibold text-slate-900">
                  {payment.participant_name}
                </td>

                <td className="px-6 py-4 text-slate-600">
                  {payment.country}
                </td>

                <td className="px-6 py-4 font-semibold">
                  <div className="flex items-center gap-2">
                    ${Number(payment.amount).toFixed(2)}

                    {Number(payment.amount) <=
                      FAST_PAYOUT_MAX && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                        ⚡ Same-day
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-6 py-4">
                  {payment.method}
                </td>

                <td className="px-6 py-4">

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                      payment.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : payment.status === "approved"
                        ? "bg-blue-100 text-blue-700"
                        : payment.status === "paid"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {payment.status}
                  </span>

                </td>

                <td className="px-6 py-4 text-slate-600">
                  {new Date(
                    payment.created_at
                  ).toLocaleString()}
                </td>

                <td className="px-6 py-4 text-right">

                  <Link
                    href={`/admin/payments/${payment.id}`}
                    className="inline-flex rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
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

