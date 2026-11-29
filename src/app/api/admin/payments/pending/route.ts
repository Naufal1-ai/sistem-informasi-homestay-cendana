import { NextResponse } from "next/server";
import { getPendingDpVerifications } from "@/services/payment";

export async function GET() {
  try {
    const items = await getPendingDpVerifications();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("Pending DP error:", error);
    return NextResponse.json(
      { error: "Gagal memuat antrean verifikasi DP" },
      { status: 500 }
    );
  }
}
