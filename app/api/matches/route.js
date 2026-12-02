import { NextResponse } from "next/server";
import { store } from "@/lib/db.mjs";
export const dynamic = "force-dynamic";

// GET /api/matches -> mutual matches only
export async function GET() {
  return NextResponse.json({ matches: store.getMatches() });
}
