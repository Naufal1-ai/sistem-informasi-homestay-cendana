import { NextRequest, NextResponse } from "next/server";
import { getReservationReport } from "@/services/report";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: NextRequest) {
  try {
    const now = new Date();
    const defaultStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const defaultEnd = now.toISOString().slice(0, 10);

    const startDate = req.nextUrl.searchParams.get("start") ?? defaultStart;
    const endDate = req.nextUrl.searchParams.get("end") ?? defaultEnd;

    if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
      return NextResponse.json(
        { error: "Format tanggal laporan tidak valid (YYYY-MM-DD)" },
        { status: 400 }
      );
    }

    const report = await getReservationReport({ startDate, endDate });
    return NextResponse.json(report);
  } catch (error) {
    console.error("Report error:", error);
    return NextResponse.json(
      { error: "Gagal memuat laporan" },
      { status: 500 }
    );
  }
}
