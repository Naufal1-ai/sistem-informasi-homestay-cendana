import { NextRequest, NextResponse } from "next/server";
import { savePaymentProofFile, UploadValidationError } from "@/lib/upload";
import {
  BookingValidationError,
  getBookingDetailByCode,
  submitDpPaymentProof,
} from "@/services/booking";
import {
  formatWhatsAppMessage,
  getAdminWhatsapp,
  triggerAsyncNotification,
} from "@/services/whatsapp";
import {
  getAdminNotificationEmail,
  triggerAsyncEmailNotification,
} from "@/services/email";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ kode: string }> }
) {
  try {
    const { kode } = await context.params;
    const formData = await req.formData();
    const file = formData.get("file");
    const metode = String(formData.get("metode") || "Transfer Bank");
    const jumlahRaw = formData.get("jumlah");
    const jumlah = jumlahRaw ? Number(jumlahRaw) : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas bukti transfer wajib diunggah" },
        { status: 400 }
      );
    }

    const buktiPath = await savePaymentProofFile(file);

    const result = await submitDpPaymentProof({
      kodePesanan: kode,
      metode,
      jumlah,
      buktiPath,
    });

    void getBookingDetailByCode(kode).then(async (detail) => {
      if (detail) {
        const [adminWa, adminEmail] = await Promise.all([
          getAdminWhatsapp(),
          getAdminNotificationEmail(),
        ]);
        triggerAsyncNotification({
          idReservasi: detail.idReservasi,
          penerima: adminWa,
          jenis: "DP_UPLOADED_ADMIN",
          pesan: formatWhatsAppMessage({
            title: "Bukti Transfer DP Diunggah",
            intro: "Tamu telah mengunggah bukti transfer DP. Silakan verifikasi di dasbor admin:",
            details: [
              { label: "No. Pesanan", value: detail.kodePesanan },
              { label: "Tamu", value: detail.tamu.namaLengkap },
              { label: "Kamar", value: detail.kamar.namaKamar },
            ],
            footer: "Note: Buka /admin/verifikasi-dp untuk memproses.",
          }),
        });
        triggerAsyncEmailNotification({
          idReservasi: detail.idReservasi,
          penerima: adminEmail,
          jenis: "DP_UPLOADED_ADMIN",
          subject: `[Admin] Bukti Transfer DP Diunggah - ${detail.kodePesanan}`,
          greeting: "Bukti Pembayaran DP Masuk",
          badgeText: "Perlu Verifikasi Admin",
          badgeTone: "info",
          pesan: `Tamu ${detail.tamu.namaLengkap} telah mengunggah bukti transfer DP untuk ${detail.kodePesanan}. Silakan verifikasi di dasbor admin.`,
          details: [
            { label: "No. Pesanan", value: detail.kodePesanan },
            { label: "Tamu", value: detail.tamu.namaLengkap },
            { label: "Kamar", value: detail.kamar.namaKamar },
          ],
        });
      }
    });

    return NextResponse.json({
      message:
        "Bukti pembayaran berhasil diunggah. Menunggu verifikasi Admin.",
      statusReservasi: result.statusReservasi,
      buktiPath,
    });
  } catch (error) {
    if (
      error instanceof UploadValidationError ||
      error instanceof BookingValidationError
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Upload DP error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah bukti pembayaran" },
      { status: 500 }
    );
  }
}
