"use client";

import DashboardLayout from "@/components/dashboard/dashboardlayout";
import { useReferrals } from "@/hooks/useReferrals";
import {
  Copy,
  Gift,
  Users,
  Clock3,
  CheckCircle2,
  DollarSign,
} from "lucide-react";
import toast from "react-hot-toast";

export default function ReferralsPage() {
  const {
    loading,
    referralCode,
    referrals,
    totalReferrals,
    pendingReferrals,
    qualifiedReferrals,
    referralEarnings,
  } = useReferrals();

  async function copyCode() {
    if (!referralCode) return;

    await navigator.clipboard.writeText(referralCode);

    toast.success("Referral code copied!");
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-8">
          Loading...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}

        <div>

          <h1 className="text-4xl font-bold">
            Referrals
          </h1>

          <p className="mt-2 text-slate-500">
            Invite friends and earn rewards when they complete surveys.
          </p>

        </div>

        {/* Referral Code */}

        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">

          <Gift size={42} />

          <h2 className="mt-4 text-3xl font-bold">
            Your Referral Code
          </h2>

          <p className="mt-2 text-blue-100">
            Share this code with friends.
          </p>

          <div className="mt-8 flex flex-col gap-4 md:flex-row">

            <div className="flex-1 rounded-xl bg-white p-5 text-center text-3xl font-bold tracking-widest text-black">

              {referralCode}

            </div>

            <button
              onClick={copyCode}
              className="flex items-center justify-center gap-2 rounded-xl bg-black px-8 py-4 transition hover:bg-slate-900"
            >
              <Copy size={18} />
              Copy
            </button>

          </div>

        </div>

        {/* Stats */}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl bg-white p-6 shadow">

            <Users
              className="mb-4 text-blue-600"
              size={34}
            />

            <p className="text-slate-500">
              Total Referrals
            </p>

            <h2 className="mt-2 text-4xl font-bold">
              {totalReferrals}
            </h2>

          </div>

          <div className="rounded-2xl bg-white p-6 shadow">

            <Clock3
              className="mb-4 text-orange-500"
              size={34}
            />

            <p className="text-slate-500">
              Pending
            </p>

            <h2 className="mt-2 text-4xl font-bold">
              {pendingReferrals}
            </h2>

          </div>

          <div className="rounded-2xl bg-white p-6 shadow">

            <CheckCircle2
              className="mb-4 text-green-600"
              size={34}
            />

            <p className="text-slate-500">
              Qualified
            </p>

            <h2 className="mt-2 text-4xl font-bold">
              {qualifiedReferrals}
            </h2>

          </div>

          <div className="rounded-2xl bg-white p-6 shadow">

            <DollarSign
              className="mb-4 text-emerald-600"
              size={34}
            />

            <p className="text-slate-500">
              Earnings
            </p>

            <h2 className="mt-2 text-4xl font-bold">
              ${referralEarnings.toFixed(2)}
            </h2>

          </div>

        </div>

        {/* Referral History */}

        <div className="overflow-hidden rounded-2xl bg-white shadow">

          <div className="border-b p-6">

            <h2 className="text-2xl font-bold">
              Referral History
            </h2>

          </div>

          {referrals.length === 0 ? (

            <div className="p-12 text-center text-slate-500">

              No referrals yet.

            </div>

          ) : (

            referrals.map((referral) => (

              <div
                key={referral.id}
                className="flex items-center justify-between border-b p-6 last:border-b-0"
              >

                <div>

                  <h3 className="font-semibold">
                    {referral.full_name}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {referral.country}
                  </p>

                </div>

                <div className="text-right">

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                      referral.completed_surveys > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {referral.completed_surveys > 0
                      ? "Qualified"
                      : "Pending"}
                  </span>

                  <p className="mt-2 text-sm text-slate-500">
                    {new Date(
                      referral.created_at
                    ).toLocaleDateString()}
                  </p>

                </div>

              </div>

            ))

          )}

        </div>

      </div>
    </DashboardLayout>
  );
}