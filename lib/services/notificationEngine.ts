import { SupabaseClient } from "@supabase/supabase-js";

interface NotificationParams {
  supabase: SupabaseClient;

  userId: string;

  title: string;

  message: string;
}

export async function createNotification({
  supabase,
  userId,
  title,
  message,
}: NotificationParams) {
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      user_id: userId,
      title,
      message,
      is_read: false,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| Survey Notifications
|--------------------------------------------------------------------------
*/

export async function notifySurveyCompleted(
  supabase: SupabaseClient,
  userId: string,
  reward: number,
  surveyTitle: string
) {
  return createNotification({
    supabase,

    userId,

    title: "Survey Completed 🎉",

    message: `You completed "${surveyTitle}" and earned $${reward}.`,
  });
}

/*
|--------------------------------------------------------------------------
| Referral Notifications
|--------------------------------------------------------------------------
*/

export async function notifyReferralBonus(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createNotification({
    supabase,

    userId,

    title: "Referral Bonus 🎁",

    message: `You earned $${amount} from a referral reward.`,
  });
}

/*
|--------------------------------------------------------------------------
| Withdrawal Notifications
|--------------------------------------------------------------------------
*/

export async function notifyWithdrawalRequested(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createNotification({
    supabase,

    userId,

    title: "Withdrawal Requested",

    message: `Your withdrawal request for $${amount} has been received.`,
  });
}

export async function notifyWithdrawalApproved(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createNotification({
    supabase,

    userId,

    title: "Withdrawal Approved ✅",

    message: `Your withdrawal of $${amount} has been approved.`,
  });
}

export async function notifyWithdrawalRejected(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createNotification({
    supabase,

    userId,

    title: "Withdrawal Rejected",

    message: `Your withdrawal of $${amount} was rejected.`,
  });
}

/*
|--------------------------------------------------------------------------
| Admin Notifications
|--------------------------------------------------------------------------
*/

export async function notifyAnnouncement(
  supabase: SupabaseClient,
  userId: string,
  title: string,
  message: string
) {
  return createNotification({
    supabase,

    userId,

    title,

    message,
  });
}

/*
|--------------------------------------------------------------------------
| Bonus Notifications
|--------------------------------------------------------------------------
*/

export async function notifyBonus(
  supabase: SupabaseClient,
  userId: string,
  amount: number
) {
  return createNotification({
    supabase,

    userId,

    title: "Bonus Received 🎁",

    message: `You received a bonus of $${amount}.`,
  });
}