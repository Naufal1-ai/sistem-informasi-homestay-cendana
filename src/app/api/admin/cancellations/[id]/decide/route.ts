import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { CancellationError, decideCancellation } from "@/services/cancellation";

const decideSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  catatanAdmin: z.string().trim().optional(),
  statusRefund: z
    .enum(["SUDAH_DIKEMBALIKAN", "MENUNGGU_REFUND", "TIDAK_PERLU_REFUND"])
    .optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const session = await verifySessionToken(
      cookieStore.get(SESSION_COOKIE_NAME)?.value
    );
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const idPembatalan = Number(id);
    if (!Number.isInteger(idPembatalan) || idPembatalan <= 0) {
      return NextResponse.json(
        { error: "ID pembatalan tidak valid" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = decideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter keputusan tidak valid" },
        { status: 400 }
      );
    }

    const result = await decideCancellation({
      idPembatalan,
      idAdmin: session.idAdmin,
      action: parsed.data.action,
      catatanAdmin: parsed.data.catatanAdmin,
      statusRefund: parsed.data.statusRefund,
    });

    return NextResponse.json({
      message:
        parsed.data.action === "APPROVE"
          ? "Pembatalan disetujui. Jadwal kamar dilepas kembali."
          : "Pengajuan pembatalan ditolak.",
      ...result,
    });
  } catch (error) {
    if (error instanceof CancellationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Decide cancellation error:", error);
    return NextResponse.json(
      { error: "Gagal memproses keputusan pembatalan" },
      { status: 500 }
    );
  }
}
