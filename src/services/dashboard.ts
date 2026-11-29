import { prisma } from "@/lib/prisma";
import { ACTIVE_RESERVATION_STATUSES } from "@/lib/enums";

export async function getAdminDashboardData(year?: number, month?: number) {
  const now = new Date();
  const targetYear = year ?? now.getFullYear();
  const targetMonth = month ?? now.getMonth() + 1; // 1..12

  const monthStart = new Date(Date.UTC(targetYear, targetMonth - 1, 1));
  const monthEnd = new Date(Date.UTC(targetYear, targetMonth, 1));

  const todayStr = now.toISOString().slice(0, 10);
  const todayDate = new Date(`${todayStr}T00:00:00.000Z`);
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const [
    activeMonthCount,
    pendingVerificationList,
    todayCheckIns,
    todayCheckOuts,
    confirmedMonthBookings,
    expiringSoonBookings,
    calendarBookings,
    calendarBlocks,
    recentBookings,
  ] = await Promise.all([
    prisma.reservasi.count({
      where: {
        statusReservasi: { in: [...ACTIVE_RESERVATION_STATUSES] },
        tanggalCheckIn: { lt: monthEnd },
        tanggalCheckOut: { gt: monthStart },
      },
    }),
    prisma.reservasi.findMany({
      where: { statusReservasi: "MENUNGGU_VERIFIKASI" },
      include: {
        tamu: true,
        kamar: true,
        pembayaran: {
          where: { statusPembayaran: "MENUNGGU_VERIFIKASI" },
          orderBy: { waktuBayar: "desc" },
          take: 1,
        },
      },
      orderBy: { waktuDibuat: "asc" },
    }),
    prisma.reservasi.findMany({
      where: {
        tanggalCheckIn: todayDate,
        statusReservasi: { in: ["DIKONFIRMASI", "CHECK_IN"] },
      },
      include: { tamu: true, kamar: true },
    }),
    prisma.reservasi.findMany({
      where: {
        tanggalCheckOut: todayDate,
        statusReservasi: { in: ["CHECK_IN", "SELESAI"] },
      },
      include: { tamu: true, kamar: true },
    }),
    prisma.reservasi.findMany({
      where: {
        statusReservasi: { in: ["DIKONFIRMASI", "CHECK_IN", "SELESAI"] },
        tanggalCheckIn: { gte: monthStart, lt: monthEnd },
      },
      select: { totalHarga: true },
    }),
    prisma.reservasi.findMany({
      where: {
        statusReservasi: "MENUNGGU_DP",
        batasBayarDp: { lte: twoHoursLater },
      },
      include: { tamu: true, kamar: true },
      orderBy: { batasBayarDp: "asc" },
    }),
    prisma.reservasi.findMany({
      where: {
        statusReservasi: { in: [...ACTIVE_RESERVATION_STATUSES] },
        tanggalCheckIn: { lt: monthEnd },
        tanggalCheckOut: { gt: monthStart },
      },
      include: { tamu: true, kamar: true },
      orderBy: { tanggalCheckIn: "asc" },
    }),
    prisma.blokirTanggal.findMany({
      where: {
        tanggalMulai: { lt: monthEnd },
        tanggalSelesai: { gte: monthStart },
      },
      include: { kamar: true },
      orderBy: { tanggalMulai: "asc" },
    }),
    prisma.reservasi.findMany({
      take: 15,
      orderBy: { waktuDibuat: "desc" },
      include: {
        tamu: true,
        kamar: true,
        pembayaran: { orderBy: { waktuBayar: "desc" } },
      },
    }),
  ]);

  const estimatedRevenueThisMonth = confirmedMonthBookings.reduce(
    (sum, b) => sum + Number(b.totalHarga),
    0
  );

  return {
    period: { year: targetYear, month: targetMonth },
    metrics: {
      activeMonthCount,
      pendingVerificationCount: pendingVerificationList.length,
      todayCheckInsCount: todayCheckIns.length,
      todayCheckOutsCount: todayCheckOuts.length,
      estimatedRevenueThisMonth,
    },
    alerts: {
      expiringSoon: expiringSoonBookings.map((b) => ({
        idReservasi: b.idReservasi,
        kodePesanan: b.kodePesanan,
        namaTamu: b.tamu.namaLengkap,
        namaKamar: b.kamar.namaKamar,
        batasBayarDp: b.batasBayarDp.toISOString(),
      })),
      pendingVerification: pendingVerificationList.map((b) => ({
        idReservasi: b.idReservasi,
        kodePesanan: b.kodePesanan,
        namaTamu: b.tamu.namaLengkap,
        namaKamar: b.kamar.namaKamar,
        totalHarga: Number(b.totalHarga),
        pembayaran: b.pembayaran[0]
          ? {
              idPembayaran: b.pembayaran[0].idPembayaran,
              jumlah: Number(b.pembayaran[0].jumlah),
              metode: b.pembayaran[0].metode,
              buktiBayar: b.pembayaran[0].buktiBayar,
            }
          : null,
      })),
    },
    calendar: {
      bookings: calendarBookings.map((b) => ({
        idReservasi: b.idReservasi,
        kodePesanan: b.kodePesanan,
        namaKamar: b.kamar.namaKamar,
        namaTamu: b.tamu.namaLengkap,
        tanggalCheckIn: b.tanggalCheckIn.toISOString().slice(0, 10),
        tanggalCheckOut: b.tanggalCheckOut.toISOString().slice(0, 10),
        statusReservasi: b.statusReservasi,
      })),
      blocks: calendarBlocks.map((bl) => ({
        idBlokir: bl.idBlokir,
        namaKamar: bl.kamar.namaKamar,
        tanggalMulai: bl.tanggalMulai.toISOString().slice(0, 10),
        tanggalSelesai: bl.tanggalSelesai.toISOString().slice(0, 10),
        alasan: bl.alasan,
      })),
    },
    recentBookings: recentBookings.map((b) => ({
      idReservasi: b.idReservasi,
      kodePesanan: b.kodePesanan,
      namaTamu: b.tamu.namaLengkap,
      noWhatsapp: b.tamu.noWhatsapp,
      namaKamar: b.kamar.namaKamar,
      tanggalCheckIn: b.tanggalCheckIn.toISOString().slice(0, 10),
      tanggalCheckOut: b.tanggalCheckOut.toISOString().slice(0, 10),
      totalHarga: Number(b.totalHarga),
      totalDibayar: Number(b.totalDibayar),
      sisaTagihan: Number(b.sisaTagihan),
      statusReservasi: b.statusReservasi,
      sumberReservasi: b.sumberReservasi,
    })),
  };
}
