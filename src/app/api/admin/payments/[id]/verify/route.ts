import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PaymentActionError, verifyDpPayment } from "@/services/payment";
import { triggerAsyncNotification } from "@/services/whatsapp";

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

    void prisma.pembayaran
      .findUnique({
        where: { idPembayaran },
        include: { reservasi: { include: { tamu: true, kamar: true } } },
      })
      .then((pay) => {
        if (pay) {
          const isApprove = parsed.data.action === "APPROVE";
          triggerAsyncNotification({
            idReservasi: pay.idReservasi,
            penerima: pay.reservasi.tamu.noWhatsapp,
            jenis: isApprove ? "DP_APPROVED_GUEST" : "DP_REJECTED_GUEST",
            pesan: isApprove
              ? `Pembayaran DP untuk ${pay.reservasi.kodePesanan} (${pay.reservasi.kamar.namaKamar}) telah DIKONFIRMASI. Sisa tagihan Rp ${Number(pay.reservasi.sisaTagihan).toLocaleString("id-ID")} dibayar saat check-in.`
              : `Bukti pembayaran DP ${pay.reservasi.kodePesanan} DITOLAK (${parsed.data.catatanAdmin}). Silakan unggah ulang bukti transfer yang valid.`,
          });
        }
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
