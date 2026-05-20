export type Confidence = "low" | "medium" | "high";
export type LogMethod = "photo_ai" | "manual";

export interface MealItemInput {
  name: string;
  estimated_serving: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface MealAnalysis {
  meal_name: string;
  items: MealItemInput[];
  total_calories: number;
  confidence: Confidence;
  notes: string;
}

export interface Meal {
  id: string;
  user_id: string;
  image_url: string | null;
  meal_name: string;
  log_method: LogMethod;
  ai_estimated_calories: number | null;
  confirmed_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: Confidence | null;
  notes: string | null;
  created_at: string;
  meal_items?: MealItemRow[];
}

export interface MealItemRow {
  id: string;
  meal_id: string;
  name: string;
  estimated_serving: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface GarminDailySummary {
  id: string;
  user_id: string;
  date: string;
  active_calories: number;
  resting_calories: number;
  total_calories_burned: number;
  steps: number;
  created_at: string;
}

export interface GarminManualInput {
  date: string;
  active_calories: number;
  resting_calories: number;
  total_calories_burned: number;
  steps: number;
}

export interface DashboardToday {
  date: string;
  meals: Meal[];
  consumed: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
  burned: GarminDailySummary | null;
  net_calories: number;
}

export interface SaveMealPayload {
  image_url?: string | null;
  meal_name: string;
  log_method: LogMethod;
  ai_estimated_calories?: number | null;
  confirmed_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence?: Confidence | null;
  notes?: string;
  items?: MealItemInput[];
}
