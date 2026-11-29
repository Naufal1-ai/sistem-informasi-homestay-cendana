"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Search, AlertCircle, ArrowRight } from "lucide-react";
import type { BookingDetailView } from "@/components/public/BookingDetailClient";
import { formatRupiah } from "@/components/public/RoomCard";

export function TrackBookingClient() {
  const [kode, setKode] = useState("");
  const [wa, setWa] = useState("");
  const [booking, setBooking] = useState<BookingDetailView | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBooking(null);
    setLoading(true);

    try {
      const qs = new URLSearchParams({
        kode: kode.trim(),
        wa: wa.trim(),
      });
      const res = await fetch(`/api/public/bookings/track?${qs.toString()}`);
      const data = (await res.json()) as {
        booking?: BookingDetailView;
        error?: string;
      };

      if (!res.ok || !data.booking) {
        setError(data.error ?? "Pesanan tidak ditemukan.");
        return;
      }

      setBooking(data.booking);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="track-kode"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kode Pesanan
            </label>
            <input
              id="track-kode"
              type="text"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="Contoh: HSC-2026-A1B2C3"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm uppercase text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
          <div>
            <label
              htmlFor="track-wa"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nomor WhatsApp Pemesan
            </label>
            <input
              id="track-wa"
              type="tel"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              placeholder="081234567890"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {loading ? "Mencari..." : "Lacak Status Pesanan"}
        </button>
      </form>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {booking && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs text-slate-500">Kode Pesanan</p>
              <h2 className="text-lg font-bold text-slate-900">
                {booking.kodePesanan}
              </h2>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {booking.statusReservasi}
            </span>
          </div>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Kamar</dt>
              <dd className="font-semibold text-slate-900">
                {booking.kamar.namaKamar}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Tanggal</dt>
              <dd className="text-slate-900">
                {booking.tanggalCheckIn} s/d {booking.tanggalCheckOut}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Total Biaya</dt>
              <dd className="font-semibold text-slate-900">
                {formatRupiah(booking.totalHarga)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Sisa Tagihan</dt>
              <dd className="font-bold text-emerald-700">
                {formatRupiah(booking.sisaTagihan)}
              </dd>
            </div>
          </dl>

          <Link
            href={`/reservasi/${booking.kodePesanan}`}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-700 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            Buka Detail &amp; Pembayaran DP
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
