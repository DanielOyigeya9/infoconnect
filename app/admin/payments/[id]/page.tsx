import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PaymentActions from "@/components/admin/PaymentActions";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PaymentDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

  const supabase = await createClient();

  // -----------------------------
  // Load Payment
  // -----------------------------

  const {
    data: payment,
    error: paymentError,
  } = await supabase
    .from("withdrawal_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  console.log("Payment:", payment);
  console.log("Payment Error:", paymentError);

  if (paymentError) {
    console.error(paymentError);
  }

  if (!payment) {
    notFound();
  }

  // -----------------------------
  // Load Participant
  // -----------------------------

  const {
    data: participant,
    error: participantError,
  } = await supabase
    .from("profiles")
    .select(`
      full_name,
      email,
      country,
      referral_code
    `)
    .eq("id", payment.user_id)
    .maybeSingle();

  console.log("Participant:", participant);
  console.log("Participant Error:", participantError);

  return (
    <div className="space-y-8">

      {/* Header */}

      <div>

        <h1 className="text-4xl font-bold">
          Payment Request
        </h1>

        <p className="mt-2 text-slate-500">
          Review and process this payment request.
        </p>

      </div>

      {/* Main Grid */}

      <div className="grid gap-8 lg:grid-cols-2">

        {/* Participant */}

        <div className="rounded-2xl border bg-white p-8 shadow-sm">

          <h2 className="mb-6 text-2xl font-bold">
            Participant
          </h2>

          <div className="space-y-4">

            <InfoRow
              label="Name"
              value={participant?.full_name ?? "-"}
            />

            <InfoRow
              label="Email"
              value={participant?.email ?? "-"}
            />

            <InfoRow
              label="Country"
              value={participant?.country ?? "-"}
            />

            <InfoRow
              label="Referral Code"
              value={participant?.referral_code ?? "-"}
            />

          </div>

        </div>

        {/* Payment */}

        <div className="rounded-2xl border bg-white p-8 shadow-sm">

          <h2 className="mb-6 text-2xl font-bold">
            Payment
          </h2>

          <div className="space-y-4">

            <InfoRow
              label="Amount"
              value={`$${Number(payment.amount).toFixed(2)}`}
            />

            <InfoRow
              label="Method"
              value={payment.method}
            />

            <InfoRow
              label="Status"
              value={payment.status}
            />

            <InfoRow
              label="Requested"
              value={new Date(payment.created_at).toLocaleString()}
            />

            <InfoRow
              label="Processed"
              value={
                payment.processed_at
                  ? new Date(payment.processed_at).toLocaleString()
                  : "-"
              }
            />

          </div>

        </div>

      </div>

      {/* Account Details */}

      <div className="rounded-2xl border bg-white p-8 shadow-sm">

        <h2 className="mb-4 text-2xl font-bold">
          Account Details
        </h2>

        <div className="rounded-xl bg-slate-50 p-6">

          <pre className="whitespace-pre-wrap text-sm leading-7">
            {payment.account_details}
          </pre>

        </div>

      </div>

      {/* Payment Actions */}

      <PaymentActions
        paymentId={payment.id}
        status={payment.status}
        adminNote={payment.admin_note}
        paymentReference={payment.payment_reference}
      />

    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({
  label,
  value,
}: InfoRowProps) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-5 py-4">

      <span className="font-medium text-slate-500">
        {label}
      </span>

      <span className="font-semibold text-slate-900">
        {value}
      </span>

    </div>
  );
}