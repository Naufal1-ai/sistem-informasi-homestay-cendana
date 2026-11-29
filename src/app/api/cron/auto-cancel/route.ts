import { NextRequest, NextResponse } from "next/server";
import { cancelExpiredBookings } from "@/services/cron";

function isAuthorizedCron(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = req.headers.get("authorization");
  const customHeader = req.headers.get("x-cron-secret");
  return authHeader === `Bearer ${secret}` || customHeader === secret;
}

async function handleCron(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await cancelExpiredBookings();
    return NextResponse.json({
      message: `Proses auto-cancel selesai. ${result.cancelledCount} reservasi dibatalkan.`,
      ...result,
    });
  } catch (error) {
    console.error("Cron auto-cancel error:", error);
    return NextResponse.json(
      { error: "Gagal menjalankan proses auto-cancel" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}

export async function GET(req: NextRequest) {
  return handleCron(req);
}
