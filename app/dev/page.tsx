"use client";

import { useState } from "react";
import { toast } from "react-hot-toast/headless";

export default function DevPage() {
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  async function reward(value: number) {
    if (!userId.trim()) {
      toast.error("Enter a User ID first.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      toast.error("Enter a valid amount greater than 0.");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/rewards", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId.trim(),
        amount: value,
        source: "Developer Test",
        description: "Manual reward",
      }),
    });

    const data = await res.json();

    console.log(data);

    if (data.success) {
      toast.success(`Added $${value}`);
    } else {
      toast.error(data.error);
    }

    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-xl p-10 space-y-6">

      <h1 className="text-4xl font-bold">
        Developer Reward Tester
      </h1>

      <input
        className="w-full rounded-lg border p-3"
        placeholder="Paste User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      />

      <div className="flex gap-4">

        <input
          type="number"
          step="0.01"
          min="0"
          className="w-40 rounded-lg border p-3"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <button
          onClick={() => reward(Number(amount))}
          className="rounded-lg bg-slate-900 px-6 py-3 text-white"
          disabled={loading}
        >
          Send Amount
        </button>

      </div>

      <div className="flex gap-4">

        <button
          onClick={() => reward(1)}
          className="rounded-lg bg-green-600 px-6 py-3 text-white"
          disabled={loading}
        >
          +$1
        </button>

        <button
          onClick={() => reward(5)}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white"
          disabled={loading}
        >
          +$5
        </button>

        <button
          onClick={() => reward(10)}
          className="rounded-lg bg-purple-600 px-6 py-3 text-white"
          disabled={loading}
        >
          +$10
        </button>

      </div>

    </main>
  );
}