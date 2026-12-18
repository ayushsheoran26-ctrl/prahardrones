import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAdminStats } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const stats = getAdminStats();
    return NextResponse.json({ stats });
  } catch {
    return NextResponse.json(
      { error: "Failed to load marketplace metrics" },
      { status: 500 }
    );
  }
}
