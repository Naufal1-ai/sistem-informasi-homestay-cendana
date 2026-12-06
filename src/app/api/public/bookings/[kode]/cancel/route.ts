import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  CancellationError,
  requestGuestCancellation,
} from "@/services/cancellation";

const cancelSchema = z.object({
  noWhatsapp: z.string().trim().min(8),
  alasan: z.string().trim().min(5, "Alasan pembatalan minimal 5 karakter"),
  rekeningRefund: z.string().trim().max(255).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ kode: string }> }
) {
  try {
    const { kode } = await context.params;
    const body = await req.json();
    const parsed = cancelSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pembatalan tidak valid" },
        { status: 400 }
      );
    }

    await requestGuestCancellation({
      kodePesanan: kode,
      noWhatsapp: parsed.data.noWhatsapp,
      alasan: parsed.data.alasan,
      rekeningRefund: parsed.data.rekeningRefund,
    });

    return NextResponse.json({
      message:
        "Pengajuan pembatalan berhasil dikirim dan menunggu persetujuan Admin.",
      statusReservasi: "DIAJUKAN_BATAL",
    });
  } catch (error) {
    if (error instanceof CancellationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Guest cancel error:", error);
    return NextResponse.json(
      { error: "Gagal mengajukan pembatalan" },
      { status: 500 }
    );
  }
}
