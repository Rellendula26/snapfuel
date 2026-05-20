"use client";

import { useMemo, useState } from "react";
import type { MealAnalysis, MealItemInput, Confidence } from "@/types";
import { AI_DISCLAIMER, confidenceColor, sumMacrosFromItems } from "@/lib/utils";

export interface MealEditSavePayload {
  meal_name: string;
  ai_estimated_calories: number;
  confirmed_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: Confidence;
  notes: string;
  items: MealItemInput[];
}

interface MealEstimateEditorProps {
  estimate: MealAnalysis;
  aiEstimatedCalories: number;
  onSave: (payload: MealEditSavePayload) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

export function MealEstimateEditor({
  estimate,
  aiEstimatedCalories,
  onSave,
  onCancel,
  isSaving,
}: MealEstimateEditorProps) {
  const [mealName, setMealName] = useState(estimate.meal_name);
  const [items, setItems] = useState<MealItemInput[]>(estimate.items);
  const [notes, setNotes] = useState(estimate.notes);
  const confidence = estimate.confidence;

  const totals = useMemo(() => sumMacrosFromItems(items), [items]);

  function updateItem(index: number, field: keyof MealItemInput, value: string) {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const numericFields = ["calories", "protein_g", "carbs_g", "fat_g"];
        if (numericFields.includes(field)) {
          return { ...item, [field]: parseFloat(value) || 0 };
        }
        return { ...item, [field]: value };
      })
    );
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Edit estimate</h2>
          <p className="mt-1 text-xs text-zinc-500">{AI_DISCLAIMER}</p>
          <p className="mt-2 text-xs text-zinc-600">
            AI estimated {aiEstimatedCalories} kcal — adjust servings and macros below.
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${confidenceColor(confidence)}`}
        >
          {confidence} confidence
        </span>
      </div>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Meal name
        </span>
        <input
          value={mealName}
          onChange={(e) => setMealName(e.target.value)}
          className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 outline-none focus:border-emerald-500"
        />
      </label>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                value={item.name}
                onChange={(e) => updateItem(index, "name", e.target.value)}
                className="flex-1 rounded-lg border border-zinc-700 bg-transparent px-2 py-1 text-sm font-medium text-zinc-100"
                placeholder="Item name"
              />
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="text-xs text-zinc-500 hover:text-red-400"
                >
                  Remove
                </button>
              )}
            </div>
            <label className="block">
              <span className="text-[10px] uppercase text-zinc-600">Serving</span>
              <input
                value={item.estimated_serving}
                onChange={(e) =>
                  updateItem(index, "estimated_serving", e.target.value)
                }
                className="w-full rounded-lg border border-zinc-700 bg-transparent px-2 py-1 text-xs text-zinc-400"
                placeholder="Serving size"
              />
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ["calories", "Cal"],
                  ["protein_g", "P"],
                  ["carbs_g", "C"],
                  ["fat_g", "F"],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="text-center">
                  <span className="text-[10px] uppercase text-zinc-600">{label}</span>
                  <input
                    type="number"
                    value={item[field]}
                    onChange={(e) => updateItem(index, field, e.target.value)}
                    className="mt-0.5 w-full rounded-lg border border-zinc-700 bg-transparent px-1 py-1 text-center text-sm text-zinc-200"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-xl bg-emerald-500/10 p-3 text-center text-sm">
        <div>
          <p className="text-xs text-zinc-500">Confirmed cal</p>
          <p className="font-bold text-emerald-300">{Math.round(totals.calories)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Protein</p>
          <p className="font-semibold text-zinc-200">{totals.protein_g.toFixed(0)}g</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Carbs</p>
          <p className="font-semibold text-zinc-200">{totals.carbs_g.toFixed(0)}g</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Fat</p>
          <p className="font-semibold text-zinc-200">{totals.fat_g.toFixed(0)}g</p>
        </div>
      </div>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Notes
        </span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 outline-none focus:border-emerald-500"
        />
      </label>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="flex-1 rounded-xl border border-zinc-700 py-3 text-sm font-medium text-zinc-300"
        >
          Back
        </button>
        <button
          type="button"
          disabled={isSaving || !mealName.trim() || items.length === 0}
          onClick={() =>
            onSave({
              meal_name: mealName,
              ai_estimated_calories: aiEstimatedCalories,
              confirmed_calories: totals.calories,
              protein_g: totals.protein_g,
              carbs_g: totals.carbs_g,
              fat_g: totals.fat_g,
              confidence,
              notes,
              items,
            })
          }
          className="flex-1 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
        >
          {isSaving ? "Saving…" : "Save confirmed"}
        </button>
      </div>
    </div>
  );
}
