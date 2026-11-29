"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  DollarSign,
} from "lucide-react";
import { formatRupiah } from "@/components/public/RoomCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface DashboardData {
  period: { year: number; month: number };
  metrics: {
    activeMonthCount: number;
    pendingVerificationCount: number;
    todayCheckInsCount: number;
    todayCheckOutsCount: number;
    estimatedRevenueThisMonth: number;
  };
  alerts: {
    expiringSoon: {
      idReservasi: number;
      kodePesanan: string;
      namaTamu: string;
      namaKamar: string;
      batasBayarDp: string;
    }[];
    pendingVerification: {
      idReservasi: number;
      kodePesanan: string;
      namaTamu: string;
      namaKamar: string;
      totalHarga: number;
    }[];
  };
  calendar: {
    bookings: {
      idReservasi: number;
      kodePesanan: string;
      namaKamar: string;
      namaTamu: string;
      tanggalCheckIn: string;
      tanggalCheckOut: string;
      statusReservasi: string;
    }[];
    blocks: {
      idBlokir: number;
      namaKamar: string;
      tanggalMulai: string;
      tanggalSelesai: string;
      alasan: string;
    }[];
  };
  recentBookings: {
    idReservasi: number;
    kodePesanan: string;
    namaTamu: string;
    noWhatsapp: string;
    namaKamar: string;
    tanggalCheckIn: string;
    tanggalCheckOut: string;
    totalHarga: number;
    totalDibayar: number;
    sisaTagihan: number;
    statusReservasi: string;
    sumberReservasi: string;
  }[];
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function AdminDashboardClient({
  initialData,
}: {
  initialData: DashboardData;
}) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [feedback, setFeedback] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  async function refreshDashboard(year = data.period.year, month = data.period.month) {
    const res = await fetch(
      `/api/admin/dashboard?year=${year}&month=${month}`
    );
    if (res.ok) {
      const nextData = (await res.json()) as DashboardData;
      setData(nextData);
    }
  }

  function changeMonth(delta: number) {
    let m = data.period.month + delta;
    let y = data.period.year;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    void refreshDashboard(y, m);
  }

  async function handleSettle(idReservasi: number) {
    setBusyId(idReservasi);
    setFeedback("");
    try {
      const res = await fetch(`/api/admin/bookings/${idReservasi}/settle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metode: "Tunai" }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      setFeedback(json.message ?? json.error ?? "");
      await refreshDashboard();
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(
    idReservasi: number,
    status: "CHECK_IN" | "SELESAI"
  ) {
    setBusyId(idReservasi);
    setFeedback("");
    try {
      const res = await fetch(`/api/admin/bookings/${idReservasi}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      setFeedback(json.message ?? json.error ?? "");
      await refreshDashboard();
    } finally {
      setBusyId(null);
    }
  }

  // Build calendar grid for current period
  const daysInMonth = new Date(
    Date.UTC(data.period.year, data.period.month, 0)
  ).getUTCDate();
  const firstDayOffset = new Date(
    Date.UTC(data.period.year, data.period.month - 1, 1)
  ).getUTCDay();

  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${data.period.year}-${String(data.period.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayBookings = data.calendar.bookings.filter(
      (b) => b.tanggalCheckIn <= dateStr && b.tanggalCheckOut > dateStr
    );
    const dayBlocks = data.calendar.blocks.filter(
      (bl) => bl.tanggalMulai <= dateStr && bl.tanggalSelesai >= dateStr
    );
    return { day, dateStr, dayBookings, dayBlocks };
  });

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* 5 Metric Cards (FR-04) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Reservasi Aktif Bulan Ini
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.metrics.activeMonthCount}
          </p>
        </div>

        <Link
          href="/admin/verifikasi-dp"
          className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm transition hover:bg-blue-50"
        >
          <p className="text-xs font-medium text-blue-700">
            Menunggu Verifikasi DP
          </p>
          <p className="mt-1 text-2xl font-bold text-blue-900">
            {data.metrics.pendingVerificationCount}
          </p>
        </Link>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Check-In Hari Ini
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {data.metrics.todayCheckInsCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Check-Out Hari Ini
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.metrics.todayCheckOutsCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
            <DollarSign className="h-3.5 w-3.5 text-emerald-700" />
            Estimasi Pendapatan
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {formatRupiah(data.metrics.estimatedRevenueThisMonth)}
          </p>
        </div>
      </div>

      {/* Alerts (FR-06) */}
      {(data.alerts.pendingVerification.length > 0 ||
        data.alerts.expiringSoon.length > 0) && (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.alerts.pendingVerification.length > 0 && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-blue-900">
                    <AlertTriangle className="h-4 w-4" />
                    Bukti DP Menunggu Verifikasi
                  </h2>
                  <Link
                    href="/admin/verifikasi-dp"
                    className="text-xs font-semibold text-blue-700 underline"
                  >
                    Verifikasi Sekarang
                  </Link>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-blue-800">
                  {data.alerts.pendingVerification.map((item) => (
                    <li key={item.idReservasi}>
                      <strong>{item.kodePesanan}</strong> — {item.namaTamu} (
                      {item.namaKamar})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.alerts.expiringSoon.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
                  <Clock className="h-4 w-4" />
                  Mendekati / Lewat Batas DP 5 Jam
                </h2>
                <ul className="mt-2 space-y-1 text-xs text-amber-800">
                  {data.alerts.expiringSoon.map((item) => (
                    <li key={item.idReservasi}>
                      <strong>{item.kodePesanan}</strong> — {item.namaTamu} (
                      {item.namaKamar})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

      {/* Interactive Occupancy Calendar (FR-05) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarIcon className="h-5 w-5 text-emerald-700" />
            Kalender Okupansi — {MONTH_NAMES[data.period.month - 1]}{" "}
            {data.period.year}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="rounded-lg border border-slate-300 p-1.5 hover:bg-slate-50"
              aria-label="Bulan Sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="rounded-lg border border-slate-300 p-1.5 hover:bg-slate-50"
              aria-label="Bulan Berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500">
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-16 rounded-lg bg-slate-50" />
          ))}
          {calendarDays.map(({ day, dayBookings, dayBlocks }) => (
            <div
              key={day}
              className="min-h-16 rounded-lg border border-slate-100 bg-white p-1.5 text-left"
            >
              <span className="text-xs font-bold tabular-nums text-slate-700">
                {day}
              </span>
              <div className="mt-1 space-y-0.5">
                {dayBookings.slice(0, 2).map((b) => (
                  <div
                    key={b.idReservasi}
                    className={`truncate rounded px-1 py-0.5 text-xs font-medium ${b.statusReservasi === "MENUNGGU_DP"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-900"
                      }`}
                    title={`${b.kodePesanan} - ${b.namaKamar} (${b.statusReservasi})`}
                  >
                    {b.namaKamar}
                  </div>
                ))}
                {dayBlocks.slice(0, 1).map((bl) => (
                  <div
                    key={bl.idBlokir}
                    className="truncate rounded bg-rose-100 px-1 py-0.5 text-xs font-medium text-rose-900"
                    title={`Blokir: ${bl.alasan}`}
                  >
                    Blokir: {bl.namaKamar}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Reservations & Settlement Actions (FR-18) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Daftar Reservasi Terbaru &amp; Pelunasan
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5">Kode</th>
                <th className="px-3 py-2.5">Tamu</th>
                <th className="px-3 py-2.5">Kamar</th>
                <th className="px-3 py-2.5">Tanggal</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Sisa Tagihan</th>
                <th className="px-3 py-2.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-6 text-center text-slate-500"
                  >
                    Belum ada data reservasi.
                  </td>
                </tr>
              ) : (
                data.recentBookings.map((b) => (
                  <tr key={b.idReservasi}>
                    <td className="px-3 py-2.5 font-bold text-slate-900">
                      {b.kodePesanan}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">
                        {b.namaTamu}
                      </div>
                      <div className="text-xs text-slate-500">
                        +{b.noWhatsapp}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{b.namaKamar}</td>
                    <td className="px-3 py-2.5 text-slate-700 tabular-nums">
                      {b.tanggalCheckIn} s/d {b.tanggalCheckOut}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={b.statusReservasi} />
                    </td>
                    <td className="px-3 py-2.5 font-semibold tabular-nums text-slate-900">
                      {formatRupiah(b.sisaTagihan)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {b.sisaTagihan > 0 &&
                          b.statusReservasi !== "DIBATALKAN" && (
                            <button
                              type="button"
                              disabled={busyId === b.idReservasi}
                              onClick={() => handleSettle(b.idReservasi)}
                              className="rounded bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Lunasi
                            </button>
                          )}
                        {b.statusReservasi === "DIKONFIRMASI" && (
                          <button
                            type="button"
                            disabled={busyId === b.idReservasi}
                            onClick={() =>
                              handleStatusChange(b.idReservasi, "CHECK_IN")
                            }
                            className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Check-In
                          </button>
                        )}
                        {b.statusReservasi === "CHECK_IN" && (
                          <button
                            type="button"
                            disabled={busyId === b.idReservasi}
                            onClick={() =>
                              handleStatusChange(b.idReservasi, "SELESAI")
                            }
                            className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Check-Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
