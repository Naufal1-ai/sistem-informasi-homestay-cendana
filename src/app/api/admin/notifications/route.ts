import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = await verifySessionToken(
      cookieStore.get(SESSION_COOKIE_NAME)?.value
    );
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const channel = sp.get("channel")?.trim() ?? "";
    const status = sp.get("status")?.trim() ?? "";

    const items = await prisma.notifikasi.findMany({
      where: {
        ...(channel && channel !== "ALL" ? { channel } : {}),
        ...(status && status !== "ALL" ? { statusKirim: status } : {}),
        ...(q
          ? {
              OR: [
                { penerima: { contains: q, mode: "insensitive" } },
                { jenis: { contains: q, mode: "insensitive" } },
                {
                  reservasi: {
                    kodePesanan: { contains: q, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        reservasi: {
          select: { kodePesanan: true },
        },
      },
      orderBy: { waktuKirim: "desc" },
      take: 100,
    });

    return NextResponse.json({
      items: items.map((n) => ({
        idNotifikasi: n.idNotifikasi,
        kodePesanan: n.reservasi?.kodePesanan ?? null,
        channel: n.channel,
        penerima: n.penerima,
        jenis: n.jenis,
        pesan: n.pesan,
        statusKirim: n.statusKirim,
        waktuKirim: n.waktuKirim.toISOString(),
      })),
    });
  } catch (error) {
    console.error("List notifications error:", error);
    return NextResponse.json(
      { error: "Gagal memuat log notifikasi" },
      { status: 500 }
    );
  }
}
