"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/dashboardlayout";
import { supabase } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  country: string;
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data } = await supabase
      .from("profiles")
      .select(`
        id,
        full_name,
        email,
        country
      `)
      .eq("id", user.id)
      .single();

    if (data) {
      setProfile(data);
      setName(data.full_name ?? "");
    }

    setLoading(false);
  }

  async function saveProfile() {
    if (!profile) return;

    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: name,
      })
      .eq("id", profile.id);

    setSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Profile updated successfully.");

    loadProfile();
  }

  function deleteAccount() {
    toast.error("Account deletion will be added in the next update.");
  }

  if (loading) {
    return (
      <DashboardLayout>
        Loading...
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>

      <div className="mx-auto max-w-4xl space-y-8">

        <div>

          <h1 className="text-4xl font-bold">
            Settings
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your account information.
          </p>

        </div>

        {/* Profile */}

        <div className="rounded-2xl border bg-white p-8 shadow-sm">

          <h2 className="mb-8 text-2xl font-bold">
            Profile
          </h2>

          <div className="space-y-6">

            <div>

              <label className="mb-2 block font-medium">
                Full Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">
                Email
              </label>

              <input
                value={profile?.email ?? ""}
                disabled
                className="w-full cursor-not-allowed rounded-xl border bg-slate-100 px-4 py-3 text-slate-500"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">
                Country
              </label>

              <input
                value={profile?.country ?? ""}
                disabled
                className="w-full cursor-not-allowed rounded-xl border bg-slate-100 px-4 py-3 text-slate-500"
              />

            </div>

            <div className="pt-4">

              <button
                onClick={saveProfile}
                disabled={saving}
                className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

            </div>

          </div>

        </div>

        {/* Danger Zone */}

        <div className="rounded-2xl border border-red-200 bg-red-50 p-8">

          <h2 className="text-2xl font-bold text-red-600">
            Danger Zone
          </h2>

          <p className="mt-3 text-slate-600">
            Deleting your account permanently removes your
            wallet, rewards, completed surveys, transactions,
            and notifications.
          </p>

          <button
            onClick={deleteAccount}
            className="mt-8 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
          >
            Delete Account
          </button>

        </div>

      </div>

    </DashboardLayout>
  );
}