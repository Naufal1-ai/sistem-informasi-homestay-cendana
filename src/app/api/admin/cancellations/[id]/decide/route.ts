import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { CancellationError, decideCancellation } from "@/services/cancellation";
import {
  formatWhatsAppMessage,
  triggerAsyncNotification,
} from "@/services/whatsapp";
import { triggerAsyncEmailNotification } from "@/services/email";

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

    // Non-blocking dual WhatsApp + Email notification to Guest (FR-25, NFR-18)
    void prisma.pembatalan
      .findUnique({
        where: { idPembatalan },
        include: { reservasi: { include: { tamu: true, kamar: true } } },
      })
      .then((item) => {
        if (!item) return;
        const isApprove = parsed.data.action === "APPROVE";
        const jenis = isApprove
          ? "CANCELLATION_APPROVED_GUEST"
          : "CANCELLATION_REJECTED_GUEST";
        const nominalStr = `Rp ${Number(item.nominalRefund).toLocaleString("id-ID")}`;

        const waMsg = formatWhatsAppMessage({
          title: isApprove ? "Pembatalan Disetujui" : "Pembatalan Ditolak",
          greeting: `Hai ${item.reservasi.tamu.namaLengkap}`,
          intro: isApprove
            ? "Pengajuan pembatalan reservasi Anda telah disetujui oleh Admin:"
            : `Pengajuan pembatalan Anda ditolak (${parsed.data.catatanAdmin ?? "-"}). Reservasi tetap aktif:`,
          details: [
            { label: "No. Pesanan", value: item.reservasi.kodePesanan },
            { label: "Kamar", value: item.reservasi.kamar.namaKamar },
            { label: "Nominal Refund", value: nominalStr },
            { label: "Status Refund", value: item.statusRefund ?? "-" },
          ],
          footer: "Note: Cek status lengkap melalui halaman /lacak.",
        });

        triggerAsyncNotification({
          idReservasi: item.idReservasi,
          penerima: item.reservasi.tamu.noWhatsapp,
          jenis,
          pesan: waMsg,
        });

        if (item.reservasi.tamu.email) {
          triggerAsyncEmailNotification({
            idReservasi: item.idReservasi,
            penerima: item.reservasi.tamu.email,
            jenis,
            subject: isApprove
              ? `Pembatalan Disetujui - ${item.reservasi.kodePesanan}`
              : `Pengajuan Pembatalan Ditolak - ${item.reservasi.kodePesanan}`,
            greeting: `Hai, ${item.reservasi.tamu.namaLengkap}`,
            badgeText: isApprove
              ? "Pembatalan Reservasi Disetujui"
              : "Pengajuan Pembatalan Ditolak",
            badgeTone: isApprove ? "info" : "danger",
            pesan: isApprove
              ? `Pengajuan pembatalan untuk ${item.reservasi.kodePesanan} telah disetujui Admin.`
              : `Pengajuan pembatalan untuk ${item.reservasi.kodePesanan} ditolak (${parsed.data.catatanAdmin ?? "-"}). Reservasi tetap aktif.`,
            details: [
              { label: "No. Pesanan", value: item.reservasi.kodePesanan },
              { label: "Kamar", value: item.reservasi.kamar.namaKamar },
              { label: "Nominal Refund", value: nominalStr },
              { label: "Status Refund", value: item.statusRefund ?? "-" },
            ],
          });
        }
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
