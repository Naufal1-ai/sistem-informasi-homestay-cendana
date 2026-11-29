import { prisma } from "@/lib/prisma";
import { ACTIVE_RESERVATION_STATUSES } from "@/lib/enums";
import { parseDateOnly } from "@/services/availability";

export class BlockConflictError extends Error {}
export class BlockValidationError extends Error {}

export async function listRoomBlocks() {
  const blocks = await prisma.blokirTanggal.findMany({
    include: {
      kamar: { select: { namaKamar: true, tipe: true } },
      admin: { select: { namaLengkap: true } },
    },
    orderBy: { tanggalMulai: "desc" },
  });

  return blocks.map((b) => ({
    idBlokir: b.idBlokir,
    idKamar: b.idKamar,
    namaKamar: b.kamar.namaKamar,
    tipeKamar: b.kamar.tipe,
    tanggalMulai: b.tanggalMulai.toISOString().slice(0, 10),
    tanggalSelesai: b.tanggalSelesai.toISOString().slice(0, 10),
    alasan: b.alasan,
    dibuatOleh: b.admin.namaLengkap,
  }));
}

export async function createRoomBlock(input: {
  idKamar: number;
  idAdmin: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  alasan: string;
}) {
  const startDate = parseDateOnly(input.tanggalMulai);
  const endDate = parseDateOnly(input.tanggalSelesai);

  if (endDate < startDate) {
    throw new BlockValidationError(
      "Tanggal selesai tidak boleh lebih kecil dari tanggal mulai"
    );
  }

  // Exclusive upper bound for night overlap: endDate + 1 day
  const endExclusive = new Date(endDate.getTime() + 24 * 60 * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    // Row-lock KAMAR inside ACID transaction (NFR-05, FR-24)
    const locked = await tx.$queryRaw<{ id_kamar: number }[]>`
      SELECT id_kamar FROM kamar WHERE id_kamar = ${input.idKamar} FOR UPDATE
    `;
    if (locked.length === 0) {
      throw new BlockValidationError("Kamar tidak ditemukan");
    }

    const conflictingBooking = await tx.reservasi.findFirst({
      where: {
        idKamar: input.idKamar,
        statusReservasi: { in: [...ACTIVE_RESERVATION_STATUSES] },
        tanggalCheckIn: { lt: endExclusive },
        tanggalCheckOut: { gt: startDate },
      },
      select: { kodePesanan: true, statusReservasi: true },
    });

    if (conflictingBooking) {
      throw new BlockConflictError(
        `Konflik jadwal: terdapat reservasi aktif (${conflictingBooking.kodePesanan} - ${conflictingBooking.statusReservasi}) pada rentang tanggal tersebut`
      );
    }

    return tx.blokirTanggal.create({
      data: {
        idKamar: input.idKamar,
        idAdmin: input.idAdmin,
        tanggalMulai: startDate,
        tanggalSelesai: endDate,
        alasan: input.alasan.trim(),
      },
      include: { kamar: { select: { namaKamar: true } } },
    });
  });
}

export async function deleteRoomBlock(idBlokir: number) {
  return prisma.blokirTanggal.delete({
    where: { idBlokir },
  });
}
