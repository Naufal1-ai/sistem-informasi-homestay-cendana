import fs from "fs/promises";
import path from "path";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { getUploadsDir } from "@/lib/upload";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".pdf": "application/pdf",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    if (safeName !== filename) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = CONTENT_TYPES[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Unsupported type" }, { status: 400 });
    }

    const relativeUrl = `/api/uploads/${safeName}`;

    // Check if file is a private payment or refund proof
    const [privatePayment, privateRefund] = await Promise.all([
      prisma.pembayaran.findFirst({
        where: { buktiBayar: relativeUrl },
        select: { reservasi: { select: { kodePesanan: true } } },
      }),
      prisma.pembatalan.findFirst({
        where: { buktiRefund: relativeUrl },
        select: { reservasi: { select: { kodePesanan: true } } },
      }),
    ]);

    const expectedKode =
      privatePayment?.reservasi.kodePesanan ??
      privateRefund?.reservasi.kodePesanan ??
      null;

    if (expectedKode) {
      const cookieStore = await cookies();
      const session = await verifySessionToken(
        cookieStore.get(SESSION_COOKIE_NAME)?.value
      );
      const guestKode =
        req.nextUrl.searchParams.get("kode")?.trim().toUpperCase() ?? "";

      if (!session && guestKode !== expectedKode) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const filePath = path.join(getUploadsDir(), safeName);
    const data = await fs.readFile(filePath);

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
