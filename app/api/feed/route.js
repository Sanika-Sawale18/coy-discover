import { NextResponse } from "next/server";
import { store } from "@/lib/db.mjs";
export const dynamic = "force-dynamic";

// GET /api/feed -> profiles the user has not swiped on yet
export async function GET() {
  return NextResponse.json({ profiles: store.getFeed() });
}
