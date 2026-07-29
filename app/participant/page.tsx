import DashboardLayout from "@/components/dashboard/dashboardlayout";
import BalanceCard from "@/components/dashboard/balancecard";
import StatCard from "@/components/dashboard/StatCard";
import SurveyCard from "@/components/dashboard/SurveyCard";

import { createClient } from "@/lib/supabase/server";

import {
  ClipboardList,
  DollarSign,
  Users,
  Clock3,
} from "lucide-react";

export default async function ParticipantDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let balance = 0;
  let totalEarnings = 0;
  let completedSurveys = 0;
  let pendingRewards = 0;
  let referralCount = 0;

  if (user) {
    //--------------------------------------------------
    // Wallet
    //--------------------------------------------------

    const { data: wallet } = await supabase
      .from("wallets")
      .select(
        `
        balance,
        pending,
        lifetime_earnings
      `
      )
      .eq("user_id", user.id)
      .single();

    balance = Number(wallet?.balance ?? 0);

    pendingRewards = Number(wallet?.pending ?? 0);

    totalEarnings = Number(
      wallet?.lifetime_earnings ?? 0
    );

    //--------------------------------------------------
    // Profile
    //--------------------------------------------------

    const { data: profile } = await supabase
      .from("profiles")
      .select(
        `
        completed_surveys
      `
      )
      .eq("id", user.id)
      .single();

    completedSurveys =
      profile?.completed_surveys ?? 0;

    //--------------------------------------------------
    // Referrals
    //--------------------------------------------------

    const { count } = await supabase
      .from("profiles")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq("referred_by", user.id);

    referralCount = count ?? 0;
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        <BalanceCard balance={balance} />

        <section>

          <h2 className="mb-5 text-2xl font-bold">
            Your Statistics
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Completed Surveys"
              value={completedSurveys.toString()}
              icon={
                <ClipboardList className="text-blue-600" />
              }
            />

            <StatCard
              title="Total Earnings"
              value={`$${totalEarnings.toFixed(2)}`}
              icon={
                <DollarSign className="text-green-600" />
              }
            />

            <StatCard
              title="Referrals"
              value={referralCount.toString()}
              icon={
                <Users className="text-purple-600" />
              }
            />

            <StatCard
              title="Pending Rewards"
              value={`$${pendingRewards.toFixed(2)}`}
              icon={
                <Clock3 className="text-orange-600" />
              }
            />

          </div>

        </section>

        <section>

          <h2 className="mb-5 text-2xl font-bold">
            Available Surveys
          </h2>

          <SurveyCard
            title="CPX Research"
            description="Complete surveys from companies around the world and earn rewards."
            buttonText="Start Earning"
          />

        </section>

      </div>
    </DashboardLayout>
  );
}