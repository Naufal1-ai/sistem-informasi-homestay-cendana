import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  BookingConflictError,
  BookingValidationError,
  createReservationWithLock,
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

const createBookingSchema = z.object({
  idKamar: z.coerce.number().int().positive(),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  jumlahTamu: z.coerce.number().int().min(1).max(20),
  namaLengkap: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(150),
  noWhatsapp: z.string().trim().min(8, "Nomor WhatsApp tidak valid").max(20),
  email: z.string().trim().email("Format email tidak valid").optional().or(z.literal("")),
  catatan: z.string().trim().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data formulir tidak valid",
        },
        { status: 400 }
      );
    }

    const { reservasi, nights, minimalDp } = await createReservationWithLock({
      ...parsed.data,
      sumberReservasi: "ONLINE",
    });

    // Non-blocking WhatsApp & Email notifications (FR-25, FR-26, NFR-18)
    const guestBookingMsg = `Halo ${reservasi.tamu.namaLengkap}, pesanan ${reservasi.kodePesanan} (${reservasi.kamar.namaKamar}) berhasil dibuat. Segera transfer DP Rp ${minimalDp.toLocaleString("id-ID")} dalam 5 jam.`;
    const adminBookingMsg = `Pesanan baru ${reservasi.kodePesanan} dari ${reservasi.tamu.namaLengkap} untuk ${reservasi.kamar.namaKamar}.`;

    const waGuestMessage = formatWhatsAppMessage({
      title: "Konfirmasi Pemesanan (Menunggu DP)",
      greeting: `Hai ${reservasi.tamu.namaLengkap}`,
      intro: "Pesanan kamar Anda berhasil dibuat. Mohon selesaikan pembayaran DP dalam 5 jam:",
      details: [
        { label: "No. Pesanan", value: reservasi.kodePesanan },
        { label: "Kamar", value: reservasi.kamar.namaKamar },
        { label: "Check-in / Out", value: `${parsed.data.checkIn} s/d ${parsed.data.checkOut} (${nights} malam)` },
        { label: "Total Tagihan", value: `Rp ${Number(reservasi.totalHarga).toLocaleString("id-ID")}` },
        { label: "Minimal DP", value: `Rp ${minimalDp.toLocaleString("id-ID")}` },
        { label: "Pembayaran", value: "Bank Nagari / BRI 1234-01-009876-50-1" },
      ],
      footer: "Note: Pesan otomatis, unggah bukti DP melalui halaman detail pesanan.",
    });

    const waAdminMessage = formatWhatsAppMessage({
      title: "Pesanan Baru Masuk",
      intro: "Ada reservasi baru yang menunggu pembayaran DP:",
      details: [
        { label: "No. Pesanan", value: reservasi.kodePesanan },
        { label: "Tamu", value: reservasi.tamu.namaLengkap },
        { label: "Kamar", value: reservasi.kamar.namaKamar },
        { label: "Total", value: `Rp ${Number(reservasi.totalHarga).toLocaleString("id-ID")}` },
      ],
      footer: "Note: Notifikasi Sistem Admin Homestay Cendana",
    });

    triggerAsyncNotification({
      idReservasi: reservasi.idReservasi,
      penerima: reservasi.tamu.noWhatsapp,
      jenis: "BOOKING_CREATED_GUEST",
      pesan: waGuestMessage,
    });
    void getAdminWhatsapp().then((adminWa) =>
      triggerAsyncNotification({
        idReservasi: reservasi.idReservasi,
        penerima: adminWa,
        jenis: "BOOKING_CREATED_ADMIN",
        pesan: waAdminMessage,
      })
    );

    if (reservasi.tamu.email) {
      triggerAsyncEmailNotification({
        idReservasi: reservasi.idReservasi,
        penerima: reservasi.tamu.email,
        jenis: "BOOKING_CREATED_GUEST",
        subject: `Konfirmasi Pemesanan ${reservasi.kodePesanan} - Menunggu DP`,
        greeting: `Hai, ${reservasi.tamu.namaLengkap}`,
        badgeText: "Reservasi Berhasil Dibuat (Menunggu DP)",
        badgeTone: "warning",
        pesan: guestBookingMsg,
        details: [
          { label: "Nomor Pesanan", value: reservasi.kodePesanan },
          { label: "Kamar", value: reservasi.kamar.namaKamar },
          { label: "Durasi Menginap", value: `${nights} malam` },
          {
            label: "Total Tagihan",
            value: `Rp ${Number(reservasi.totalHarga).toLocaleString("id-ID")}`,
          },
          {
            label: "Minimal DP (5 jam)",
            value: `Rp ${minimalDp.toLocaleString("id-ID")}`,
          },
        ],
      });
    }
    void getAdminNotificationEmail().then((adminEmail) =>
      triggerAsyncEmailNotification({
        idReservasi: reservasi.idReservasi,
        penerima: adminEmail,
        jenis: "BOOKING_CREATED_ADMIN",
        subject: `[Admin] Pesanan Baru ${reservasi.kodePesanan}`,
        greeting: "Pesanan Baru Masuk",
        badgeText: "Perlu Pemantauan Pembayaran DP",
        badgeTone: "info",
        pesan: adminBookingMsg,
        details: [
          { label: "Nomor Pesanan", value: reservasi.kodePesanan },
          { label: "Tamu", value: reservasi.tamu.namaLengkap },
          { label: "Kamar", value: reservasi.kamar.namaKamar },
          {
            label: "Total Tagihan",
            value: `Rp ${Number(reservasi.totalHarga).toLocaleString("id-ID")}`,
          },
        ],
      })
    );

    return NextResponse.json(
      {
        message: "Reservasi berhasil dibuat. Kamar dikunci selama 5 jam.",
        kodePesanan: reservasi.kodePesanan,
        statusReservasi: reservasi.statusReservasi,
        batasBayarDp: reservasi.batasBayarDp.toISOString(),
        totalHarga: Number(reservasi.totalHarga),
        minimalDp,
        nights,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof BookingConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof BookingValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Create booking error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat reservasi" },
      { status: 500 }
    );
  }
}
