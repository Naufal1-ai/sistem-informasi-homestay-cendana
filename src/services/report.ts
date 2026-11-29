import { prisma } from "@/lib/prisma";
import { diffNights, parseDateOnly } from "@/services/availability";

export interface ReportRow {
  kodePesanan: string;
  namaTamu: string;
  namaKamar: string;
  tanggalCheckIn: string;
  tanggalCheckOut: string;
  nights: number;
  jumlahTamu: number;
  sumberReservasi: string;
  statusReservasi: string;
  totalHarga: number;
  totalDibayar: number;
  sisaTagihan: number;
}

export async function getReservationReport(params: {
  startDate: string;
  endDate: string;
}) {
  const start = parseDateOnly(params.startDate);
  const end = parseDateOnly(params.endDate);
  const endExclusive = new Date(end.getTime() + 24 * 60 * 60 * 1000);
  const periodDays = Math.max(1, diffNights(start, endExclusive));

  const [bookings, activeRoomsCount, homestay] = await Promise.all([
    prisma.reservasi.findMany({
      where: {
        tanggalCheckIn: { gte: start, lt: endExclusive },
      },
      include: {
        tamu: { select: { namaLengkap: true } },
        kamar: { select: { namaKamar: true } },
      },
      orderBy: { tanggalCheckIn: "asc" },
    }),
    prisma.kamar.count({ where: { statusAktif: true } }),
    prisma.homestay.findFirst({ select: { nama: true, alamat: true } }),
  ]);

  const rows: ReportRow[] = bookings.map((b) => ({
    kodePesanan: b.kodePesanan,
    namaTamu: b.tamu.namaLengkap,
    namaKamar: b.kamar.namaKamar,
    tanggalCheckIn: b.tanggalCheckIn.toISOString().slice(0, 10),
    tanggalCheckOut: b.tanggalCheckOut.toISOString().slice(0, 10),
    nights: Math.max(1, diffNights(b.tanggalCheckIn, b.tanggalCheckOut)),
    jumlahTamu: b.jumlahTamu,
    sumberReservasi: b.sumberReservasi,
    statusReservasi: b.statusReservasi,
    totalHarga: Number(b.totalHarga),
    totalDibayar: Number(b.totalDibayar),
    sisaTagihan: Number(b.sisaTagihan),
  }));

  // Exclude DIBATALKAN from financial & occupancy totals (BR-13)
  const validRows = rows.filter((r) => r.statusReservasi !== "DIBATALKAN");
  const confirmedRows = validRows.filter((r) =>
    ["DIKONFIRMASI", "CHECK_IN", "SELESAI"].includes(r.statusReservasi)
  );

  const totalTamu = confirmedRows.reduce((s, r) => s + r.jumlahTamu, 0);
  const totalTransaksi = confirmedRows.length;
  const totalPendapatanBersih = confirmedRows.reduce(
    (s, r) => s + r.totalHarga,
    0
  );
  const totalSudahDibayar = confirmedRows.reduce(
    (s, r) => s + r.totalDibayar,
    0
  );
  const bookedNights = confirmedRows.reduce((s, r) => s + r.nights, 0);
  const maxRoomNights = Math.max(1, activeRoomsCount * periodDays);
  const occupancyRate = Math.min(
    100,
    Math.round((bookedNights / maxRoomNights) * 1000) / 10
  );

  return {
    homestay: {
      nama: homestay?.nama ?? "Homestay Cendana",
      alamat: homestay?.alamat ?? "Kota Sawahlunto, Sumatera Barat",
    },
    period: { startDate: params.startDate, endDate: params.endDate },
    summary: {
      totalTamu,
      totalTransaksi,
      occupancyRate,
      totalPendapatanBersih,
      totalSudahDibayar,
    },
    rows,
  };
}
