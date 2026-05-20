"use client";

import type { MealAnalysis } from "@/types";
import { AI_DISCLAIMER, confidenceColor, sumMacrosFromItems } from "@/lib/utils";

interface MealEstimateReviewProps {
  estimate: MealAnalysis;
  onLooksRight: () => void;
  onEditEstimate: () => void;
  isSaving?: boolean;
}

export function MealEstimateReview({
  estimate,
  onLooksRight,
  onEditEstimate,
  isSaving,
}: MealEstimateReviewProps) {
  const totals = sumMacrosFromItems(estimate.items);

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">AI estimate</h2>
          <p className="mt-1 text-xs text-zinc-500">{AI_DISCLAIMER}</p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${confidenceColor(estimate.confidence)}`}
        >
          {estimate.confidence} confidence
        </span>
      </div>

      <div className="rounded-xl bg-zinc-950/60 p-4">
        <p className="text-lg font-semibold text-zinc-100">{estimate.meal_name}</p>
        <p className="mt-2 text-3xl font-bold text-emerald-400">
          {Math.round(estimate.total_calories)}{" "}
          <span className="text-base font-medium text-zinc-500">kcal estimated</span>
        </p>
        <p className="mt-2 text-sm text-zinc-400">
          P {totals.protein_g.toFixed(0)}g · C {totals.carbs_g.toFixed(0)}g · F{" "}
          {totals.fat_g.toFixed(0)}g
        </p>
      </div>

      <ul className="space-y-2">
        {estimate.items.map((item, i) => (
          <li
            key={i}
            className="flex justify-between gap-2 rounded-lg border border-zinc-800/80 px-3 py-2 text-sm"
          >
            <span className="text-zinc-300">
              {item.name}
              <span className="block text-xs text-zinc-500">{item.estimated_serving}</span>
            </span>
            <span className="shrink-0 font-medium text-zinc-200">{item.calories} cal</span>
          </li>
        ))}
      </ul>

      {estimate.notes && (
        <p className="text-xs italic text-zinc-500">{estimate.notes}</p>
      )}

      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={onEditEstimate}
          disabled={isSaving}
          className="rounded-xl border border-zinc-600 py-3 text-sm font-medium text-zinc-200"
        >
          Edit estimate
        </button>
        <button
          type="button"
          onClick={onLooksRight}
          disabled={isSaving}
          className="rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
        >
          {isSaving ? "Saving…" : "Looks right"}
        </button>
      </div>
    </div>
  );
}
