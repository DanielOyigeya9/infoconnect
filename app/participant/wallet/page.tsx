"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

import WithdrawalWindowStatus from "@/components/dashboard/WithdrawalWindowStatus";
import DashboardLayout from "@/components/dashboard/dashboardlayout";
import WalletCard from "@/components/dashboard/WalletCard";
import WithdrawModal from "@/components/dashboard/WithdrawModal";
import AnimatedAmount from "@/components/fx/AnimatedAmount";
import RewardCelebration from "@/components/fx/RewardCelebration";

import { useWallet } from "@/hooks/useWallet";
import { useNewReward } from "@/hooks/useNewReward";
import { useMinWithdrawal } from "@/hooks/useMinWithdrawal";
import {
  MIN_WITHDRAWAL,
  money,
} from "@/lib/withdrawals";

import {
  Wallet,
  Clock3,
  DollarSign,
  Info,
  Lock,
  Unlock,
  RefreshCw,
} from "lucide-react";

interface WithdrawalSettings {
  is_open: boolean;
  opens_at: string | null;
  closes_at: string | null;
}

export default function WalletPage() {
  const {
    wallet,
    loading,
    refreshWallet,
  } = useWallet();

  const { reward, dismiss } = useNewReward();

  // Fresh credit landed — refresh so the balance
  // counts up on screen.
  useEffect(() => {
    if (reward) {
      refreshWallet();
    }
  }, [reward, refreshWallet]);

  const [showWithdraw, setShowWithdraw] = useState(false);

  const [withdrawalSettings, setWithdrawalSettings] =
    useState<WithdrawalSettings | null>(null);

  const [withdrawalLoading, setWithdrawalLoading] =
    useState(true);

  const [timeRemaining, setTimeRemaining] =
    useState("");

  const balance = Number(wallet?.balance ?? 0);
  const pending = Number(wallet?.pending ?? 0);
  const lifetime = Number(wallet?.lifetime_earnings ?? 0);

  // $3 for a first-ever cash-out, $5 after.
  const {
    min: minWithdrawal,
    isFirstWithdrawal,
  } = useMinWithdrawal();

  const canWithdraw =
    balance >= minWithdrawal;

  async function loadWithdrawalSettings() {
    const { data, error } = await supabase
      .from("withdrawal_settings")
      .select("is_open, opens_at, closes_at")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error(
        "Withdrawal settings error:",
        error
      );

      setWithdrawalSettings(null);
      setWithdrawalLoading(false);

      return;
    }

    if (!data) {
      setWithdrawalSettings(null);
      setWithdrawalLoading(false);

      return;
    }

    setWithdrawalSettings({
      is_open: Boolean(data.is_open),
      opens_at: data.opens_at ?? null,
      closes_at: data.closes_at ?? null,
    });

    setWithdrawalLoading(false);
  }

  useEffect(() => {
    loadWithdrawalSettings();
  }, []);

  useEffect(() => {
    if (
      !withdrawalSettings ||
      !withdrawalSettings.is_open ||
      !withdrawalSettings.closes_at
    ) {
      setTimeRemaining("");
      return;
    }

    const closesAt = new Date(
      withdrawalSettings.closes_at
    ).getTime();

    function updateCountdown() {
      const difference =
        closesAt - Date.now();

      if (difference <= 0) {
        setTimeRemaining("00:00:00");

        setWithdrawalSettings((current) =>
          current
            ? {
                ...current,
                is_open: false,
              }
            : null
        );

        return;
      }

      const totalSeconds =
        Math.floor(difference / 1000);

      const hours =
        Math.floor(totalSeconds / 3600);

      const minutes =
        Math.floor(
          (totalSeconds % 3600) / 60
        );

      const seconds =
        totalSeconds % 60;

      setTimeRemaining(
        `${String(hours).padStart(
          2,
          "0"
        )}:${String(minutes).padStart(
          2,
          "0"
        )}:${String(seconds).padStart(
          2,
          "0"
        )}`
      );
    }

    updateCountdown();

    const interval = window.setInterval(
      updateCountdown,
      1000
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [
    withdrawalSettings?.is_open,
    withdrawalSettings?.closes_at,
  ]);

  const withdrawalIsOpen =
    withdrawalSettings?.is_open === true &&
    withdrawalSettings?.closes_at !== null &&
    new Date(
      withdrawalSettings.closes_at
    ).getTime() > Date.now();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[300px] items-center justify-center">
          <p className="text-sm text-slate-500">
            Loading wallet...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full max-w-7xl space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-4xl">
            Wallet
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your earnings and withdrawals.
          </p>
        </div>

        {/* Withdrawal Window */}
        <section
          className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${
            withdrawalIsOpen
              ? "border-green-200 bg-green-50"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-start gap-4">

              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  withdrawalIsOpen
                    ? "bg-green-100 text-green-600"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {withdrawalIsOpen ? (
                  <Unlock size={24} />
                ) : (
                  <Lock size={24} />
                )}
              </div>

              <div>

                <div className="flex flex-wrap items-center gap-3">

                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                    Withdrawal Window
                  </h2>

                  {!withdrawalLoading && (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        withdrawalIsOpen
                          ? "animate-pulse-open bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {withdrawalIsOpen
                        ? "OPEN"
                        : "CLOSED"}
                    </span>
                  )}

                </div>

                {withdrawalLoading ? (
                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <RefreshCw
                      size={15}
                      className="animate-spin"
                    />

                    Checking withdrawal window...
                  </div>
                ) : withdrawalIsOpen ? (
                  <>
                    <p className="mt-2 text-sm text-green-700">
                      Withdrawals are currently open.
                      You can submit a withdrawal request now.
                    </p>

                    <div className="mt-3 flex items-center gap-2">

                      <Clock3
                        size={18}
                        className="text-green-600"
                      />

                      <span className="text-lg font-bold tracking-wider text-green-700">
                        {timeRemaining}
                      </span>

                      <span className="text-sm text-green-700">
                        remaining
                      </span>

                    </div>
                  </>
                ) : (
                  <>
                    <p className="mt-2 text-sm text-slate-500">
                      Withdrawals are currently closed.
                      The OPINIX team will open the withdrawal
                      window during the scheduled withdrawal period.
                    </p>

                    <p className="mt-2 text-sm font-medium text-slate-700">
                      Minimum withdrawal:{" "}
                      {money(minWithdrawal)}
                    </p>
                  </>
                )}

              </div>

            </div>

            {withdrawalIsOpen &&
              !canWithdraw && (
                <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
                  Your balance is below the{" "}
                  {money(minWithdrawal)} minimum.
                </div>
              )}

          </div>

          {withdrawalIsOpen &&
            withdrawalSettings?.closes_at && (
              <div className="mt-5 border-t border-green-200 pt-4">

                <p className="text-xs text-green-700">
                  Window closes at{" "}
                  <span className="font-semibold">
                    {new Date(
                      withdrawalSettings.closes_at
                    ).toLocaleString()}
                  </span>
                </p>

              </div>
            )}

        </section>

        {/* Main Balance */}
        <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <p className="text-sm text-slate-400">
                Available Balance
              </p>

              <p className="mt-2 text-4xl font-bold sm:text-5xl">
                <AnimatedAmount value={balance} />
              </p>

              <p className="mt-3 text-sm text-slate-400">
                {isFirstWithdrawal
                  ? `First cash-out deal: withdraw from just ${money(minWithdrawal)}.`
                  : `Minimum withdrawal: ${money(minWithdrawal)}`}
              </p>

            </div>

            <button
              type="button"
              onClick={() => {

                if (!withdrawalIsOpen) {
                  return;
                }

                if (canWithdraw) {
                  setShowWithdraw(true);
                }

              }}
              disabled={
                !withdrawalIsOpen ||
                !canWithdraw
              }
              className={`w-full rounded-xl px-6 py-3 text-sm font-semibold transition sm:w-auto ${
                withdrawalIsOpen && canWithdraw
                  ? "bg-white text-slate-900 hover:bg-slate-100"
                  : "cursor-not-allowed bg-slate-700 text-slate-400"
              }`}
            >
              {!withdrawalIsOpen
                ? "Withdrawals Closed"
                : !canWithdraw
                ? `Minimum ${money(minWithdrawal)} Required`
                : "Withdraw Funds"}
            </button>

          </div>

          {/* Cash-out nudge: turn the minimum
              from a wall into a visible goal. */}
          {balance < minWithdrawal && (
            <div className="mt-6 border-t border-slate-800 pt-5">

              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>
                  {isFirstWithdrawal
                    ? "First cash-out progress"
                    : "Cash-out progress"}
                </span>

                <span className="text-slate-300">
                  {money(balance)} /{" "}
                  {money(minWithdrawal)}
                </span>
              </div>

              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-700"
                  style={{
                    width: `${Math.min(
                      (balance / minWithdrawal) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-3 text-sm text-slate-300">
                You&apos;re only{" "}
                <span className="font-bold text-cyan-300">
                  {money(minWithdrawal - balance)}
                </span>{" "}
                away{isFirstWithdrawal ? " from your first payout" : " from cashing out"} —
                one survey or a daily spin does it.
              </p>

            </div>
          )}

        </section>
        <WithdrawalWindowStatus />

        {/* Wallet Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <WalletCard
            title="Available Balance"
            amount={balance}
            icon={<Wallet size={30} />}
            color="from-blue-600 to-indigo-600"
          />

          <WalletCard
            title="Pending Withdrawals"
            amount={pending}
            icon={<Clock3 size={30} />}
            color="from-orange-500 to-orange-600"
          />

          <WalletCard
            title="Lifetime Earnings"
            amount={lifetime}
            icon={<DollarSign size={30} />}
            color="from-green-500 to-emerald-600"
          />

        </div>

        {/* Withdrawal Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-start gap-4">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Info size={20} />
            </div>

            <div className="min-w-0">

              <h2 className="font-semibold text-slate-900">
                How withdrawals work
              </h2>

              <div className="mt-3 space-y-2 text-sm leading-6 text-slate-500">

                <p>
                  Withdrawals are available during the withdrawal
                  window opened by the OPINIX team.
                </p>

                <p>
                  The withdrawal window remains open for one hour.
                </p>

                <p>
                  You can see the withdrawal window status even
                  if your balance is below{" "}
                  {money(MIN_WITHDRAWAL)}.
                </p>

                <p>
                  Your balance must be at least
                  <span className="font-semibold text-slate-700">
                    {" "} {money(minWithdrawal)}
                  </span>
                  {isFirstWithdrawal
                    ? " for your first cash-out" 
                    : ""}
                  {" "}before you can submit a withdrawal.
                </p>

                <p>
                  You may be contacted by OPINIX using the
                  phone number provided during your withdrawal
                  request for verification.
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* Recent Transactions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-bold text-slate-900 sm:text-2xl">
              Recent Transactions
            </h2>

          </div>

          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center">

            <p className="text-sm font-medium text-slate-700">
              No recent transactions
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your survey earnings and other wallet activity
              will appear here.
            </p>

          </div>

        </section>

        {/* Withdrawal Requests */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-bold text-slate-900 sm:text-2xl">
              Withdrawal Requests
            </h2>

          </div>

          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center">

            <p className="text-sm font-medium text-slate-700">
              No recent withdrawal requests
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your withdrawal requests will appear here.
            </p>

          </div>

        </section>

      </div>

      {/* Withdrawal Modal */}
      {showWithdraw && (
        <WithdrawModal
          balance={balance}
          onClose={() => setShowWithdraw(false)}
          onSuccess={() => {
            setShowWithdraw(false);
            refreshWallet();
            loadWithdrawalSettings();
          }}
        />
      )}

      {/* Celebration popup for fresh wallet credits */}
      {reward && (
        <RewardCelebration
          reward={reward}
          balance={balance}
          onClose={dismiss}
        />
      )}

    </DashboardLayout>
  );
}