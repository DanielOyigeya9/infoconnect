"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export interface Profile {
  id: string;
  full_name: string;
  country: string;
  role: string;
  points: number;
  status: string;
  referral_code: string;
  referred_by: string | null;
  referral_count: number;
  completed_surveys: number;
  created_at: string;
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(userId: string) {
    console.log("Loading profile for:", userId);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId);

    console.log("Profiles returned:", data);
    console.log("Profile error:", error);

    if (error) {
      console.error(error);
      setProfile(null);
    } else if (data && data.length > 0) {
      setProfile(data[0] as Profile);
    } else {
      console.log("No profile found.");
      setProfile(null);
    }

    setLoading(false);
  }

  useEffect(() => {
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      console.log("Logged in user:", user);

      if (user) {
        await loadProfile(user.id);
      } else {
        setLoading(false);
      }
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        console.log("Auth changed:", session?.user);

        if (session?.user) {
          setLoading(true);
          await loadProfile(session.user.id);
        } else {
          setProfile(null);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    profile,
    loading,
  };
}