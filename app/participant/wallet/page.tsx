"use client";

import { useState } from "react";

import DashboardLayout from "@/components/dashboard/dashboardlayout";
import WalletCard from "@/components/dashboard/WalletCard";
import WithdrawModal from "@/components/dashboard/WithdrawModal";

import { useWallet } from "@/hooks/useWallet";
import {
  Wallet,
  Clock3,
  DollarSign,
} from "lucide-react";

export default function WalletPage() {
  const {
    wallet,
    loading,
    refreshWallet,
  } = useWallet();

  const [showWithdraw, setShowWithdraw] = useState(false);

  if (loading) {
    return (
      <DashboardLayout>
        Loading...
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>

      <div className="space-y-8">

        <div className="flex items-center justify-between">

          <div>

            <h1 className="text-4xl font-bold">
              Wallet
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your earnings and withdrawals.
            </p>

          </div>

          <button
            onClick={() => setShowWithdraw(true)}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Withdraw Funds
          </button>

        </div>

       <div className="grid gap-6 md:grid-cols-3">

  <WalletCard
    title="Available Balance"
    amount={wallet?.balance ?? 0}
    icon={<Wallet size={34} />}
    color="from-blue-600 to-indigo-600"
  />

  <WalletCard
    title="Pending Withdrawals"
    amount={wallet?.pending ?? 0}
    icon={<Clock3 size={34} />}
    color="from-orange-500 to-orange-600"
  />

  <WalletCard
    title="Lifetime Earnings"
    amount={wallet?.lifetime_earnings ?? 0}
    icon={<DollarSign size={34} />}
    color="from-green-500 to-emerald-600"
  />

</div>

        <div className="rounded-2xl bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Recent Transactions
          </h2>

          <p className="mt-4 text-slate-500">
            (We'll build this next.)
          </p>

        </div>

        <div className="rounded-2xl bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Withdrawal Requests
          </h2>

          <p className="mt-4 text-slate-500">
            (We'll build this after transactions.)
          </p>

        </div>

      </div>

      {showWithdraw && (

        <WithdrawModal
          balance={wallet?.balance ?? 0}
          onClose={() => setShowWithdraw(false)}
          onSuccess={() => {
            refreshWallet();
          }}
        />

      )}

    </DashboardLayout>
  );
}