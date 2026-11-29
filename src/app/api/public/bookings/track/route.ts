import { NextRequest, NextResponse } from "next/server";
import { trackBookingByCodeAndWa } from "@/services/booking";

export async function GET(req: NextRequest) {
  try {
    const kode = req.nextUrl.searchParams.get("kode")?.trim() ?? "";
    const wa = req.nextUrl.searchParams.get("wa")?.trim() ?? "";

    if (!kode || !wa) {
      return NextResponse.json(
        { error: "Kode pesanan dan nomor WhatsApp wajib diisi" },
        { status: 400 }
      );
    }

    const booking = await trackBookingByCodeAndWa(kode, wa);
    if (!booking) {
      return NextResponse.json(
        {
          error:
            "Reservasi tidak ditemukan atau nomor WhatsApp tidak sesuai",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Track booking error:", error);
    return NextResponse.json(
      { error: "Gagal melacak reservasi" },
      { status: 500 }
    );
  }
}
