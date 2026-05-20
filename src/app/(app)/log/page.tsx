"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MealUploadCard } from "@/components/MealUploadCard";
import { MealEstimateEditor } from "@/components/MealEstimateEditor";
import type { MealEditSavePayload } from "@/components/MealEstimateEditor";
import { MealEstimateReview } from "@/components/MealEstimateReview";
import { ManualMealForm, type ManualMealValues } from "@/components/ManualMealForm";
import { LogModeSwitcher, type LogMode } from "@/components/LogModeSwitcher";
import { createClient } from "@/lib/supabase/client";
import { AI_DISCLAIMER, sumMacrosFromItems } from "@/lib/utils";
import type { MealAnalysis } from "@/types";

type PhotoStep = "upload" | "review" | "edit";

export default function LogMealPage() {
  const router = useRouter();
  const [logMode, setLogMode] = useState<LogMode>("photo");
  const [photoStep, setPhotoStep] = useState<PhotoStep>("upload");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [estimate, setEstimate] = useState<MealAnalysis | null>(null);
  const [aiEstimatedCalories, setAiEstimatedCalories] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveMeal(body: Record<string, unknown>) {
    const res = await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      throw new Error(payload.error ?? "Failed to save");
    }
  }

  async function handleImageReady(file: File) {
    setError(null);
    setAnalyzing(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${user.id}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("meal-images")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) throw new Error(uploadError.message);

      const {
        data: { publicUrl },
      } = supabase.storage.from("meal-images").getPublicUrl(path);

      setImageUrl(publicUrl);

      const res = await fetch("/api/analyze-meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: publicUrl }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error ?? "Analysis failed");
      }

      const analysis = (await res.json()) as MealAnalysis;
      setEstimate(analysis);
      setAiEstimatedCalories(Math.round(analysis.total_calories));
      setPhotoStep("review");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleLooksRight() {
    if (!estimate) return;
    setSaving(true);
    setError(null);
    const totals = sumMacrosFromItems(estimate.items);
    try {
      await saveMeal({
        image_url: imageUrl,
        meal_name: estimate.meal_name,
        log_method: "photo_ai",
        ai_estimated_calories: aiEstimatedCalories,
        confirmed_calories: Math.round(estimate.total_calories),
        protein_g: totals.protein_g,
        carbs_g: totals.carbs_g,
        fat_g: totals.fat_g,
        confidence: estimate.confidence,
        notes: estimate.notes,
        items: estimate.items,
      });
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSave(payload: MealEditSavePayload) {
    setSaving(true);
    setError(null);
    try {
      await saveMeal({
        image_url: imageUrl,
        meal_name: payload.meal_name,
        log_method: "photo_ai",
        ai_estimated_calories: payload.ai_estimated_calories,
        confirmed_calories: Math.round(payload.confirmed_calories),
        protein_g: payload.protein_g,
        carbs_g: payload.carbs_g,
        fat_g: payload.fat_g,
        confidence: payload.confidence,
        notes: payload.notes,
        items: payload.items,
      });
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleManualSubmit(values: ManualMealValues) {
    setSaving(true);
    setError(null);
    try {
      await saveMeal({
        meal_name: values.meal_name,
        log_method: "manual",
        ai_estimated_calories: null,
        confirmed_calories: values.confirmed_calories,
        protein_g: values.protein_g,
        carbs_g: values.carbs_g,
        fat_g: values.fat_g,
        notes: values.notes || undefined,
        items: [
          {
            name: values.meal_name,
            estimated_serving: "1 serving",
            calories: values.confirmed_calories,
            protein_g: values.protein_g,
            carbs_g: values.carbs_g,
            fat_g: values.fat_g,
          },
        ],
      });
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function resetPhotoFlow() {
    setPhotoStep("upload");
    setEstimate(null);
    setImageUrl(null);
    setAiEstimatedCalories(0);
    setError(null);
  }

  function switchLogMode(mode: LogMode) {
    setLogMode(mode);
    resetPhotoFlow();
    setError(null);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Log meal</h1>
        <p className="text-sm text-zinc-500">
          Fast estimates · manual confirmation · low-friction logging
        </p>
      </div>

      <LogModeSwitcher mode={logMode} onChange={switchLogMode} />

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      {logMode === "photo" && (
        <>
          {photoStep === "upload" && (
            <MealUploadCard onImageReady={handleImageReady} isLoading={analyzing} />
          )}
          {photoStep === "review" && estimate && (
            <MealEstimateReview
              estimate={estimate}
              onLooksRight={handleLooksRight}
              onEditEstimate={() => setPhotoStep("edit")}
              isSaving={saving}
            />
          )}
          {photoStep === "edit" && estimate && (
            <MealEstimateEditor
              estimate={estimate}
              aiEstimatedCalories={aiEstimatedCalories}
              onSave={handleEditSave}
              onCancel={() => setPhotoStep("review")}
              isSaving={saving}
            />
          )}
          <p className="text-center text-xs text-zinc-600">{AI_DISCLAIMER}</p>
        </>
      )}

      {logMode === "manual" && (
        <ManualMealForm onSubmit={handleManualSubmit} isSaving={saving} />
      )}
    </div>
  );
}
