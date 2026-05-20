import OpenAI from "openai";
import { z } from "zod";
import type { MealAnalysis } from "@/types";

const mealItemSchema = z.object({
  name: z.string(),
  estimated_serving: z.string(),
  calories: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
});

const mealAnalysisSchema = z.object({
  meal_name: z.string(),
  items: z.array(mealItemSchema).min(1),
  total_calories: z.number(),
  confidence: z.enum(["low", "medium", "high"]),
  notes: z.string(),
});

const SYSTEM_PROMPT = `You are a nutrition expert analyzing food photos for a calorie tracking app.
Estimate calories and macros (protein, carbs, fat in grams) for visible food items.
Return ONLY valid JSON matching this schema:
{
  "meal_name": string,
  "items": [{"name": string, "estimated_serving": string, "calories": number, "protein_g": number, "carbs_g": number, "fat_g": number}],
  "total_calories": number,
  "confidence": "low" | "medium" | "high",
  "notes": string
}
Rules:
- total_calories should equal the sum of item calories (within ~10%).
- Be conservative with portions when uncertain; set confidence to "low".
- notes: brief caveat about estimation uncertainty.`;

export async function analyzeMealImage(
  imageInput: { imageUrl?: string; base64?: string; mimeType?: string }
): Promise<MealAnalysis> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const openai = new OpenAI({ apiKey });

  let imageContent: OpenAI.Chat.Completions.ChatCompletionContentPart;
  if (imageInput.base64) {
    const mime = imageInput.mimeType ?? "image/jpeg";
    imageContent = {
      type: "image_url",
      image_url: {
        url: `data:${mime};base64,${imageInput.base64}`,
      },
    };
  } else if (imageInput.imageUrl) {
    imageContent = {
      type: "image_url",
      image_url: { url: imageInput.imageUrl },
    };
  } else {
    throw new Error("Either imageUrl or base64 is required");
  }

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_VISION_MODEL ?? "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze this meal photo and return the JSON estimate.",
          },
          imageContent,
        ],
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 1500,
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("Empty response from OpenAI");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON from OpenAI");
  }

  const result = mealAnalysisSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`Invalid meal analysis shape: ${result.error.message}`);
  }

  return result.data;
}
