export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  const missing: string[] = [];
  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!anonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  const invalidUrl =
    !!url &&
    (!url.startsWith("https://") ||
      !url.includes(".supabase.co") ||
      url.includes("supabase.com/dashboard"));

  return { url, anonKey, missing, invalidUrl, ok: missing.length === 0 && !invalidUrl };
}

export function supabaseConfigErrorMessage(): string | null {
  const { missing, invalidUrl } = getSupabaseConfig();
  if (missing.length > 0) {
    return `Missing in .env.local: ${missing.join(", ")}. Restart npm run dev after saving.`;
  }
  if (invalidUrl) {
    return "NEXT_PUBLIC_SUPABASE_URL must be your project API URL (https://xxxx.supabase.co), not the Supabase dashboard link.";
  }
  return null;
}
