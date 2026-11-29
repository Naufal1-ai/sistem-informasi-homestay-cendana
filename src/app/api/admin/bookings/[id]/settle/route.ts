import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PaymentActionError, settleBookingPayment } from "@/services/payment";

const settleSchema = z.object({
  metode: z.string().trim().min(2).default("Tunai"),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idReservasi = Number(id);
    if (!Number.isInteger(idReservasi) || idReservasi <= 0) {
      return NextResponse.json(
        { error: "ID reservasi tidak valid" },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = settleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Metode pelunasan tidak valid" },
        { status: 400 }
      );
    }

    const result = await settleBookingPayment({
      idReservasi,
      metode: parsed.data.metode,
    });

    return NextResponse.json({
      message: "Pelunasan berhasil dicatat. Sisa tagihan Rp 0.",
      ...result,
    });
  } catch (error) {
    if (error instanceof PaymentActionError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Settle payment error:", error);
    return NextResponse.json(
      { error: "Gagal mencatat pelunasan" },
      { status: 500 }
    );
  }
}
