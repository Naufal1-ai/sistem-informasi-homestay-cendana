"use client";

import { FormEvent, useState } from "react";
import { FileSpreadsheet, FileText, Printer, Filter } from "lucide-react";
import type { ReportRow } from "@/services/report";
import { formatRupiah } from "@/components/public/RoomCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface ReportData {
  homestay: { nama: string; alamat: string };
  period: { startDate: string; endDate: string };
  summary: {
    totalTamu: number;
    totalTransaksi: number;
    occupancyRate: number;
    totalPendapatanBersih: number;
    totalSudahDibayar: number;
  };
  rows: ReportRow[];
}

export function AdminReportsClient({
  initialReport,
}: {
  initialReport: ReportData;
}) {
  const [report, setReport] = useState<ReportData>(initialReport);
  const [startDate, setStartDate] = useState(initialReport.period.startDate);
  const [endDate, setEndDate] = useState(initialReport.period.endDate);
  const [loading, setLoading] = useState(false);

  async function handleFilter(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/reports?start=${startDate}&end=${endDate}`
      );
      if (res.ok) {
        const next = (await res.json()) as ReportData;
        setReport(next);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Laporan Reservasi &amp; Pendapatan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Rekapitulasi transaksi terkonfirmasi/lunas (tidak menghitung
            reservasi dibatalkan).
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <a
            href={`/api/admin/reports/export?start=${startDate}&end=${endDate}&format=xlsx`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Ekspor Excel (.xlsx)
          </a>
          <a
            href={`/api/admin/reports/export?start=${startDate}&end=${endDate}&format=pdf`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-4 w-4" />
            Ekspor PDF
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Cetak
          </button>
        </div>
      </div>

      {/* Filter Periode */}
      <form
        onSubmit={handleFilter}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:hidden"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Filter className="h-4 w-4" />
          {loading ? "Memuat..." : "Terapkan Filter"}
        </button>
      </form>

      {/* Ringkasan Metrik */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Transaksi Terkonfirmasi
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {report.summary.totalTransaksi}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Tamu</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {report.summary.totalTamu}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Rata-Rata Okupansi
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
            {report.summary.occupancyRate}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Total Pendapatan Bersih
          </p>
          <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
            {formatRupiah(report.summary.totalPendapatanBersih)}
          </p>
        </div>
      </div>

      {/* Tabel Data */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5">Kode</th>
                <th className="px-3 py-2.5">Tamu</th>
                <th className="px-3 py-2.5">Kamar</th>
                <th className="px-3 py-2.5">Tanggal</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Total Harga</th>
                <th className="px-3 py-2.5">Dibayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-6 text-center text-slate-500"
                  >
                    Tidak ada transaksi pada periode {report.period.startDate}{" "}
                    s/d {report.period.endDate}.
                  </td>
                </tr>
              ) : (
                report.rows.map((r) => (
                  <tr key={r.kodePesanan}>
                    <td className="px-3 py-2.5 font-bold text-slate-900">
                      {r.kodePesanan}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{r.namaTamu}</td>
                    <td className="px-3 py-2.5 text-slate-700">{r.namaKamar}</td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {r.tanggalCheckIn} s/d {r.tanggalCheckOut} ({r.nights}m)
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={r.statusReservasi} />
                    </td>
                    <td className="px-3 py-2.5 font-semibold tabular-nums text-slate-900">
                      {formatRupiah(r.totalHarga)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-emerald-700">
                      {formatRupiah(r.totalDibayar)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
