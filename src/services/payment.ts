import { prisma } from "@/lib/prisma";

export class PaymentActionError extends Error {}

export async function getPendingDpVerifications() {
  const list = await prisma.reservasi.findMany({
    where: { statusReservasi: "MENUNGGU_VERIFIKASI" },
    include: {
      tamu: true,
      kamar: true,
      pembayaran: {
        orderBy: { waktuBayar: "desc" },
      },
    },
    orderBy: { waktuDibuat: "asc" },
  });

  return list.map((r) => ({
    idReservasi: r.idReservasi,
    kodePesanan: r.kodePesanan,
    tanggalCheckIn: r.tanggalCheckIn.toISOString().slice(0, 10),
    tanggalCheckOut: r.tanggalCheckOut.toISOString().slice(0, 10),
    totalHarga: Number(r.totalHarga),
    totalDibayar: Number(r.totalDibayar),
    sisaTagihan: Number(r.sisaTagihan),
    statusReservasi: r.statusReservasi,
    tamu: {
      namaLengkap: r.tamu.namaLengkap,
      noWhatsapp: r.tamu.noWhatsapp,
    },
    kamar: {
      namaKamar: r.kamar.namaKamar,
      tipe: r.kamar.tipe,
    },
    pembayaran: r.pembayaran.map((p) => ({
      idPembayaran: p.idPembayaran,
      jenisPembayaran: p.jenisPembayaran,
      jumlah: Number(p.jumlah),
      metode: p.metode,
      buktiBayar: p.buktiBayar,
      statusPembayaran: p.statusPembayaran,
      catatanAdmin: p.catatanAdmin,
      waktuBayar: p.waktuBayar.toISOString(),
    })),
  }));
}

export async function verifyDpPayment(params: {
  idPembayaran: number;
  action: "APPROVE" | "REJECT";
  catatanAdmin?: string;
}) {
  const { idPembayaran, action, catatanAdmin } = params;

  if (action === "REJECT" && (!catatanAdmin || catatanAdmin.trim().length < 3)) {
    throw new PaymentActionError(
      "Alasan penolakan wajib diisi minimal 3 karakter"
    );
  }

  return prisma.$transaction(async (tx) => {
    const pembayaran = await tx.pembayaran.findUnique({
      where: { idPembayaran },
      include: { reservasi: true },
    });

    if (!pembayaran) {
      throw new PaymentActionError("Data pembayaran tidak ditemukan");
    }

    if (pembayaran.statusPembayaran !== "MENUNGGU_VERIFIKASI") {
      throw new PaymentActionError(
        `Pembayaran sudah diproses dengan status ${pembayaran.statusPembayaran}`
      );
    }

    const now = new Date();

    if (action === "APPROVE") {
      const updatedPayment = await tx.pembayaran.update({
        where: { idPembayaran },
        data: {
          statusPembayaran: "DITERIMA",
          catatanAdmin: catatanAdmin?.trim() || "DP Diterima",
          waktuVerifikasi: now,
        },
      });

      const newTotalPaid =
        Number(pembayaran.reservasi.totalDibayar) + Number(pembayaran.jumlah);
      const newRemaining = Math.max(
        0,
        Number(pembayaran.reservasi.totalHarga) - newTotalPaid
      );

      const updatedReservasi = await tx.reservasi.update({
        where: { idReservasi: pembayaran.idReservasi },
        data: {
          statusReservasi: "DIKONFIRMASI",
          totalDibayar: newTotalPaid,
          sisaTagihan: newRemaining,
        },
      });

      return {
        statusPembayaran: updatedPayment.statusPembayaran,
        statusReservasi: updatedReservasi.statusReservasi,
        sisaTagihan: Number(updatedReservasi.sisaTagihan),
      };
    }

    // REJECT
    const updatedPayment = await tx.pembayaran.update({
      where: { idPembayaran },
      data: {
        statusPembayaran: "DITOLAK",
        catatanAdmin: catatanAdmin!.trim(),
        waktuVerifikasi: now,
      },
    });

    const updatedReservasi = await tx.reservasi.update({
      where: { idReservasi: pembayaran.idReservasi },
      data: {
        statusReservasi: "DP_DITOLAK",
      },
    });

    return {
      statusPembayaran: updatedPayment.statusPembayaran,
      statusReservasi: updatedReservasi.statusReservasi,
      sisaTagihan: Number(updatedReservasi.sisaTagihan),
    };
  });
}

export async function settleBookingPayment(params: {
  idReservasi: number;
  metode: string;
}) {
  return prisma.$transaction(async (tx) => {
    const reservasi = await tx.reservasi.findUnique({
      where: { idReservasi: params.idReservasi },
    });

    if (!reservasi) {
      throw new PaymentActionError("Reservasi tidak ditemukan");
    }

    if (reservasi.statusReservasi === "DIBATALKAN") {
      throw new PaymentActionError(
        "Tidak dapat melunasi reservasi yang sudah dibatalkan"
      );
    }

    const sisa = Number(reservasi.sisaTagihan);
    if (sisa <= 0) {
      throw new PaymentActionError("Reservasi ini sudah lunas (Rp 0)");
    }

    const now = new Date();
    await tx.pembayaran.create({
      data: {
        idReservasi: reservasi.idReservasi,
        jenisPembayaran: "Pelunasan",
        jumlah: sisa,
        metode: params.metode,
        statusPembayaran: "LUNAS",
        catatanAdmin: "Pelunasan dicatat oleh Admin",
        waktuVerifikasi: now,
      },
    });

    const updated = await tx.reservasi.update({
      where: { idReservasi: reservasi.idReservasi },
      data: {
        totalDibayar: reservasi.totalHarga,
        sisaTagihan: 0,
      },
    });

    return {
      totalDibayar: Number(updated.totalDibayar),
      sisaTagihan: Number(updated.sisaTagihan),
      statusPembayaran: "LUNAS",
    };
  });
}

export async function updateReservationStayStatus(params: {
  idReservasi: number;
  nextStatus: "CHECK_IN" | "SELESAI";
}) {
  const reservasi = await prisma.reservasi.findUnique({
    where: { idReservasi: params.idReservasi },
  });

  if (!reservasi) {
    throw new PaymentActionError("Reservasi tidak ditemukan");
  }

  if (
    params.nextStatus === "CHECK_IN" &&
    reservasi.statusReservasi !== "DIKONFIRMASI"
  ) {
    throw new PaymentActionError(
      "Hanya reservasi berstatus DIKONFIRMASI yang dapat Check-In"
    );
  }

  if (
    params.nextStatus === "SELESAI" &&
    reservasi.statusReservasi !== "CHECK_IN"
  ) {
    throw new PaymentActionError(
      "Hanya reservasi berstatus CHECK_IN yang dapat diselesaikan (Check-Out)"
    );
  }

  const updated = await prisma.reservasi.update({
    where: { idReservasi: params.idReservasi },
    data: { statusReservasi: params.nextStatus },
  });

  return { statusReservasi: updated.statusReservasi };
}
