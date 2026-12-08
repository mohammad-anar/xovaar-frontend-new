import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const pixelId =
    process.env.META_PIXEL_ID?.trim() ||
    process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ||
    "";

  return NextResponse.json(
    { pixelId },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
