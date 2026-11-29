import { NextRequest, NextResponse } from "next/server";
import { getAdminDashboardData } from "@/services/dashboard";

export async function GET(req: NextRequest) {
  try {
    const yearParam = req.nextUrl.searchParams.get("year");
    const monthParam = req.nextUrl.searchParams.get("month");
    const year = yearParam ? Number(yearParam) : undefined;
    const month = monthParam ? Number(monthParam) : undefined;

    const data = await getAdminDashboardData(
      year && Number.isInteger(year) ? year : undefined,
      month && Number.isInteger(month) && month >= 1 && month <= 12
        ? month
        : undefined
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error("Dashboard data error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data dasbor" },
      { status: 500 }
    );
  }
}
