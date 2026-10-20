"use client";

import { useState } from "react";
import {
  useWhatsAppJoin,
} from "@/hooks/useWhatsAppJoin";
import {
  WHATSAPP_JOIN_REWARD,
  WHATSAPP_GROUP_LINK,
} from "@/lib/rewards";
import { money } from "@/lib/withdrawals";
import {
  Clock3,
  MessageCircle,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

// -----------------------------------------
// Dashboard "Join our WhatsApp" card.
// Not a passive link: users must join the
// group, then claim with the number they
// joined with. An admin checks the group
// participant list and verifies — only then
// does the reward hit the wallet (with
// confetti, via the normal credit pipeline).
// -----------------------------------------

export default function WhatsAppJoinCard() {
  const {
    claim,
    loading,
    submitting,
    error,
    submitClaim,
  } = useWhatsAppJoin();

  const [phone, setPhone] = useState("");

  // The claim button only unlocks after they
  // actually open the group — no drive-by claiming.
  const [openedGroup, setOpenedGroup] =
    useState(false);

  if (loading) {
    return (
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
    );
  }

  // Verified members don't need the card anymore.
  if (claim?.status === "verified") {
    return null;
  }

  function openGroup() {
    window.open(
      WHATSAPP_GROUP_LINK,
      "_blank",
      "noopener,noreferrer"
    );
    setOpenedGroup(true);
  }

  async function handleClaim() {
    const ok = await submitClaim(phone);

    if (ok) {
      toast.success(
        "Claim submitted! We'll verify you in the group shortly."
      );
      setPhone("");
      setOpenedGroup(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
      <div className="flex items-start gap-4 p-5 sm:p-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/10 text-[#25D366]">
          <MessageCircle size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-bold text-slate-900">
              Join the OPINIX WhatsApp Community
            </h2>

            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-700">
              Earn {money(WHATSAPP_JOIN_REWARD)}
            </span>
          </div>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Withdrawal-window alerts, spin bonuses and
            payout proof — straight to WhatsApp. Join the
            group with the number on your account, then
            claim below. We check the member list and pay
            you {money(WHATSAPP_JOIN_REWARD)} once
            you&apos;re confirmed.
          </p>

          {/* Pending: already claimed */}
          {claim?.status === "pending" ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <Clock3
                size={18}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-800">
                  Waiting for verification
                </p>

                <p className="mt-0.5 text-sm text-amber-700">
                  You claimed with{" "}
                  <span className="font-semibold">
                    {claim.phone}
                  </span>
                  . We&apos;ll confirm you&apos;re in the
                  group and credit{" "}
                  {money(WHATSAPP_JOIN_REWARD)} — usually
                  within 24 hours.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Declined: nudge to actually join */}
              {claim?.status === "declined" && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <AlertTriangle
                    size={18}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <p className="text-sm text-red-700">
                    We couldn&apos;t find your number in
                    the group. Join below with your real
                    WhatsApp number, then claim again.
                  </p>
                </div>
              )}

              {/* Step 1: open the group */}
              <button
                type="button"
                onClick={openGroup}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-[0.99] sm:w-auto"
              >
                <MessageCircle size={17} />
                Step 1 — Open the group
                <ArrowRight size={15} />
              </button>

              {/* Step 2: claim with the number */}
              <div
                className={`mt-4 transition-opacity duration-300 ${
                  openedGroup
                    ? "opacity-100"
                    : "pointer-events-none opacity-40"
                }`}
              >
                <p className="text-sm font-semibold text-slate-700">
                  Step 2 — I joined. My WhatsApp number:
                </p>

                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value)
                    }
                    disabled={submitting}
                    inputMode="tel"
                    placeholder="+234 801 234 5678"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 sm:max-w-xs"
                  />

                  <button
                    type="button"
                    onClick={handleClaim}
                    disabled={
                      submitting ||
                      phone.trim().length < 8
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Submitting…"
                      : `Claim ${money(WHATSAPP_JOIN_REWARD)}`}
                  </button>
                </div>

                {error && (
                  <p className="mt-2 text-sm text-red-600">
                    {error}
                  </p>
                )}

                <p className="mt-2 text-xs text-slate-400">
                  Use the international format (+…). An
                  admin checks the group&apos;s participant
                  list before the reward is paid.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
