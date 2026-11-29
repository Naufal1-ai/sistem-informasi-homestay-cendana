import { NextResponse } from "next/server";
import { listAdminCancellations } from "@/services/cancellation";

export async function GET() {
  try {
    const items = await listAdminCancellations();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("List cancellations error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pengajuan pembatalan" },
      { status: 500 }
    );
  }
}
