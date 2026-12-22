"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Calendar, ShieldCheck } from "lucide-react";
import type { RoomSummary } from "@/services/availability";
import { formatRupiah } from "@/components/public/RoomCard";

interface BookingFormClientProps {
  rooms: RoomSummary[];
  initialRoomId?: number;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
}

function defaultDates() {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  return {
    today: fmt(today),
    tomorrow: fmt(tomorrow),
  };
}

export function BookingFormClient({
  rooms,
  initialRoomId,
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
}: BookingFormClientProps) {
  const router = useRouter();
  const defs = defaultDates();

  const [idKamar, setIdKamar] = useState<number>(
    initialRoomId ?? rooms[0]?.idKamar ?? 0
  );
  const [checkIn, setCheckIn] = useState(initialCheckIn ?? defs.today);
  const [checkOut, setCheckOut] = useState(initialCheckOut ?? defs.tomorrow);
  const [jumlahTamu, setJumlahTamu] = useState(initialGuests);
  const [namaLengkap, setNamaLengkap] = useState("");
  const [noWhatsapp, setNoWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.idKamar === idKamar),
    [rooms, idKamar]
  );

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const ms =
      new Date(`${checkOut}T00:00:00Z`).getTime() -
      new Date(`${checkIn}T00:00:00Z`).getTime();
    return Math.max(0, Math.round(ms / (24 * 60 * 60 * 1000)));
  }, [checkIn, checkOut]);

  const totalHarga = selectedRoom ? selectedRoom.harga * nights : 0;
  const minimalDp = Math.round(totalHarga * 0.5);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (nights <= 0) {
      setError("Tanggal check-out harus setelah check-in.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idKamar,
          checkIn,
          checkOut,
          jumlahTamu,
          namaLengkap,
          noWhatsapp,
          email,
          catatan,
        }),
      });

      const data = (await res.json()) as {
        kodePesanan?: string;
        error?: string;
      };

      if (!res.ok || !data.kodePesanan) {
        setError(data.error ?? "Gagal membuat reservasi.");
        return;
      }

      router.push(`/reservasi/${data.kodePesanan}`);
    } catch {
      setError("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
      >
        <h2 className="text-lg font-bold text-slate-900">
          Formulir Pemesanan Kamar (Guest Checkout)
        </h2>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="booking-room"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Pilih Kamar
          </label>
          <select
            id="booking-room"
            value={idKamar}
            onChange={(e) => setIdKamar(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            required
          >
            {rooms.map((r) => (
              <option key={r.idKamar} value={r.idKamar}>
                {r.namaKamar} ({r.tipe}) — {formatRupiah(r.harga)}/malam (Maks{" "}
                {r.kapasitas} tamu)
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="booking-checkin"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Check-In
            </label>
            <input
              id="booking-checkin"
              type="date"
              min={defs.today}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
          <div>
            <label
              htmlFor="booking-checkout"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Check-Out
            </label>
            <input
              id="booking-checkout"
              type="date"
              min={checkIn || defs.tomorrow}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
          <div>
            <label
              htmlFor="booking-guests"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Jumlah Tamu
            </label>
            <input
              id="booking-guests"
              type="number"
              min={1}
              max={selectedRoom?.kapasitas ?? 10}
              value={jumlahTamu}
              onChange={(e) => setJumlahTamu(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="booking-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nama Lengkap Tamu
            </label>
            <input
              id="booking-name"
              type="text"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
          <div>
            <label
              htmlFor="booking-wa"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nomor WhatsApp Aktif
            </label>
            <input
              id="booking-wa"
              type="tel"
              value={noWhatsapp}
              onChange={(e) => setNoWhatsapp(e.target.value)}
              placeholder="081234567890"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Email (Wajib untuk bukti &amp; notifikasi)
          </label>
          <input
            id="booking-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="budi@example.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="booking-notes"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Catatan / Permintaan Khusus{" "}
            <span className="text-slate-400">(Opsional)</span>
          </label>
          <textarea
            id="booking-notes"
            rows={3}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Misal: perkiraan tiba pukul 16.00 WIB"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? "Memproses Reservasi..." : "Kunci Kamar & Buat Pesanan"}
        </button>
      </form>

      {/* Ringkasan Biaya */}
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">
          Ringkasan Biaya
        </h3>
        {selectedRoom ? (
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Kamar</span>
              <span className="font-semibold text-slate-900">
                {selectedRoom.namaKamar}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Durasi
              </span>
              <span className="font-semibold text-slate-900">
                {nights} Malam
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tarif / malam</span>
              <span>{formatRupiah(selectedRoom.harga)}</span>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <div className="flex justify-between font-bold text-slate-900">
                <span>Total Biaya Sewa</span>
                <span>{formatRupiah(totalHarga)}</span>
              </div>
              <div className="mt-2 flex justify-between text-emerald-700">
                <span className="font-medium">Minimal DP (50%)</span>
                <span className="font-bold">{formatRupiah(minimalDp)}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            Pilih kamar terlebih dahulu.
          </p>
        )}

        <div className="mt-5 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Setelah klik tombol pesan, kamar langsung dikunci untuk Anda selama{" "}
            <strong>5 jam</strong> agar tidak dipesan orang lain.
          </span>
        </div>
      </aside>
    </div>
  );
}
