"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

interface Props {
  paymentId: string;
  status: string;
  adminNote: string | null;
  paymentReference: string | null;
}

export default function PaymentActions({
  paymentId,
  status,
  adminNote,
  paymentReference,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [note, setNote] = useState(adminNote ?? "");

  const [reference, setReference] = useState(
    paymentReference ?? ""
  );

  async function approve() {
    setLoading(true);

    const { error } = await supabase.rpc(
      "approve_payment",
      {
        p_payment_id: paymentId,
        p_note: note,
      }
    );

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    router.refresh();
  }

  async function reject() {
    if (!confirm("Reject this payment?")) return;

    setLoading(true);

    const { error } = await supabase.rpc(
      "reject_payment",
      {
        p_payment_id: paymentId,
        p_note: note,
      }
    );

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    router.refresh();
  }

  async function markPaid() {
    if (!reference) {
      toast.error("Payment reference is required.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.rpc(
      "mark_payment_paid",
      {
        p_payment_id: paymentId,
        p_reference: reference,
      }
    );

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    router.refresh();
  }

  return (
    <div className="space-y-8">

      <div className="rounded-2xl border bg-white p-8 shadow">

        <h2 className="mb-4 text-2xl font-bold">
          Admin Note
        </h2>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="h-40 w-full rounded-xl border p-4"
        />

      </div>

      <div className="rounded-2xl border bg-white p-8 shadow">

        <h2 className="mb-4 text-2xl font-bold">
          Payment Reference
        </h2>

        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          className="w-full rounded-xl border p-4"
          placeholder="Bank transfer reference..."
        />

      </div>

      <div className="flex justify-end gap-4">

        {status === "pending" && (
          <>
            <button
              disabled={loading}
              onClick={reject}
              className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white"
            >
              Reject
            </button>

            <button
              disabled={loading}
              onClick={approve}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
            >
              Approve
            </button>
          </>
        )}

        {status === "approved" && (
          <button
            disabled={loading}
            onClick={markPaid}
            className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white"
          >
            Mark Paid
          </button>
        )}

      </div>

    </div>
  );
}