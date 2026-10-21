
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PaymentActions from "@/components/admin/PaymentActions";
import { FAST_PAYOUT_MAX } from "@/lib/withdrawals";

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

  if (paymentError) {
    console.error(
      "Payment Error:",
      paymentError
    );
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

  if (participantError) {
    console.error(
      "Participant Error:",
      participantError
    );
  }

  // -----------------------------
  // Parse Account Details
  // -----------------------------

  let accountDetails: any = {};

  try {
    accountDetails = JSON.parse(
      payment.account_details || "{}"
    );
  } catch {
    accountDetails = {
      raw: payment.account_details,
    };
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <div>

        <h1 className="text-4xl font-bold text-slate-900">
          Payment Request
        </h1>

        <p className="mt-2 text-slate-500">
          Review, verify and process this payment request.
        </p>

      </div>

      {/* Fast-payout tier callout */}

      {Number(payment.amount) <= FAST_PAYOUT_MAX && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <h2 className="font-bold text-amber-800">
            ⚡ Same-day cash-out
          </h2>

          <p className="mt-1 text-sm leading-6 text-amber-700">
            This request is ${FAST_PAYOUT_MAX.toFixed(2)}{" "}
            or less, so it skipped the payout window.
            Verify and pay it today — fast small payouts
            are what turn new users into believers.
          </p>

        </div>
      )}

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
              value={
                participant?.full_name ??
                "-"
              }
            />

            <InfoRow
              label="Email"
              value={
                participant?.email ??
                "-"
              }
            />

            <InfoRow
              label="Country"
              value={
                participant?.country ??
                accountDetails.country ??
                "-"
              }
            />

            <InfoRow
              label="Referral Code"
              value={
                participant?.referral_code ??
                "-"
              }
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
              value={`$${Number(
                payment.amount
              ).toFixed(2)}`}
            />

            <InfoRow
              label="Method"
              value={
                payment.method ?? "-"
              }
            />

            <InfoRow
              label="Status"
              value={
                payment.status ?? "-"
              }
            />

            <InfoRow
              label="Requested"
              value={new Date(
                payment.created_at
              ).toLocaleString()}
            />

            <InfoRow
              label="Processed"
              value={
                payment.processed_at
                  ? new Date(
                      payment.processed_at
                    ).toLocaleString()
                  : "-"
              }
            />

          </div>

        </div>

      </div>

      {/* Verification Information */}

      <div className="rounded-2xl border bg-white p-8 shadow-sm">

        <h2 className="mb-6 text-2xl font-bold">
          Verification & Payment Details
        </h2>

        <div className="grid gap-4 md:grid-cols-2">

          <DetailCard
            label="Country"
            value={
              accountDetails.country ??
              participant?.country ??
              "-"
            }
          />

          <DetailCard
            label="Phone Number"
            value={
              accountDetails.phone ??
              "-"
            }
          />

          <DetailCard
            label="Payment Method"
            value={
              accountDetails.payment_method ??
              payment.method ??
              "-"
            }
          />

          {accountDetails.account_name && (
            <DetailCard
              label="Account Name"
              value={accountDetails.account_name}
            />
          )}

          {accountDetails.bank_name && (
            <DetailCard
              label="Bank Name"
              value={accountDetails.bank_name}
            />
          )}

          {accountDetails.account_number && (
            <DetailCard
              label="Account / Mobile Money Number"
              value={accountDetails.account_number}
            />
          )}

          {accountDetails.mobile_money_provider && (
            <DetailCard
              label="Mobile Money Provider"
              value={
                accountDetails.mobile_money_provider
              }
            />
          )}

          {accountDetails.paypal_email && (
            <DetailCard
              label="PayPal Email"
              value={
                accountDetails.paypal_email
              }
            />
          )}

          {accountDetails.wallet_address && (
            <div className="rounded-xl bg-slate-50 p-5 md:col-span-2">

              <p className="text-sm font-medium text-slate-500">
                USDT Wallet Address
              </p>

              <p className="mt-2 break-all font-mono text-sm font-semibold text-slate-900">
                {accountDetails.wallet_address}
              </p>

            </div>
          )}

        </div>

      </div>

      {/* Verification Reminder */}

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">

        <h2 className="font-bold text-slate-900">
          Verification
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Contact the participant using the submitted
          mobile number to verify the participant's country
          and withdrawal information before approving the
          payment.
        </p>

        <p className="mt-2 text-sm font-semibold text-blue-700">
          Phone: {accountDetails.phone ?? "-"}
        </p>

      </div>

      {/* Payment Actions */}

      <PaymentActions
        paymentId={payment.id}
        status={payment.status}
        adminNote={payment.admin_note}
        paymentReference={
          payment.payment_reference
        }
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
    <div className="flex flex-col gap-1 rounded-xl bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

      <span className="font-medium text-slate-500">
        {label}
      </span>

      <span className="font-semibold text-slate-900 sm:text-right">
        {value}
      </span>

    </div>
  );
}

interface DetailCardProps {
  label: string;
  value: string;
}

function DetailCard({
  label,
  value,
}: DetailCardProps) {
  return (
    <div className="rounded-xl bg-slate-50 p-5">

      <p className="text-sm font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-2 break-words font-semibold text-slate-900">
        {value}
      </p>

    </div>
  );
}

