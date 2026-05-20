import Image from "next/image";
import type { Meal } from "@/types";
import { formatTime, confidenceColor, logMethodLabel } from "@/lib/utils";

interface MealHistoryListProps {
  meals: Meal[];
}

export function MealHistoryList({ meals }: MealHistoryListProps) {
  if (meals.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center">
        <p className="text-zinc-400">No meals logged today</p>
        <p className="mt-1 text-sm text-zinc-600">Photo or manual — log your first meal</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-zinc-300">Today&apos;s meals</h3>
      {meals.map((meal) => {
        const adjusted =
          meal.log_method === "photo_ai" &&
          meal.ai_estimated_calories != null &&
          meal.ai_estimated_calories !== meal.confirmed_calories;

        return (
          <article
            key={meal.id}
            className="flex gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3"
          >
            {meal.image_url ? (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={meal.image_url}
                  alt={meal.meal_name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xl">
                ✏️
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h4 className="truncate font-medium text-zinc-100">{meal.meal_name}</h4>
                <span className="shrink-0 text-sm font-semibold text-emerald-400">
                  {meal.confirmed_calories} cal
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                {formatTime(meal.created_at)} · {logMethodLabel(meal.log_method)} · P{" "}
                {Number(meal.protein_g).toFixed(0)}g · C {Number(meal.carbs_g).toFixed(0)}g · F{" "}
                {Number(meal.fat_g).toFixed(0)}g
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {meal.confidence && meal.log_method === "photo_ai" && (
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] capitalize ${confidenceColor(meal.confidence)}`}
                  >
                    {meal.confidence}
                  </span>
                )}
                {adjusted && (
                  <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400">
                    AI {meal.ai_estimated_calories} → {meal.confirmed_calories}
                  </span>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
