import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";
import {
  creditUser,
  WHATSAPP_JOIN_REWARD,
} from "@/lib/rewards";

// ----------------------------------------------------
// Admin-only review of a WhatsApp community join claim.
//   verify  -> mark verified + credit the one-time
//              $0.20 reward (deduped per user, fires the
//              normal notification + celebration pipeline)
//   decline -> mark declined; the user can re-claim
//              after actually joining the group.
// ----------------------------------------------------

export async function POST(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const action = String(
      formData.get("action") || ""
    );

    // Load the claim with the service-role client
    // (bypasses the user-facing RLS on this table).
    const { data: claim, error: claimError } =
      await admin
        .from("whatsapp_join_requests")
        .select("id, user_id, phone, status")
        .eq("id", id)
        .maybeSingle();

    if (claimError || !claim) {
      return NextResponse.json(
        { error: "Claim not found." },
        { status: 404 }
      );
    }

    if (claim.status !== "pending") {
      return NextResponse.json(
        { error: "This claim has already been reviewed." },
        { status: 400 }
      );
    }

    if (action === "verify") {
      const { error: updateError } = await admin
        .from("whatsapp_join_requests")
        .update({
          status: "verified",
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
        })
        .eq("id", claim.id)
        .eq("status", "pending");

      if (updateError) {
        console.error(
          "WhatsApp join verify error:",
          updateError
        );

        return NextResponse.json(
          { error: "Unable to verify claim." },
          { status: 500 }
        );
      }

      // One-time reward. creditUser dedupes on the
      // fixed id, so double-verification can never
      // double-pay.
      try {
        await creditUser({
          supabase: admin,
          userId: claim.user_id,
          amount: WHATSAPP_JOIN_REWARD,
          provider: "whatsapp_community",
          transactionId: `whatsapp_join:${claim.user_id}`,
          description:
            "Reward for joining the OPINIX WhatsApp community!",
        });
      } catch (creditError) {
        // Verification stands; the credit can be
        // retried from the admin page later.
        console.error(
          "WhatsApp join credit failed:",
          creditError
        );
      }

      return NextResponse.redirect(
        new URL(
          "/admin/whatsapp-joins?verified=1",
          request.url
        )
      );
    }

    if (action === "decline") {
      const { error: updateError } = await admin
        .from("whatsapp_join_requests")
        .update({
          status: "declined",
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
        })
        .eq("id", claim.id)
        .eq("status", "pending");

      if (updateError) {
        console.error(
          "WhatsApp join decline error:",
          updateError
        );

        return NextResponse.json(
          { error: "Unable to decline claim." },
          { status: 500 }
        );
      }

      await admin.from("notifications").insert({
        user_id: claim.user_id,
        title: "WhatsApp Join Not Found",
        message:
          "We couldn't find your number in the OPINIX WhatsApp group. Join with the number you claimed, then submit again to earn your reward.",
        is_read: false,
      });

      return NextResponse.redirect(
        new URL(
          "/admin/whatsapp-joins?declined=1",
          request.url
        )
      );
    }

    return NextResponse.json(
      { error: "Invalid review action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("WHATSAPP JOIN REVIEW ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error.",
      },
      { status: 500 }
    );
  }
}
