"use client";

import DashboardLayout from "@/components/dashboard/dashboardlayout";
import BalanceCard from "@/components/dashboard/balancecard";

import { useUser } from "@/hooks/useUser";
import { useWallet } from "@/hooks/useWallet";
import { useProfile } from "@/hooks/useProfile";

import {
  User,
  Mail,
  Globe,
  Award,
  ClipboardCheck,
  Copy,
  Calendar,
} from "lucide-react";

import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, loading } = useUser();
  const { wallet, loading: walletLoading } = useWallet();
  const {
    profile,
    loading: profileLoading,
  } = useProfile();

  if (
    loading ||
    walletLoading ||
    profileLoading
  ) {
    return (
      <DashboardLayout>
        <div className="p-8">
          Loading profile...
        </div>
      </DashboardLayout>
    );
  }

  if (!user || !profile) {
    return (
      <DashboardLayout>
        <div className="p-8">
          Profile not found.
        </div>
      </DashboardLayout>
    );
  }

  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const joinedDate = new Date(
    user.created_at
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const verified = !!user.email_confirmed_at;

  async function copyReferralCode() {
  if (!profile) return;

  await navigator.clipboard.writeText(
    profile.referral_code
  );

  toast.success("Referral code copied!");
}

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}

        <div>

          <h1 className="text-4xl font-bold">
            My Profile
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your InfoConnect account.
          </p>

        </div>

        {/* Profile Card */}

        <div className="rounded-3xl bg-white p-8 shadow">

          <div className="flex flex-col items-center">

            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-4xl font-bold text-white">

              {initials}

            </div>

            <h2 className="mt-6 text-3xl font-bold">
              {profile.full_name}
            </h2>

            <p className="mt-2 text-slate-500">
              {profile.role}
            </p>

          </div>

          {/* Stats */}

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

            <div className="rounded-2xl border p-5">

              <div className="flex items-center gap-2">

                <Mail
                  size={18}
                  className="text-blue-600"
                />

                <span className="font-semibold">
                  Email
                </span>

              </div>

              <p className="mt-3 text-slate-600 break-all">
                {user.email}
              </p>

            </div>

            <div className="rounded-2xl border p-5">

              <div className="flex items-center gap-2">

                <Globe
                  size={18}
                  className="text-green-600"
                />

                <span className="font-semibold">
                  Country
                </span>

              </div>

              <p className="mt-3">
                {profile.country}
              </p>

            </div>

            <div className="rounded-2xl border p-5">

              <div className="flex items-center gap-2">

                <User
                  size={18}
                  className="text-purple-600"
                />

                <span className="font-semibold">
                  Status
                </span>

              </div>

              <p className="mt-3 capitalize">
                {profile.status}
              </p>

            </div>

            <div className="rounded-2xl border p-5">

              <div className="flex items-center gap-2">

                <Award
                  size={18}
                  className="text-yellow-600"
                />

                <span className="font-semibold">
                  Points
                </span>

              </div>

              <p className="mt-3 text-2xl font-bold">
                {profile.points}
              </p>

            </div>

            <div className="rounded-2xl border p-5">

              <div className="flex items-center gap-2">

                <ClipboardCheck
                  size={18}
                  className="text-indigo-600"
                />

                <span className="font-semibold">
                  Completed Surveys
                </span>

              </div>

              <p className="mt-3 text-2xl font-bold">
                {profile.completed_surveys}
              </p>

            </div>

            <div className="rounded-2xl border p-5">

              <div className="flex items-center gap-2">

                <Calendar
                  size={18}
                  className="text-orange-600"
                />

                <span className="font-semibold">
                  Member Since
                </span>

              </div>

              <p className="mt-3">
                {joinedDate}
              </p>

            </div>

          </div>

          {/* Referral */}

          <div className="mt-10 rounded-2xl bg-slate-50 p-6">

            <h3 className="text-xl font-bold">
              Referral Code
            </h3>

            <p className="mt-2 text-slate-500">
              Invite your friends and earn rewards after they complete their first survey.
            </p>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row">

              <div className="flex-1 rounded-xl border bg-white p-4 text-center text-2xl font-bold tracking-widest">

                {profile.referral_code}

              </div>

              <button
                onClick={copyReferralCode}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white hover:bg-blue-700"
              >

                <Copy size={18} />

                Copy

              </button>

            </div>

          </div>

        </div>

        {/* Wallet */}

        <BalanceCard
          balance={wallet?.balance ?? 0}
        />

      </div>
    </DashboardLayout>
  );
}