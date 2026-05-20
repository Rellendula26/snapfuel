"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardCaloriesCard } from "@/components/DashboardCaloriesCard";
import { MacroSummary } from "@/components/MacroSummary";
import { MealHistoryList } from "@/components/MealHistoryList";
import type { DashboardToday } from "@/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardToday | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/today")
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "Failed to load dashboard");
        }
        return res.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-400">{error}</p>;
  }

  const burned = data?.burned?.total_calories_burned ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Today</h1>
          <p className="text-sm text-zinc-500">{data?.date}</p>
        </div>
        <Link
          href="/log"
          className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          + Log meal
        </Link>
      </div>

      {!data?.burned && (
        <Link
          href="/garmin"
          className="block rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-300"
        >
          Add Garmin burn data for today →
        </Link>
      )}

      <DashboardCaloriesCard
        consumed={data?.consumed.calories ?? 0}
        burned={burned}
        net={data?.net_calories ?? 0}
      />

      <MacroSummary
        protein_g={data?.consumed.protein_g ?? 0}
        carbs_g={data?.consumed.carbs_g ?? 0}
        fat_g={data?.consumed.fat_g ?? 0}
      />

      {data?.burned && (
        <div className="grid grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
            <p className="text-lg font-bold text-sky-400">{data.burned.steps.toLocaleString()}</p>
            <p className="text-xs text-zinc-500">Steps</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
            <p className="text-lg font-bold text-sky-400">{data.burned.active_calories}</p>
            <p className="text-xs text-zinc-500">Active cal</p>
          </div>
        </div>
      )}

      <MealHistoryList meals={data?.meals ?? []} />
    </div>
  );
}
