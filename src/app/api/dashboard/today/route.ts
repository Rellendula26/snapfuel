import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { garminService } from "@/lib/garmin/GarminService";
import { todayDateString } from "@/lib/utils";
import type { DashboardToday, Meal } from "@/types";

export async function GET() {
  const { user, supabase, unauthorized } = await requireUser();
  if (unauthorized) return unauthorized;

  const date = todayDateString();
  const start = `${date}T00:00:00.000Z`;
  const end = `${date}T23:59:59.999Z`;

  const { data: meals, error } = await supabase
    .from("meals")
    .select("*, meal_items(*)")
    .eq("user_id", user!.id)
    .gte("created_at", start)
    .lte("created_at", end)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mealList = (meals ?? []) as Meal[];
  const consumed = mealList.reduce(
    (acc, m) => ({
      calories: acc.calories + (m.confirmed_calories ?? 0),
      protein_g: acc.protein_g + Number(m.protein_g ?? 0),
      carbs_g: acc.carbs_g + Number(m.carbs_g ?? 0),
      fat_g: acc.fat_g + Number(m.fat_g ?? 0),
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
  );

  const burned = await garminService.getDailySummary(user!.id, date);
  const burnedCalories = burned?.total_calories_burned ?? 0;

  const payload: DashboardToday = {
    date,
    meals: mealList,
    consumed,
    burned,
    net_calories: consumed.calories - burnedCalories,
  };

  return NextResponse.json(payload);
}
