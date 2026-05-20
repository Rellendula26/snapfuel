import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import type { SaveMealPayload } from "@/types";

export async function POST(request: Request) {
  const { user, supabase, unauthorized } = await requireUser();
  if (unauthorized) return unauthorized;

  try {
    const body = (await request.json()) as SaveMealPayload;

    if (!body.meal_name?.trim()) {
      return NextResponse.json({ error: "meal_name is required" }, { status: 400 });
    }

    if (!body.log_method || !["photo_ai", "manual"].includes(body.log_method)) {
      return NextResponse.json({ error: "log_method must be photo_ai or manual" }, { status: 400 });
    }

    if (body.confirmed_calories == null || body.confirmed_calories < 0) {
      return NextResponse.json({ error: "confirmed_calories is required" }, { status: 400 });
    }

    const { data: meal, error: mealError } = await supabase
      .from("meals")
      .insert({
        user_id: user!.id,
        image_url: body.image_url ?? null,
        meal_name: body.meal_name,
        log_method: body.log_method,
        ai_estimated_calories:
          body.log_method === "photo_ai"
            ? body.ai_estimated_calories != null
              ? Math.round(body.ai_estimated_calories)
              : null
            : null,
        confirmed_calories: Math.round(body.confirmed_calories),
        protein_g: body.protein_g,
        carbs_g: body.carbs_g,
        fat_g: body.fat_g,
        confidence: body.log_method === "photo_ai" ? body.confidence ?? null : null,
        notes: body.notes ?? null,
      })
      .select()
      .single();

    if (mealError) {
      return NextResponse.json({ error: mealError.message }, { status: 500 });
    }

    if (body.items?.length) {
      const items = body.items.map((item) => ({
        meal_id: meal.id,
        name: item.name,
        estimated_serving: item.estimated_serving,
        calories: Math.round(item.calories),
        protein_g: item.protein_g,
        carbs_g: item.carbs_g,
        fat_g: item.fat_g,
      }));

      const { error: itemsError } = await supabase.from("meal_items").insert(items);
      if (itemsError) {
        return NextResponse.json({ error: itemsError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ meal });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save meal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
