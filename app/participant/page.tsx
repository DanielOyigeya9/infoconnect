"use client";

import { useEffect } from "react";
import Link from "next/link";
import WithdrawalWindowStatus from "@/components/dashboard/WithdrawalWindowStatus";
import WindowOpenedCelebration from "@/components/dashboard/WindowOpenedCelebration";
import DashboardLayout from "@/components/dashboard/dashboardlayout";
import AnimatedAmount from "@/components/fx/AnimatedAmount";
import RewardCelebration from "@/components/fx/RewardCelebration";
import DailySpinTeaser from "@/components/rewards/DailySpinTeaser";
import OnboardingChecklist from "@/components/onboarding/OnboardingChecklist";
import WhatsAppJoinCard from "@/components/dashboard/WhatsAppJoinCard";
import { useNewReward } from "@/hooks/useNewReward";
import {
  ClipboardList,
  Wallet,
  ArrowUpRight,
  Clock,
  TrendingUp,
  CircleDollarSign,
  Users,
  CheckCircle2,
} from "lucide-react";
import { useUser } from "@/hooks/useUser";
import { useWallet } from "@/hooks/useWallet";
import { useMinWithdrawal } from "@/hooks/useMinWithdrawal";
import { money } from "@/lib/withdrawals";

export default function ParticipantDashboard() {
  const { user } = useUser();

  const {
    wallet,
    loading: walletLoading,
    refreshWallet,
  } = useWallet();

  const { reward, dismiss } = useNewReward();

  // A fresh credit landed — pull the new balance
  // so AnimatedAmount can count it up on screen.
  useEffect(() => {
    if (reward) {
      refreshWallet();
    }
  }, [reward, refreshWallet]);

  const fullName =
    user?.user_metadata?.full_name || "User";

  const firstName =
    fullName.split(" ")[0];

  const balance =
    Number(wallet?.balance ?? 0);

  const pending =
    Number(wallet?.pending ?? 0);

  const lifetime =
    Number(wallet?.lifetime_earnings ?? 0);

  // $3 for a first-ever cash-out, $5 after.
  const {
    min: minWithdrawal,
    isFirstWithdrawal,
  } = useMinWithdrawal();

  return (
    <DashboardLayout>

      <div className="w-full max-w-7xl space-y-8">

        {/* Welcome */}
        <section>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <p className="text-sm font-medium text-blue-600">
                Participant Dashboard
              </p>

              <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                Welcome back, {firstName} 👋
              </h1>

              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Complete surveys, earn rewards, and manage your balance.
              </p>
            </div>

            <Link
              href="/participant/surveys"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Find Surveys
              <ArrowUpRight size={17} />
            </Link>

          </div>
        </section>

        {/* Balance Hero */}
        <section className="overflow-hidden rounded-3xl bg-slate-900 text-white shadow-sm">

          <div className="p-6 sm:p-8">

            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div>

                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <CircleDollarSign size={17} />
                  Available Balance
                </div>

                <div className="mt-3">

                  {walletLoading ? (
                    <div className="h-12 w-36 animate-pulse rounded-lg bg-slate-700" />
                  ) : (
                    <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                      <AnimatedAmount value={balance} />
                    </h2>
                  )}

                </div>

                <p className="mt-3 text-xs text-slate-400">
                  {balance < minWithdrawal ? (
                    <>
                      Only{" "}
                      <span className="font-bold text-cyan-300">
                        {money(minWithdrawal - balance)}
                      </span>{" "}
                      away from{" "}
                      {isFirstWithdrawal
                        ? `your first cash-out (${money(minWithdrawal)})`
                        : `cashing out (${money(minWithdrawal)})`}
                    </>
                  ) : (
                    `Minimum withdrawal: ${money(minWithdrawal)}`
                  )}
                </p>

              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">

                <Link
                  href="/participant/surveys"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                >
                  Start Earning
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  href="/participant/wallet"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
                >
                  View Wallet
                  <Wallet size={17} />
                </Link>

              </div>

            </div>

          </div>

          {/* Balance Stats */}
          <div className="grid grid-cols-2 border-t border-slate-800 sm:grid-cols-3">

            <div className="border-r border-slate-800 p-5">
              <p className="text-xs text-slate-400">
                Pending
              </p>

              <p className="mt-1 text-lg font-bold">
                ${pending.toFixed(2)}
              </p>
            </div>

            <div className="border-r border-slate-800 p-5 sm:border-r">
              <p className="text-xs text-slate-400">
                Lifetime Earnings
              </p>

              <p className="mt-1 text-lg font-bold">
                ${lifetime.toFixed(2)}
              </p>
            </div>

            <div className="col-span-2 p-5 sm:col-span-1">
              <p className="text-xs text-slate-400">
                {isFirstWithdrawal
                  ? "First Cash-out"
                  : "Withdrawal Minimum"}
              </p>

              <p className="mt-1 text-lg font-bold">
                {money(minWithdrawal)}
              </p>
            </div>

          </div>

        </section>

        {/* Get-started checklist (hides when complete) */}
        <OnboardingChecklist />

        {/* Join our WhatsApp community (verified, pays $0.20) */}
        <WhatsAppJoinCard />

        {/* Daily Spin hook */}
        <DailySpinTeaser />

        <WithdrawalWindowStatus />
        {/* Quick Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:scale-110">
                <ClipboardList size={21} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Surveys
                </p>

                <p className="font-bold text-slate-900">
                  Available
                </p>
              </div>

            </div>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <TrendingUp size={21} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Earnings
                </p>

                <p className="font-bold text-slate-900">
                  <AnimatedAmount value={lifetime} />
                </p>
              </div>

            </div>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-md">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Users size={21} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Referrals
                </p>

                <Link
                  href="/participant/referrals"
                  className="font-bold text-blue-600 hover:text-blue-700"
                >
                  View referrals
                </Link>
              </div>

            </div>

          </div>

        </section>

        {/* Start Earning */}
        <section>

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Start Earning
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Choose how you want to continue.
              </p>
            </div>

          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* Surveys */}
            <Link
              href="/participant/surveys"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <ClipboardList size={23} />
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-600"
                />

              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Complete Surveys
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Share your opinions through available surveys
                and earn rewards for your participation.
              </p>

              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-600">
                Browse surveys
                <ArrowUpRight size={16} />
              </div>

            </Link>

            {/* Wallet */}
            <Link
              href="/participant/wallet"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <Wallet size={23} />
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-green-600"
                />

              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Manage Your Wallet
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                View your earnings, check pending withdrawals,
                and request a payout when withdrawals are open.
              </p>

              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-green-600">
                Open wallet
                <ArrowUpRight size={16} />
              </div>

            </Link>

          </div>

        </section>

        {/* Withdrawal Window */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-start gap-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Clock size={21} />
            </div>

            <div className="min-w-0">

              <h2 className="font-bold text-slate-900">
                Monthly Withdrawal Window
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Withdrawals are opened by the OPINIX
                team during the monthly withdrawal period.
                The withdrawal window remains open for one hour.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Minimum: {money(minWithdrawal)}
                </span>

                <Link
                  href="/participant/wallet"
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Go to wallet →
                </Link>

              </div>

            </div>

          </div>

        </section>

        {/* Recent Activity */}
        <section>

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Recent Activity
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of your latest activity.
              </p>
            </div>

            <Link
              href="/participant/transactions"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>

          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <CheckCircle2 size={23} />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800">
              No recent activity
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your survey earnings and transactions will appear here.
            </p>

            <Link
              href="/participant/surveys"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Take a Survey
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </section>

      </div>

      {/* Celebration popup for fresh wallet credits */}
      {reward && (
        <RewardCelebration
          reward={reward}
          balance={balance}
          onClose={dismiss}
        />
      )}

      {/* "Withdrawals are OPEN" moment — once per window */}
      <WindowOpenedCelebration />

    </DashboardLayout>
  );
}