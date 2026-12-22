import { prisma } from "@/lib/prisma";
import {
  formatWhatsAppMessage,
  triggerAsyncNotification,
} from "@/services/whatsapp";
import { triggerAsyncEmailNotification } from "@/services/email";

export async function cancelExpiredBookings() {
  const now = new Date();

  const expiredList = await prisma.$transaction(async (tx) => {
    const candidates = await tx.reservasi.findMany({
      where: {
        statusReservasi: "MENUNGGU_DP",
        batasBayarDp: { lt: now },
      },
      include: {
        tamu: { select: { namaLengkap: true, noWhatsapp: true, email: true } },
        kamar: { select: { namaKamar: true } },
      },
    });

    if (candidates.length === 0) {
      return [];
    }

    const ids = candidates.map((c) => c.idReservasi);
    await tx.reservasi.updateMany({
      where: {
        idReservasi: { in: ids },
        statusReservasi: "MENUNGGU_DP",
      },
      data: {
        statusReservasi: "DIBATALKAN",
      },
    });

    return candidates;
  });

  for (const item of expiredList) {
    const pesan = `Halo ${item.tamu.namaLengkap}, reservasi ${item.kodePesanan} (${item.kamar.namaKamar}) otomatis dibatalkan karena batas waktu pembayaran DP 5 jam telah berakhir. Silakan buat pemesanan baru jika masih berminat.`;
    triggerAsyncNotification({
      idReservasi: item.idReservasi,
      penerima: item.tamu.noWhatsapp,
      jenis: "AUTO_CANCEL_5_JAM",
      pesan: formatWhatsAppMessage({
        title: "Reservasi Dibatalkan Otomatis",
        greeting: `Hai ${item.tamu.namaLengkap}`,
        intro: "Reservasi Anda otomatis dibatalkan karena batas waktu pembayaran DP 5 jam telah berakhir:",
        details: [
          { label: "No. Pesanan", value: item.kodePesanan },
          { label: "Kamar", value: item.kamar.namaKamar },
        ],
        footer: "Note: Silakan buat pemesanan baru jika masih berminat.",
      }),
    });
    if (item.tamu.email) {
      triggerAsyncEmailNotification({
        idReservasi: item.idReservasi,
        penerima: item.tamu.email,
        jenis: "AUTO_CANCEL_5_JAM",
        subject: `Reservasi ${item.kodePesanan} Dibatalkan Otomatis`,
        pesan,
      });
    }
  }

  return {
    cancelledCount: expiredList.length,
    cancelledCodes: expiredList.map((c) => c.kodePesanan),
  };
}
