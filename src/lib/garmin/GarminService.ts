import { createClient } from "@/lib/supabase/server";
import type { GarminDailySummary, GarminManualInput } from "@/types";

export interface IGarminService {
  getDailySummary(userId: string, date: string): Promise<GarminDailySummary | null>;
  saveManualDailySummary(
    userId: string,
    data: GarminManualInput
  ): Promise<GarminDailySummary>;
}

/**
 * MVP implementation: manual daily entry stored in Supabase.
 * Replace internals with Garmin Connect API / garminconnect when ready.
 */
export class GarminService implements IGarminService {
  async getDailySummary(
    userId: string,
    date: string
  ): Promise<GarminDailySummary | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("garmin_daily_summary")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data as GarminDailySummary | null;
  }

  async saveManualDailySummary(
    userId: string,
    input: GarminManualInput
  ): Promise<GarminDailySummary> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("garmin_daily_summary")
      .upsert(
        {
          user_id: userId,
          date: input.date,
          active_calories: input.active_calories,
          resting_calories: input.resting_calories,
          total_calories_burned: input.total_calories_burned,
          steps: input.steps,
        },
        { onConflict: "user_id,date" }
      )
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as GarminDailySummary;
  }
}

export const garminService = new GarminService();
