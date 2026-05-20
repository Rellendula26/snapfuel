"use client";

import { useState } from "react";

export interface ManualMealValues {
  meal_name: string;
  confirmed_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  notes: string;
}

interface ManualMealFormProps {
  onSubmit: (values: ManualMealValues) => Promise<void>;
  isSaving?: boolean;
}

export function ManualMealForm({ onSubmit, isSaving }: ManualMealFormProps) {
  const [mealName, setMealName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [notes, setNotes] = useState("");

  const inputClass =
    "mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-emerald-500";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      meal_name: mealName.trim(),
      confirmed_calories: parseInt(calories, 10) || 0,
      protein_g: parseFloat(protein) || 0,
      carbs_g: parseFloat(carbs) || 0,
      fat_g: parseFloat(fat) || 0,
      notes: notes.trim(),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4"
    >
      <div>
        <h2 className="text-lg font-semibold text-zinc-100">Manual entry</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Enter calories and macros you already know — no photo needed.
        </p>
      </div>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Meal name
        </span>
        <input
          value={mealName}
          onChange={(e) => setMealName(e.target.value)}
          className={inputClass}
          placeholder="Greek yogurt bowl"
          required
        />
      </label>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Calories
        </span>
        <input
          type="number"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          className={inputClass}
          placeholder="450"
          required
          min={0}
        />
      </label>

      <div className="grid grid-cols-3 gap-3">
        <label className="block">
          <span className="text-xs font-medium uppercase text-zinc-500">Protein (g)</span>
          <input
            type="number"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            className={inputClass}
            placeholder="30"
            min={0}
            step="0.1"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase text-zinc-500">Carbs (g)</span>
          <input
            type="number"
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            className={inputClass}
            placeholder="40"
            min={0}
            step="0.1"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase text-zinc-500">Fat (g)</span>
          <input
            type="number"
            value={fat}
            onChange={(e) => setFat(e.target.value)}
            className={inputClass}
            placeholder="12"
            min={0}
            step="0.1"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Notes (optional)
        </span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className={inputClass}
          placeholder="Post-workout meal"
        />
      </label>

      <button
        type="submit"
        disabled={isSaving || !mealName.trim()}
        className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
      >
        {isSaving ? "Saving…" : "Save meal"}
      </button>
    </form>
  );
}
