import { prisma } from "@/lib/prisma";
import { normalizeWhatsappNumber } from "@/lib/enums";
import { getTodayWibDateStr } from "@/services/availability";

export class CancellationError extends Error {}

export async function requestGuestCancellation(params: {
  kodePesanan: string;
  noWhatsapp: string;
  alasan: string;
  rekeningRefund?: string;
  namaPemilikRekening?: string;
  namaBank?: string;
  nomorRekening?: string;
}) {
  const code = params.kodePesanan.trim().toUpperCase();
  const normalizedWa = normalizeWhatsappNumber(params.noWhatsapp);

  if (params.alasan.trim().length < 5) {
    throw new CancellationError(
      "Alasan pembatalan wajib diisi minimal 5 karakter"
    );
  }

  return prisma.$transaction(async (tx) => {
    const reservasi = await tx.reservasi.findUnique({
      where: { kodePesanan: code },
      include: { tamu: true, pembatalan: true },
    });

    if (!reservasi || reservasi.tamu.noWhatsapp !== normalizedWa) {
      throw new CancellationError(
        "Reservasi tidak ditemukan atau nomor WhatsApp tidak sesuai"
      );
    }

    if (reservasi.statusReservasi !== "DIKONFIRMASI") {
      throw new CancellationError(
        "Pembatalan hanya dapat diajukan untuk reservasi berstatus DIKONFIRMASI"
      );
    }

    const todayStr = getTodayWibDateStr();
    const checkInStr = reservasi.tanggalCheckIn.toISOString().slice(0, 10);
    if (todayStr >= checkInStr) {
      throw new CancellationError(
        "Pengajuan pembatalan tidak dapat dilakukan pada hari check-in atau sesudahnya"
      );
    }

    if (reservasi.pembatalan) {
      throw new CancellationError(
        "Pengajuan pembatalan untuk pesanan ini sudah pernah dikirim"
      );
    }

    const paidAmount = Number(reservasi.totalDibayar);
    const namaPemilik = params.namaPemilikRekening?.trim();
    const bank = params.namaBank?.trim();
    const noRek = params.nomorRekening?.trim();

    let formattedRekening = params.rekeningRefund?.trim() || null;
    if (namaPemilik && bank && noRek) {
      formattedRekening = `${bank} · ${noRek} · a.n. ${namaPemilik}`;
    }

    if (paidAmount > 0 && !formattedRekening) {
      throw new CancellationError(
        "Informasi rekening pengembalian DP (Nama Pemilik, Bank/E-Wallet, Nomor Rekening) wajib diisi"
      );
    }

    const pembatalan = await tx.pembatalan.create({
      data: {
        idReservasi: reservasi.idReservasi,
        alasan: params.alasan.trim(),
        rekeningRefund: formattedRekening,
        nominalRefund: paidAmount,
        statusRefund: paidAmount > 0 ? "MENUNGGU_REFUND" : "TIDAK_PERLU_REFUND",
        statusPembatalan: "DIAJUKAN",
      },
    });

    await tx.reservasi.update({
      where: { idReservasi: reservasi.idReservasi },
      data: { statusReservasi: "DIAJUKAN_BATAL" },
    });

    return pembatalan;
  });
}

export async function listAdminCancellations() {
  const items = await prisma.pembatalan.findMany({
    include: {
      reservasi: {
        include: { tamu: true, kamar: true },
      },
      admin: { select: { namaLengkap: true } },
    },
    orderBy: { waktuPengajuan: "desc" },
  });

  return items.map((c) => ({
    idPembatalan: c.idPembatalan,
    idReservasi: c.idReservasi,
    kodePesanan: c.reservasi.kodePesanan,
    namaTamu: c.reservasi.tamu.namaLengkap,
    noWhatsapp: c.reservasi.tamu.noWhatsapp,
    namaKamar: c.reservasi.kamar.namaKamar,
    tanggalCheckIn: c.reservasi.tanggalCheckIn.toISOString().slice(0, 10),
    tanggalCheckOut: c.reservasi.tanggalCheckOut.toISOString().slice(0, 10),
    totalDibayar: Number(c.reservasi.totalDibayar),
    alasan: c.alasan,
    rekeningRefund: c.rekeningRefund,
    nominalRefund: Number(c.nominalRefund),
    statusRefund: c.statusRefund,
    buktiRefund: c.buktiRefund,
    statusPembatalan: c.statusPembatalan,
    catatanAdmin: c.catatanAdmin,
    waktuPengajuan: c.waktuPengajuan.toISOString(),
  }));
}

export async function decideCancellation(params: {
  idPembatalan: number;
  idAdmin: number;
  action: "APPROVE" | "REJECT";
  catatanAdmin?: string;
  statusRefund?: "SUDAH_DIKEMBALIKAN" | "MENUNGGU_REFUND" | "TIDAK_PERLU_REFUND";
}) {
  if (
    params.action === "REJECT" &&
    (!params.catatanAdmin || params.catatanAdmin.trim().length < 3)
  ) {
    throw new CancellationError(
      "Alasan penolakan pembatalan wajib diisi minimal 3 karakter"
    );
  }

  return prisma.$transaction(async (tx) => {
    const pembatalan = await tx.pembatalan.findUnique({
      where: { idPembatalan: params.idPembatalan },
      include: { reservasi: true },
    });

    if (!pembatalan) {
      throw new CancellationError("Data pembatalan tidak ditemukan");
    }

    if (pembatalan.statusPembatalan !== "DIAJUKAN") {
      throw new CancellationError("Pengajuan pembatalan ini sudah diputuskan");
    }

    const now = new Date();
    const isApprove = params.action === "APPROVE";

    await tx.pembatalan.update({
      where: { idPembatalan: params.idPembatalan },
      data: {
        idAdmin: params.idAdmin,
        statusPembatalan: isApprove ? "DISETUJUI" : "DITOLAK",
        statusRefund: isApprove
          ? params.statusRefund ??
            (Number(pembatalan.nominalRefund) > 0
              ? "MENUNGGU_REFUND"
              : "TIDAK_PERLU_REFUND")
          : "TIDAK_PERLU_REFUND",
        catatanAdmin:
          params.catatanAdmin?.trim() ||
          (isApprove ? "Disetujui Admin, kamar dilepas" : ""),
        waktuKeputusan: now,
      },
    });

    const updatedReservasi = await tx.reservasi.update({
      where: { idReservasi: pembatalan.idReservasi },
      data: {
        statusReservasi: isApprove ? "DIBATALKAN" : "DIKONFIRMASI",
      },
    });

    return {
      statusPembatalan: isApprove ? "DISETUJUI" : "DITOLAK",
      statusReservasi: updatedReservasi.statusReservasi,
    };
  });
}
