import { NextResponse } from "next/server";
import { store } from "@/lib/db.mjs";
export const dynamic = "force-dynamic";

// POST /api/swipe { profileId, direction: "like" | "pass" } -> { matched, profile }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const result = store.swipe(body?.profileId, body?.direction);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ matched: result.matched, profile: result.profile });
}
