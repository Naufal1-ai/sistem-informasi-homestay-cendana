import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ACTIVE_RESERVATION_STATUSES,
  DP_HOLD_HOURS,
  normalizeWhatsappNumber,
} from "@/lib/enums";
import {
  diffNights,
  getTodayWibDate,
  parseDateOnly,
} from "@/services/availability";

export class BookingConflictError extends Error {}
export class BookingValidationError extends Error {}

interface LockedRoomRow {
  id_kamar: number;
  nama_kamar: string;
  harga: Prisma.Decimal;
  kapasitas: number;
  status_aktif: boolean;
}

function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `HSC-${year}-${suffix}`;
}

export interface CreateBookingInput {
  idKamar: number;
  checkIn: string;
  checkOut: string;
  jumlahTamu: number;
  namaLengkap: string;
  noWhatsapp: string;
  email?: string;
  catatan?: string;
  sumberReservasi?: "ONLINE" | "WHATSAPP" | "WALK_IN" | "TELEPON" | "TRAVELOKA" | "TIKET_COM";
  idAdmin?: number;
  statusAwal?: "MENUNGGU_DP" | "DIKONFIRMASI";
}

export async function createReservationWithLock(input: CreateBookingInput) {
  const checkInDate = parseDateOnly(input.checkIn);
  const checkOutDate = parseDateOnly(input.checkOut);
  const nights = diffNights(checkInDate, checkOutDate);

  if (nights <= 0) {
    throw new BookingValidationError(
      "Tanggal check-out harus lebih besar dari tanggal check-in"
    );
  }

  if (checkInDate < getTodayWibDate()) {
    throw new BookingValidationError(
      "Tanggal check-in tidak boleh sebelum tanggal hari ini"
    );
  }

  const normalizedWa = normalizeWhatsappNumber(input.noWhatsapp);
  if (normalizedWa.length < 10 || normalizedWa.length > 16) {
    throw new BookingValidationError(
      "Nomor WhatsApp tidak valid (contoh: 081234567890)"
    );
  }

  return prisma.$transaction(async (tx) => {
    // ACID Row-Locking on KAMAR (NFR-05)
    const lockedRooms = await tx.$queryRaw<LockedRoomRow[]>`
      SELECT id_kamar, nama_kamar, harga, kapasitas, status_aktif
      FROM kamar
      WHERE id_kamar = ${input.idKamar}
      FOR UPDATE
    `;

    const room = lockedRooms[0];
    if (!room || !room.status_aktif) {
      throw new BookingValidationError("Kamar tidak ditemukan atau tidak aktif");
    }

    if (input.jumlahTamu > room.kapasitas) {
      throw new BookingValidationError(
        `Jumlah tamu melebihi kapasitas kamar (maks. ${room.kapasitas} orang)`
      );
    }

    // Re-check overlapping active reservations inside transaction
    const overlappingBooking = await tx.reservasi.findFirst({
      where: {
        idKamar: input.idKamar,
        statusReservasi: { in: [...ACTIVE_RESERVATION_STATUSES] },
        tanggalCheckIn: { lt: checkOutDate },
        tanggalCheckOut: { gt: checkInDate },
      },
      select: { idReservasi: true },
    });

    if (overlappingBooking) {
      throw new BookingConflictError(
        "Maaf, kamar baru saja dipesan oleh tamu lain pada tanggal tersebut"
      );
    }

    // Re-check overlapping room blocks
    const overlappingBlock = await tx.blokirTanggal.findFirst({
      where: {
        idKamar: input.idKamar,
        tanggalMulai: { lt: checkOutDate },
        tanggalSelesai: { gte: checkInDate },
      },
      select: { idBlokir: true },
    });

    if (overlappingBlock) {
      throw new BookingConflictError(
        "Maaf, kamar sedang diblokir untuk pemeliharaan pada tanggal tersebut"
      );
    }

    const tamu = await tx.tamu.create({
      data: {
        namaLengkap: input.namaLengkap.trim(),
        noWhatsapp: normalizedWa,
        email: input.email?.trim() || null,
      },
    });

    const hargaPerMalam = Number(room.harga);
    const totalHarga = hargaPerMalam * nights;
    const minimalDp = Math.round(totalHarga * 0.5);
    const batasBayarDp = new Date(Date.now() + DP_HOLD_HOURS * 60 * 60 * 1000);
    const kodePesanan = generateBookingCode();

    const reservasi = await tx.reservasi.create({
      data: {
        kodePesanan,
        idTamu: tamu.idTamu,
        idKamar: input.idKamar,
        idAdmin: input.idAdmin ?? null,
        tanggalCheckIn: checkInDate,
        tanggalCheckOut: checkOutDate,
        jumlahTamu: input.jumlahTamu,
        totalHarga,
        totalDibayar: 0,
        sisaTagihan: totalHarga,
        statusReservasi: input.statusAwal ?? "MENUNGGU_DP",
        sumberReservasi: input.sumberReservasi ?? "ONLINE",
        catatan: input.catatan?.trim() || null,
        batasBayarDp,
      },
      include: {
        tamu: true,
        kamar: true,
      },
    });

    return {
      reservasi,
      nights,
      minimalDp,
    };
  });
}

export async function getBookingDetailByCode(kodePesanan: string) {
  const [reservasi, homestay] = await Promise.all([
    prisma.reservasi.findUnique({
      where: { kodePesanan: kodePesanan.trim().toUpperCase() },
      include: {
        tamu: true,
        kamar: true,
        pembayaran: { orderBy: { waktuBayar: "desc" } },
        pembatalan: true,
      },
    }),
    prisma.homestay.findFirst({
      select: {
        namaBank: true,
        noRekening: true,
        atasNamaRekening: true,
        qrisUrl: true,
      },
    }),
  ]);

  if (!reservasi) return null;

  const nights = Math.max(
    1,
    diffNights(reservasi.tanggalCheckIn, reservasi.tanggalCheckOut)
  );
  const totalHarga = Number(reservasi.totalHarga);
  const minimalDp = Math.round(totalHarga * 0.5);

  return {
    idReservasi: reservasi.idReservasi,
    kodePesanan: reservasi.kodePesanan,
    tanggalCheckIn: reservasi.tanggalCheckIn.toISOString().slice(0, 10),
    tanggalCheckOut: reservasi.tanggalCheckOut.toISOString().slice(0, 10),
    nights,
    jumlahTamu: reservasi.jumlahTamu,
    totalHarga,
    minimalDp,
    totalDibayar: Number(reservasi.totalDibayar),
    sisaTagihan: Number(reservasi.sisaTagihan),
    statusReservasi: reservasi.statusReservasi,
    sumberReservasi: reservasi.sumberReservasi,
    catatan: reservasi.catatan,
    batasBayarDp: reservasi.batasBayarDp.toISOString(),
    waktuDibuat: reservasi.waktuDibuat.toISOString(),
    tamu: {
      namaLengkap: reservasi.tamu.namaLengkap,
      noWhatsapp: reservasi.tamu.noWhatsapp,
      email: reservasi.tamu.email,
    },
    kamar: {
      idKamar: reservasi.kamar.idKamar,
      namaKamar: reservasi.kamar.namaKamar,
      tipe: reservasi.kamar.tipe,
      harga: Number(reservasi.kamar.harga),
    },
    pembayaran: reservasi.pembayaran.map((p) => ({
      idPembayaran: p.idPembayaran,
      jenisPembayaran: p.jenisPembayaran,
      jumlah: Number(p.jumlah),
      metode: p.metode,
      buktiBayar: p.buktiBayar,
      statusPembayaran: p.statusPembayaran,
      catatanAdmin: p.catatanAdmin,
      waktuBayar: p.waktuBayar.toISOString(),
    })),
    pembatalan: reservasi.pembatalan
      ? {
          statusPembatalan: reservasi.pembatalan.statusPembatalan,
          alasan: reservasi.pembatalan.alasan,
          catatanAdmin: reservasi.pembatalan.catatanAdmin,
        }
      : null,
    paymentInfo: {
      namaBank: homestay?.namaBank || "Bank Nagari / BRI",
      noRekening: homestay?.noRekening || "1234-01-009876-50-1",
      atasNamaRekening:
        homestay?.atasNamaRekening || "Pemilik Homestay Cendana Sawahlunto",
      qrisUrl: homestay?.qrisUrl ?? null,
    },
  };
}

export async function trackBookingByCodeAndWa(
  kodePesanan: string,
  noWhatsapp: string
) {
  const detail = await getBookingDetailByCode(kodePesanan);
  if (!detail) return null;

  const normalizedInputWa = normalizeWhatsappNumber(noWhatsapp);
  if (detail.tamu.noWhatsapp !== normalizedInputWa) {
    return null;
  }
  return detail;
}

export async function submitDpPaymentProof(params: {
  kodePesanan: string;
  metode: string;
  jumlah?: number;
  buktiPath: string;
}) {
  const code = params.kodePesanan.trim().toUpperCase();

  return prisma.$transaction(async (tx) => {
    const reservasi = await tx.reservasi.findUnique({
      where: { kodePesanan: code },
    });

    if (!reservasi) {
      throw new BookingValidationError("Reservasi tidak ditemukan");
    }

    if (
      reservasi.statusReservasi !== "MENUNGGU_DP" &&
      reservasi.statusReservasi !== "DP_DITOLAK"
    ) {
      throw new BookingValidationError(
        `Tidak dapat mengunggah bukti DP untuk status ${reservasi.statusReservasi}`
      );
    }

    if (
      reservasi.statusReservasi === "MENUNGGU_DP" &&
      new Date() > reservasi.batasBayarDp
    ) {
      throw new BookingValidationError(
        "Batas waktu pembayaran DP (5 jam) telah berakhir"
      );
    }

    const totalHarga = Number(reservasi.totalHarga);
    const defaultDp = Math.round(totalHarga * 0.5);
    const jumlah =
      params.jumlah && params.jumlah > 0 ? params.jumlah : defaultDp;

    const pembayaran = await tx.pembayaran.create({
      data: {
        idReservasi: reservasi.idReservasi,
        jenisPembayaran: "DP",
        jumlah,
        metode: params.metode,
        buktiBayar: params.buktiPath,
        statusPembayaran: "MENUNGGU_VERIFIKASI",
      },
    });

    const updated = await tx.reservasi.update({
      where: { idReservasi: reservasi.idReservasi },
      data: { statusReservasi: "MENUNGGU_VERIFIKASI" },
    });

    return { pembayaran, statusReservasi: updated.statusReservasi };
  });
}
