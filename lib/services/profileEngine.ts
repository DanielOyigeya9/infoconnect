import { SupabaseClient } from "@supabase/supabase-js";

interface UpdateProfileParams {
  supabase: SupabaseClient;
  userId: string;
  reward: number;
}

export async function updateProfile({
  supabase,
  userId,
  reward,
}: UpdateProfileParams) {
  // Load profile
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !profile) {
    throw new Error("Profile not found.");
  }

  const currentBalance = Number(profile.balance ?? 0);
  const currentPoints = Number(profile.points ?? 0);
  const completedSurveys = Number(profile.completed_surveys ?? 0);
  const lifetimeEarnings = Number(profile.lifetime_earnings ?? 0);

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      balance: currentBalance + reward,

      points: currentPoints + 1,

      completed_surveys: completedSurveys + 1,

      lifetime_earnings: lifetimeEarnings + reward,
    })
    .eq("id", userId);

  if (updateError) {
    throw updateError;
  }

  return true;
}