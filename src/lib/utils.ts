import type { LogMethod } from "@/types";

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function confidenceColor(confidence: string): string {
  switch (confidence) {
    case "high":
      return "text-emerald-400 bg-emerald-400/10 border-emerald-400/30";
    case "medium":
      return "text-amber-400 bg-amber-400/10 border-amber-400/30";
    default:
      return "text-orange-400 bg-orange-400/10 border-orange-400/30";
  }
}

export function logMethodLabel(method: LogMethod): string {
  return method === "photo_ai" ? "Photo AI" : "Manual";
}

export function sumMacrosFromItems(
  items: { calories: number; protein_g: number; carbs_g: number; fat_g: number }[]
) {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein_g: acc.protein_g + (Number(item.protein_g) || 0),
      carbs_g: acc.carbs_g + (Number(item.carbs_g) || 0),
      fat_g: acc.fat_g + (Number(item.fat_g) || 0),
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
  );
}

export const AI_DISCLAIMER =
  "AI estimates are approximate. Confirm portions for better accuracy.";
