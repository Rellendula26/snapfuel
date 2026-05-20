import { NextResponse } from "next/server";
import { analyzeMealImage } from "@/lib/ai/analyzeMealImage";
import { requireUser } from "@/lib/auth";

export async function POST(request: Request) {
  const { unauthorized } = await requireUser();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const { imageUrl, base64, mimeType } = body as {
      imageUrl?: string;
      base64?: string;
      mimeType?: string;
    };

    if (!imageUrl && !base64) {
      return NextResponse.json(
        { error: "imageUrl or base64 is required" },
        { status: 400 }
      );
    }

    const analysis = await analyzeMealImage({ imageUrl, base64, mimeType });
    return NextResponse.json(analysis);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
