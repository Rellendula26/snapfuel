import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { garminService } from "@/lib/garmin/GarminService";
import type { GarminManualInput } from "@/types";

export async function POST(request: Request) {
  const { user, unauthorized } = await requireUser();
  if (unauthorized) return unauthorized;

  try {
    const body = (await request.json()) as GarminManualInput;

    if (!body.date) {
      return NextResponse.json({ error: "date is required" }, { status: 400 });
    }

    const summary = await garminService.saveManualDailySummary(user!.id, {
      date: body.date,
      active_calories: Number(body.active_calories) || 0,
      resting_calories: Number(body.resting_calories) || 0,
      total_calories_burned: Number(body.total_calories_burned) || 0,
      steps: Number(body.steps) || 0,
    });

    return NextResponse.json({ summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save Garmin data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
