import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBookingDetailByCode } from "@/services/booking";
import {
  CancellationError,
  requestGuestCancellation,
} from "@/services/cancellation";
import {
  formatWhatsAppMessage,
  getAdminWhatsapp,
  triggerAsyncNotification,
} from "@/services/whatsapp";
import {
  getAdminNotificationEmail,
  triggerAsyncEmailNotification,
} from "@/services/email";

const cancelSchema = z.object({
  noWhatsapp: z.string().trim().min(8),
  alasan: z.string().trim().min(5, "Alasan pembatalan minimal 5 karakter"),
  rekeningRefund: z.string().trim().max(255).optional(),
  namaPemilikRekening: z.string().trim().max(100).optional(),
  namaBank: z.string().trim().max(60).optional(),
  nomorRekening: z.string().trim().max(60).optional(),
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
        {
          error:
            parsed.error.issues[0]?.message ?? "Data pembatalan tidak valid",
        },
        { status: 400 }
      );
    }

    const pembatalan = await requestGuestCancellation({
      kodePesanan: kode,
      noWhatsapp: parsed.data.noWhatsapp,
      alasan: parsed.data.alasan,
      rekeningRefund: parsed.data.rekeningRefund,
      namaPemilikRekening: parsed.data.namaPemilikRekening,
      namaBank: parsed.data.namaBank,
      nomorRekening: parsed.data.nomorRekening,
    });

    // Non-blocking dual WhatsApp + Email notification to Admin (FR-26, NFR-18)
    void getBookingDetailByCode(kode).then(async (detail) => {
      if (!detail) return;
      const [adminWa, adminEmail] = await Promise.all([
        getAdminWhatsapp(),
        getAdminNotificationEmail(),
      ]);

      const waMsg = formatWhatsAppMessage({
        title: "Pengajuan Pembatalan Tamu",
        intro: "Ada pengajuan pembatalan reservasi yang perlu ditinjau Admin:",
        details: [
          { label: "No. Pesanan", value: detail.kodePesanan },
          { label: "Tamu", value: detail.tamu.namaLengkap },
          { label: "Kamar", value: detail.kamar.namaKamar },
          { label: "Alasan", value: parsed.data.alasan },
          {
            label: "Rekening Refund",
            value: pembatalan.rekeningRefund ?? "Tidak ada dana masuk",
          },
        ],
        footer: "Note: Buka /admin/pembatalan untuk memproses.",
      });

      triggerAsyncNotification({
        idReservasi: detail.idReservasi,
        penerima: adminWa,
        jenis: "CANCELLATION_REQUESTED_ADMIN",
        pesan: waMsg,
      });

      triggerAsyncEmailNotification({
        idReservasi: detail.idReservasi,
        penerima: adminEmail,
        jenis: "CANCELLATION_REQUESTED_ADMIN",
        subject: `[Admin] Pengajuan Pembatalan - ${detail.kodePesanan}`,
        greeting: "Pengajuan Pembatalan Baru",
        badgeText: "Menunggu Persetujuan Admin",
        badgeTone: "warning",
        pesan: `Tamu ${detail.tamu.namaLengkap} mengajukan pembatalan untuk ${detail.kodePesanan} (${detail.kamar.namaKamar}). Alasan: ${parsed.data.alasan}.`,
        details: [
          { label: "No. Pesanan", value: detail.kodePesanan },
          { label: "Tamu", value: detail.tamu.namaLengkap },
          {
            label: "Dana Masuk",
            value: `Rp ${detail.totalDibayar.toLocaleString("id-ID")}`,
          },
          {
            label: "Rekening Refund",
            value: pembatalan.rekeningRefund ?? "-",
          },
        ],
      });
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
