"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export interface WhatsAppJoinClaim {
  id: string;
  phone: string;
  status: "pending" | "verified" | "declined";
}

// -----------------------------------------
// Dashboard "Join our WhatsApp" card state:
// none -> pending (claimed) -> verified /
// declined (can re-claim).
// -----------------------------------------

export function useWhatsAppJoin() {
  const [claim, setClaim] =
    useState<WhatsAppJoinClaim | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setClaim(null);
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("whatsapp_join_requests")
      .select("id, phone, status")
      .eq("user_id", user.id)
      .maybeSingle();

    setClaim(
      data
        ? {
            id: data.id,
            phone: data.phone,
            status: data.status as WhatsAppJoinClaim["status"],
          }
        : null
    );

    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function submitClaim(
    phone: string
  ): Promise<boolean> {
    const cleaned = phone.replace(/[^\d+]/g, "");

    if (!/^\+?\d{8,15}$/.test(cleaned)) {
      setError(
        "Enter the WhatsApp number you joined with, including country code (e.g. +2348012345678)."
      );
      return false;
    }

    setSubmitting(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("You must be logged in.");
      setSubmitting(false);
      return false;
    }

    if (claim?.status === "declined") {
      // Re-claim: flip our declined row back to
      // pending (allowed by RLS for own row only).
      const { error: updateError } = await supabase
        .from("whatsapp_join_requests")
        .update({
          phone: cleaned,
          status: "pending",
          created_at: new Date().toISOString(),
        })
        .eq("id", claim.id)
        .eq("status", "declined");

      if (updateError) {
        setError(
          updateError.message ||
            "Unable to resubmit right now."
        );
        setSubmitting(false);
        return false;
      }
    } else {
      const { error: insertError } = await supabase
        .from("whatsapp_join_requests")
        .insert({
          user_id: user.id,
          phone: cleaned,
          status: "pending",
        });

      if (insertError) {
        setError(
          insertError.message ||
            "Unable to submit right now."
        );
        setSubmitting(false);
        return false;
      }
    }

    await refresh();

    setSubmitting(false);
    return true;
  }

  return {
    claim,
    loading,
    submitting,
    error,
    submitClaim,
  };
}
