import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PaymentActionError, verifyDpPayment } from "@/services/payment";

const verifySchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  catatanAdmin: z.string().trim().optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idPembayaran = Number(id);
    if (!Number.isInteger(idPembayaran) || idPembayaran <= 0) {
      return NextResponse.json(
        { error: "ID pembayaran tidak valid" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter verifikasi tidak valid" },
        { status: 400 }
      );
    }

    const result = await verifyDpPayment({
      idPembayaran,
      action: parsed.data.action,
      catatanAdmin: parsed.data.catatanAdmin,
    });

    return NextResponse.json({
      message:
        parsed.data.action === "APPROVE"
          ? "Pembayaran DP dikonfirmasi. Reservasi aktif."
          : "Bukti pembayaran DP ditolak.",
      ...result,
    });
  } catch (error) {
    if (error instanceof PaymentActionError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Verify DP error:", error);
    return NextResponse.json(
      { error: "Gagal memverifikasi pembayaran DP" },
      { status: 500 }
    );
  }
}
