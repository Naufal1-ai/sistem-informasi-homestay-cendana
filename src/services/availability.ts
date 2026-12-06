import { prisma } from "@/lib/prisma";
import { ACTIVE_RESERVATION_STATUSES } from "@/lib/enums";

export interface RoomSummary {
  idKamar: number;
  namaKamar: string;
  tipe: string;
  kapasitas: number;
  harga: number;
  deskripsi: string;
  fasilitas: { idFasilitas: number; namaFasilitas: string; ikon: string }[];
  foto: { idFoto: number; url: string; keterangan: string | null }[];
  nights?: number;
  estimasiTotal?: number;
  estimasiDp?: number;
}

export function getTodayWibDateStr(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getTodayWibDate(): Date {
  return parseDateOnly(getTodayWibDateStr());
}

export function parseDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export function diffNights(checkIn: Date, checkOut: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((checkOut.getTime() - checkIn.getTime()) / msPerDay);
}

export async function getAvailableRooms(params: {
  checkIn?: Date;
  checkOut?: Date;
  guests?: number;
  tipe?: string;
}): Promise<RoomSummary[]> {
  const { checkIn, checkOut, guests, tipe } = params;
  const hasDateRange = Boolean(checkIn && checkOut);
  const nights =
    checkIn && checkOut ? Math.max(1, diffNights(checkIn, checkOut)) : undefined;

  const rooms = await prisma.kamar.findMany({
    where: {
      statusAktif: true, // FR-08: exclude soft-deleted rooms
      ...(guests && guests > 0 ? { kapasitas: { gte: guests } } : {}),
      ...(tipe && tipe !== "ALL" ? { tipe } : {}),
      ...(hasDateRange && checkIn && checkOut
        ? {
            reservasi: {
              none: {
                statusReservasi: { in: [...ACTIVE_RESERVATION_STATUSES] },
                tanggalCheckIn: { lt: checkOut },
                tanggalCheckOut: { gt: checkIn },
              },
            },
            blokirTanggal: {
              none: {
                tanggalMulai: { lt: checkOut },
                tanggalSelesai: { gte: checkIn },
              },
            },
          }
        : {}),
    },
    include: {
      fasilitas: {
        include: { fasilitas: true },
      },
      foto: {
        orderBy: { urutan: "asc" },
      },
    },
    orderBy: { harga: "asc" },
  });

  return rooms.map((r) => {
    const harga = Number(r.harga);
    const estimasiTotal = nights ? harga * nights : undefined;
    const estimasiDp = estimasiTotal ? Math.round(estimasiTotal * 0.5) : undefined;
    return {
      idKamar: r.idKamar,
      namaKamar: r.namaKamar,
      tipe: r.tipe,
      kapasitas: r.kapasitas,
      harga,
      deskripsi: r.deskripsi,
      fasilitas: r.fasilitas.map((kf) => ({
        idFasilitas: kf.fasilitas.idFasilitas,
        namaFasilitas: kf.fasilitas.namaFasilitas,
        ikon: kf.fasilitas.ikon,
      })),
      foto: r.foto.map((f) => ({
        idFoto: f.idFoto,
        url: f.url,
        keterangan: f.keterangan,
      })),
      nights,
      estimasiTotal,
      estimasiDp,
    };
  });
}

export async function isRoomAvailable(
  idKamar: number,
  checkIn: Date,
  checkOut: Date
): Promise<boolean> {
  const room = await prisma.kamar.findFirst({
    where: {
      idKamar,
      statusAktif: true,
      reservasi: {
        none: {
          statusReservasi: { in: [...ACTIVE_RESERVATION_STATUSES] },
          tanggalCheckIn: { lt: checkOut },
          tanggalCheckOut: { gt: checkIn },
        },
      },
      blokirTanggal: {
        none: {
          tanggalMulai: { lt: checkOut },
          tanggalSelesai: { gte: checkIn },
        },
      },
    },
    select: { idKamar: true },
  });

  return Boolean(room);
}
