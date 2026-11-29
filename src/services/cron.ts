import { prisma } from "@/lib/prisma";
import { triggerAsyncNotification } from "@/services/whatsapp";

export async function cancelExpiredBookings() {
  const now = new Date();

  const expiredList = await prisma.$transaction(async (tx) => {
    const candidates = await tx.reservasi.findMany({
      where: {
        statusReservasi: "MENUNGGU_DP",
        batasBayarDp: { lt: now },
      },
      include: {
        tamu: { select: { namaLengkap: true, noWhatsapp: true } },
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
    triggerAsyncNotification({
      idReservasi: item.idReservasi,
      penerima: item.tamu.noWhatsapp,
      jenis: "AUTO_CANCEL_5_JAM",
      pesan: `Halo ${item.tamu.namaLengkap}, reservasi ${item.kodePesanan} (${item.kamar.namaKamar}) otomatis dibatalkan karena batas waktu pembayaran DP 5 jam telah berakhir. Silakan buat pemesanan baru jika masih berminat.`,
    });
  }

  return {
    cancelledCount: expiredList.length,
    cancelledCodes: expiredList.map((c) => c.kodePesanan),
  };
}
