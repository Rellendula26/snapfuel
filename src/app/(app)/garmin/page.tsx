"use client";

import { GarminManualSyncForm } from "@/components/GarminManualSyncForm";
import { todayDateString } from "@/lib/utils";

export default function GarminPage() {
  async function handleSubmit(data: {
    date: string;
    active_calories: number;
    resting_calories: number;
    total_calories_burned: number;
    steps: number;
  }) {
    const res = await fetch("/api/garmin/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? "Failed to save");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Garmin</h1>
        <p className="text-sm text-zinc-500">
          Manual entry for MVP — real Connect API integration coming soon.
        </p>
      </div>

      <GarminManualSyncForm onSubmit={handleSubmit} initialDate={todayDateString()} />

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-sm text-zinc-500">
        <p className="font-medium text-zinc-400">Where to find these numbers</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>Open Garmin Connect → Health Stats → Calories</li>
          <li>Copy active, resting, and total for the day</li>
          <li>Steps are on your daily summary screen</li>
        </ul>
      </div>
    </div>
  );
}
