import { SupabaseClient } from "@supabase/supabase-js";

interface RewardEngineParams {
  supabase: SupabaseClient;
  responseId: string;
}

export async function rewardEngine({
  supabase,
  responseId,
}: RewardEngineParams) {
  const { error } = await supabase.rpc("reward_engine", {
    p_response_id: responseId,
  });

  if (error) {
    throw error;
  }

  return {
    success: true,
  };
}