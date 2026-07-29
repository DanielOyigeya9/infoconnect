import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import {
  ArrowLeft,
  Wallet,
  Trophy,
  Globe,
  Calendar,
  User,
  BadgeDollarSign,
  Bell,
  ClipboardList,
} from "lucide-react";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function ParticipantDetails({
  params,
}: Props) {
  const { id } = await params;

  const supabase = await createClient();

  //--------------------------------------------------
  // Profile
  //--------------------------------------------------

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (!profile) {
    notFound();
  }

  //--------------------------------------------------
  // Wallet
  //--------------------------------------------------

  const { data: wallet } = await supabase
    .from("wallets")
    .select("*")
    .eq("user_id", id)
    .single();

  //--------------------------------------------------
  // Transactions
  //--------------------------------------------------

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", id)
    .order("created_at", {
      ascending: false,
    })
    .limit(10);

  //--------------------------------------------------
  // Notifications
  //--------------------------------------------------

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", id)
    .order("created_at", {
      ascending: false,
    })
    .limit(10);

  return (
    <div className="space-y-8">

      <Link
        href="/admin/participants"
        className="inline-flex items-center gap-2 text-blue-600 hover:underline"
      >
        <ArrowLeft size={18} />
        Back to Participants
      </Link>

      <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">

        <div className="flex items-center gap-6">

          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/20">

            <User size={42} />

          </div>

          <div>

            <h1 className="text-4xl font-bold">
              {profile.full_name}
            </h1>

            <p className="mt-2 text-blue-100">

              {profile.country}

            </p>

            <p className="mt-1 capitalize">

              {profile.status}

            </p>

          </div>

        </div>

      </div>

      <div className="grid gap-6 lg:grid-cols-4">

        <div className="rounded-2xl bg-white p-6 shadow">

          <Wallet
            className="mb-4 text-green-600"
            size={34}
          />

          <p className="text-slate-500">
            Wallet Balance
          </p>

          <h2 className="mt-2 text-3xl font-bold">

            $
            {Number(
              wallet?.balance ?? 0
            ).toFixed(2)}

          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <BadgeDollarSign
            className="mb-4 text-blue-600"
            size={34}
          />

          <p className="text-slate-500">

            Lifetime Earnings

          </p>

          <h2 className="mt-2 text-3xl font-bold">

            $
            {Number(
              wallet?.lifetime_earnings ?? 0
            ).toFixed(2)}

          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <ClipboardList
            className="mb-4 text-purple-600"
            size={34}
          />

          <p className="text-slate-500">

            Completed Surveys

          </p>

          <h2 className="mt-2 text-3xl font-bold">

            {profile.completed_surveys}

          </h2>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow">

          <Trophy
            className="mb-4 text-orange-500"
            size={34}
          />

          <p className="text-slate-500">

            Points

          </p>

          <h2 className="mt-2 text-3xl font-bold">

            {profile.points}

          </h2>

        </div>

      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        <div className="rounded-2xl bg-white p-6 shadow">

          <h2 className="mb-6 text-2xl font-bold">

            Participant Information

          </h2>

          <div className="space-y-4">

            <div className="flex justify-between">

              <span className="text-slate-500">
                Country
              </span>

              <strong>
                {profile.country}
              </strong>

            </div>

            <div className="flex justify-between">

              <span className="text-slate-500">
                Referral Code
              </span>

              <strong>

                {profile.referral_code}

              </strong>

            </div>

            <div className="flex justify-between">

              <span className="text-slate-500">
                Referral Rewarded
              </span>

              <strong>

                {profile.referral_rewarded
                  ? "Yes"
                  : "No"}

              </strong>

            </div>

            <div className="flex justify-between">

              <span className="text-slate-500">
                Pending Balance
              </span>

              <strong>

                $
                {Number(
                  wallet?.pending ?? 0
                ).toFixed(2)}

              </strong>

            </div>

            <div className="flex justify-between">

              <span className="text-slate-500">
                Joined
              </span>

              <strong>

                {new Date(
                  profile.created_at
                ).toLocaleDateString()}

              </strong>

            </div>

          </div>

        </div>

                <div className="rounded-2xl bg-white p-6 shadow">

          <h2 className="mb-6 text-2xl font-bold">
            Recent Transactions
          </h2>

          {transactions && transactions.length > 0 ? (

            <div className="space-y-4">

              {transactions.map((transaction: any) => (

                <div
                  key={transaction.id}
                  className="rounded-xl border p-4"
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="font-semibold">

                        {transaction.description}

                      </p>

                      <p className="mt-1 text-sm text-slate-500">

                        {transaction.source}

                      </p>

                    </div>

                    <div className="text-right">

                      <p
                        className={`font-bold ${
                          transaction.type === "credit"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >

                        {transaction.type === "credit"
                          ? "+"
                          : "-"}

                        ${Number(
                          transaction.amount
                        ).toFixed(2)}

                      </p>

                      <p className="text-sm text-slate-500 capitalize">

                        {transaction.status}

                      </p>

                    </div>

                  </div>

                  <p className="mt-3 text-xs text-slate-400">

                    {new Date(
                      transaction.created_at
                    ).toLocaleString()}

                  </p>

                </div>

              ))}

            </div>

          ) : (

            <div className="rounded-xl border border-dashed p-8 text-center">

              <BadgeDollarSign
                size={42}
                className="mx-auto text-slate-300"
              />

              <p className="mt-4 text-slate-500">

                No transactions found.

              </p>

            </div>

          )}

        </div>

      </div>

      <div className="rounded-2xl bg-white p-6 shadow">

        <div className="mb-6 flex items-center gap-3">

          <Bell
            className="text-blue-600"
            size={28}
          />

          <h2 className="text-2xl font-bold">

            Recent Notifications

          </h2>

        </div>

        {notifications && notifications.length > 0 ? (

          <div className="space-y-4">

            {notifications.map((notification: any) => (

              <div
                key={notification.id}
                className="rounded-xl border p-4"
              >

                <div className="flex items-center justify-between">

                  <h3 className="font-semibold">

                    {notification.title}

                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      notification.is_read
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >

                    {notification.is_read
                      ? "Read"
                      : "Unread"}

                  </span>

                </div>

                <p className="mt-3 text-slate-600">

                  {notification.message}

                </p>

                <p className="mt-3 text-xs text-slate-400">

                  {new Date(
                    notification.created_at
                  ).toLocaleString()}

                </p>

              </div>

            ))}

          </div>

        ) : (

          <div className="rounded-xl border border-dashed p-8 text-center">

            <Bell
              size={42}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 text-slate-500">

              No notifications found.

            </p>

          </div>

        )}

      </div>

    </div>
  );
}