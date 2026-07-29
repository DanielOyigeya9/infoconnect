"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { toast } from "react-hot-toast/headless";

interface WithdrawModalProps {
  balance: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function WithdrawModal({
  balance,
  onClose,
  onSuccess,
}: WithdrawModalProps) {

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Bank");
  const [details, setDetails] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleWithdraw() {
    if (!amount) return;

    setLoading(true);

    const { error } = await supabase.rpc(
      "request_withdrawal",
      {
        p_amount: Number(amount),
        p_method: method,
        p_account_details: details,
      }
    );

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Withdrawal request submitted!");

    onSuccess();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl">

        <h2 className="text-3xl font-bold">
          Withdraw Funds
        </h2>

        <p className="mt-2 text-slate-500">
          Available Balance
        </p>

        <p className="mb-6 text-4xl font-bold text-green-600">
          ${balance.toFixed(2)}
        </p>

        <div className="space-y-5">

          <div>

            <label className="mb-2 block font-medium">
              Amount
            </label>

            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border p-3"
              placeholder="20"
            />

          </div>

          <div>

            <label className="mb-2 block font-medium">
              Payment Method
            </label>

            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-xl border p-3"
            >
              <option>Bank</option>
              <option>USDT</option>
              <option>PayPal</option>
            </select>

          </div>

          <div>

            <label className="mb-2 block font-medium">
              Account Details
            </label>

            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full rounded-xl border p-3"
              rows={4}
              placeholder="Bank Name, Account Number, Account Name..."
            />

          </div>

        </div>

        <div className="mt-8 flex justify-end gap-4">

          <button
            onClick={onClose}
            className="rounded-xl border px-5 py-3"
          >
            Cancel
          </button>

          <button
            disabled={loading}
            onClick={handleWithdraw}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>

        </div>

      </div>

    </div>
  );
}