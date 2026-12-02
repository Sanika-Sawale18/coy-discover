import { NextResponse } from "next/server";
import { store } from "@/lib/db.mjs";
export const dynamic = "force-dynamic";

// POST /api/reset -> demo helper, clears swipes and matches
export async function POST() {
  store.reset();
  return NextResponse.json({ ok: true });
}
