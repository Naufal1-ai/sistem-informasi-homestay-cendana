import { NextRequest, NextResponse } from "next/server";
import { getBookingDetailByCode } from "@/services/booking";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ kode: string }> }
) {
  try {
    const { kode } = await context.params;
    const booking = await getBookingDetailByCode(kode);
    if (!booking) {
      return NextResponse.json(
        { error: "Reservasi tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Get booking error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail reservasi" },
      { status: 500 }
    );
  }
}
