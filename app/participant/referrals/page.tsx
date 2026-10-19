"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/dashboardlayout";
import AnimatedAmount from "@/components/fx/AnimatedAmount";
import { useReferrals } from "@/hooks/useReferrals";
import { REFERRAL_BONUS } from "@/lib/rewards";
import {
  Copy,
  Gift,
  Users,
  Clock3,
  CheckCircle2,
  DollarSign,
  Share2,
  Link2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

// Progress goal for the "next reward" milestone.
const GOAL = 5;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "OP";

  if (parts.length === 1)
    return parts[0].slice(0, 2).toUpperCase();

  return (
    parts[0][0] + parts[parts.length - 1][0]
  ).toUpperCase();
}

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

  // Built client-side so we never SSR window.
  const [inviteLink, setInviteLink] = useState("");

  useEffect(() => {
    if (referralCode) {
      setInviteLink(
        `${window.location.origin}/auth/signup?ref=${referralCode}`
      );
    }
  }, [referralCode]);

  const shareMessage = `I'm earning real money on OPINIX for sharing my opinions. Join with my link and start earning too: ${inviteLink}`;

  async function copy(text: string, label: string) {
    if (!text) return;

    await navigator.clipboard.writeText(text);

    toast.success(`${label} copied!`);
  }

  async function shareNative() {
    try {
      await navigator.share({
        title: "Earn on OPINIX",
        text: shareMessage,
        url: inviteLink,
      });
    } catch {
      // User dismissed the sheet — ignore.
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="h-10 w-52 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-48 animate-pulse rounded-3xl bg-slate-200" />
          <div className="grid gap-6 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const percentToGoal = Math.min(
    (referralEarnings / GOAL) * 100,
    100
  );

  const friendsToGoal = Math.max(
    Math.ceil((GOAL - referralEarnings) / REFERRAL_BONUS),
    0
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-slate-900">
            Invite &amp; Earn
          </h1>

          <p className="mt-2 text-slate-500">
            You earn{" "}
            <span className="font-bold text-green-600">
              ${REFERRAL_BONUS.toFixed(2)}
            </span>{" "}
            for every friend who joins with your link
            and starts earning. Paid automatically,
            with confetti. 🎉
          </p>
        </div>

        {/* Invite link hero */}
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg shadow-blue-600/20 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Gift size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Your invite link
              </h2>

              <p className="text-sm text-blue-100">
                One tap — your friend signs up already
                matched to you.
              </p>
            </div>
          </div>

          {/* Link bar */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
              <Link2 size={18} className="shrink-0 text-blue-200" />

              <span className="truncate text-sm font-medium text-white">
                {inviteLink || "Loading link…"}
              </span>
            </div>

            <button
              onClick={() => copy(inviteLink, "Invite link")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50 active:scale-[0.98]"
            >
              <Copy size={16} />
              Copy link
            </button>
          </div>

          {/* Share buttons */}
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-[0.98]"
            >
              <img
                src="https://cdn.simpleicons.org/whatsapp/ffffff"
                alt=""
                className="h-4 w-4"
              />
              Share on WhatsApp
            </a>

            <button
              onClick={shareNative}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25 active:scale-[0.98]"
            >
              <Share2 size={16} />
              More ways…
            </button>

            <button
              onClick={() => copy(referralCode, "Referral code")}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25 active:scale-[0.98]"
            >
              <Copy size={16} />
              Code: {referralCode}
            </button>
          </div>
        </div>

        {/* How it works */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Share2,
              step: "1",
              title: "Share your link",
              text: `Send it to a friend — the code is baked in.`,
            },
            {
              icon: Users,
              step: "2",
              title: "They join & earn",
              text: "They sign up and complete their first survey or spin.",
            },
            {
              icon: Sparkles,
              step: "3",
              title: "You get paid",
              text: `$${REFERRAL_BONUS.toFixed(2)} lands in your wallet automatically.`,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={19} />
                  </div>

                  <h3 className="font-bold text-slate-900">
                    {item.title}
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Users className="mb-4 text-blue-600" size={30} />

            <p className="text-sm text-slate-500">Total Referrals</p>

            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              {totalReferrals}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Clock3 className="mb-4 text-orange-500" size={30} />

            <p className="text-sm text-slate-500">
              Still warming up
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              {pendingReferrals}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <CheckCircle2 className="mb-4 text-green-600" size={30} />

            <p className="text-sm text-slate-500">Earning friends</p>

            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              {qualifiedReferrals}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <DollarSign className="mb-4 text-emerald-600" size={30} />

            <p className="text-sm text-slate-500">
              Referral earnings
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-green-600">
              <AnimatedAmount value={referralEarnings} prefix="$" />
            </h2>
          </div>
        </div>

        {/* Milestone */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-slate-900">
              🎯 Next ${GOAL.toFixed(2)} of referral rewards
            </h2>

            <span className="text-sm font-semibold text-blue-600">
              {referralEarnings >= GOAL
                ? "Goal smashed — keep going! 🔥"
                : `${friendsToGoal} friend${friendsToGoal === 1 ? "" : "s"} to go`}
            </span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-700"
              style={{ width: `${percentToGoal}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-500">
            ${referralEarnings.toFixed(2)} earned so far
            {referralEarnings < GOAL &&
              ` — $${(GOAL - referralEarnings).toFixed(2)} to hit your next goal.`}
          </p>
        </div>

        {/* Referral history */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Your referrals
            </h2>
          </div>

          {referrals.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Gift size={26} />
              </div>

              <p className="mt-4 font-semibold text-slate-800">
                No referrals yet
              </p>

              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                Share your link above — every friend who
                starts earning pays you ${REFERRAL_BONUS.toFixed(2)}.
              </p>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
              >
                <img
                  src="https://cdn.simpleicons.org/whatsapp/ffffff"
                  alt=""
                  className="h-4 w-4"
                />
                Share on WhatsApp
                <ArrowRight size={15} />
              </a>
            </div>
          ) : (
            referrals.map((referral) => (
              <div
                key={referral.id}
                className="flex items-center justify-between gap-4 border-b border-slate-100 p-5 last:border-b-0 hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
                    {initials(referral.full_name || "?")}
                  </span>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {referral.full_name || "OPINIX User"}
                    </h3>

                    <p className="text-sm text-slate-500">
                      {referral.country || "—"} · joined{" "}
                      {new Date(
                        referral.created_at
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                    referral.completed_surveys > 0
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {referral.completed_surveys > 0
                    ? "Earning ✓"
                    : "Pending"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
