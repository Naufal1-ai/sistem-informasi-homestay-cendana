"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Upload,
  CheckCircle2,
  AlertCircle,
  CreditCard,
} from "lucide-react";
import { formatRupiah } from "@/components/public/RoomCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface BookingDetailView {
  idReservasi: number;
  kodePesanan: string;
  tanggalCheckIn: string;
  tanggalCheckOut: string;
  nights: number;
  jumlahTamu: number;
  totalHarga: number;
  minimalDp: number;
  totalDibayar: number;
  sisaTagihan: number;
  statusReservasi: string;
  batasBayarDp: string;
  tamu: {
    namaLengkap: string;
    noWhatsapp: string;
    email: string | null;
  };
  kamar: {
    namaKamar: string;
    tipe: string;
    harga: number;
  };
  pembayaran: {
    idPembayaran: number;
    jenisPembayaran: string;
    jumlah: number;
    metode: string;
    buktiBayar: string | null;
    statusPembayaran: string;
    catatanAdmin: string | null;
    waktuBayar: string;
  }[];
  paymentInfo?: {
    namaBank: string;
    noRekening: string;
    atasNamaRekening: string;
    qrisUrl: string | null;
  };
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function BookingDetailClient({
  booking,
}: {
  booking: BookingDetailView;
}) {
  const router = useRouter();
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, new Date(booking.batasBayarDp).getTime() - Date.now())
  );
  const [metode, setMetode] = useState("Transfer Bank");
  const [file, setFile] = useState<File | null>(null);
  const [cancelWa, setCancelWa] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [namaPemilikRekening, setNamaPemilikRekening] = useState("");
  const [namaBank, setNamaBank] = useState("");
  const [nomorRekening, setNomorRekening] = useState("");
  const [confirmCancelStep, setConfirmCancelStep] = useState(false);
  const [cancelMsg, setCancelMsg] = useState("");
  const [cancelErr, setCancelErr] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (booking.statusReservasi !== "MENUNGGU_DP") return;
    const timer = setInterval(() => {
      setRemainingMs(
        Math.max(0, new Date(booking.batasBayarDp).getTime() - Date.now())
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [booking.batasBayarDp, booking.statusReservasi]);

  const canUploadDp =
    booking.statusReservasi === "MENUNGGU_DP" ||
    booking.statusReservasi === "DP_DITOLAK";

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Pilih file bukti transfer terlebih dahulu.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("metode", metode);
      fd.append("jumlah", String(booking.minimalDp));

      const res = await fetch(
        `/api/public/bookings/${booking.kodePesanan}/upload-dp`,
        {
          method: "POST",
          body: fd,
        }
      );

      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mengunggah bukti pembayaran.");
        return;
      }

      setSuccess(
        data.message ??
          "Bukti pembayaran berhasil diunggah. Menunggu verifikasi Admin."
      );
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi saat mengunggah berkas.");
    } finally {
      setUploading(false);
    }
  }

  async function handleCancelRequest(e: FormEvent) {
    e.preventDefault();
    setCancelMsg("");
    setCancelErr("");
    if (!confirmCancelStep) {
      setConfirmCancelStep(true);
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(
        `/api/public/bookings/${booking.kodePesanan}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            noWhatsapp: cancelWa,
            alasan: cancelReason,
            namaPemilikRekening,
            namaBank,
            nomorRekening,
          }),
        }
      );
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setCancelErr(data.error ?? "Gagal mengajukan pembatalan.");
        setConfirmCancelStep(false);
        return;
      }
      setCancelMsg(data.message ?? "Pengajuan pembatalan terkirim.");
      setConfirmCancelStep(false);
      router.refresh();
    } catch {
      setCancelErr("Terjadi gangguan koneksi.");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Kode & Status */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Kode Pesanan</p>
            <h1 className="text-2xl font-bold tracking-wide text-slate-900">
              {booking.kodePesanan}
            </h1>
          </div>
          <StatusBadge status={booking.statusReservasi} />
        </div>

        {booking.statusReservasi === "MENUNGGU_DP" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2.5 text-amber-900">
              <Clock className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-xs font-semibold">
                  Batas Waktu Pembayaran DP (Kunci Kamar 5 Jam)
                </p>
                <p className="text-xs text-amber-800">
                  Unggah bukti bayar sebelum timer habis agar pesanan tidak
                  batal otomatis.
                </p>
              </div>
            </div>
            <span className="font-mono text-xl font-bold tabular-nums text-amber-900">
              {formatCountdown(remainingMs)}
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Rincian Pesanan */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Rincian Reservasi
          </h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Nama Tamu</dt>
              <dd className="font-semibold text-slate-900">
                {booking.tamu.namaLengkap}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">No. WhatsApp</dt>
              <dd className="font-medium text-slate-900">
                +{booking.tamu.noWhatsapp}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Kamar</dt>
              <dd className="font-semibold text-slate-900">
                {booking.kamar.namaKamar} ({booking.kamar.tipe})
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Tanggal Menginap</dt>
              <dd className="font-medium text-slate-900">
                {booking.tanggalCheckIn} s/d {booking.tanggalCheckOut} (
                {booking.nights} malam)
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5">
              <dt className="text-slate-600">Total Biaya Sewa</dt>
              <dd className="font-bold text-slate-900">
                {formatRupiah(booking.totalHarga)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-emerald-700 font-medium">Minimal DP (50%)</dt>
              <dd className="font-bold text-emerald-700">
                {formatRupiah(booking.minimalDp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Sisa Tagihan</dt>
              <dd className="font-semibold text-slate-900">
                {formatRupiah(booking.sisaTagihan)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Instruksi Transfer & Form Upload DP */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CreditCard className="h-5 w-5 text-emerald-700" />
            Pembayaran DP &amp; Unggah Bukti Transfer
          </h2>

          <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 sm:flex-row sm:items-center">
            <div>
              <p className="font-bold text-slate-900">
                Rekening Resmi Homestay Cendana:
              </p>
              <p className="mt-1">
                {booking.paymentInfo?.namaBank ?? "Bank Nagari / BRI"}:{" "}
                {booking.paymentInfo?.noRekening ?? "1234-01-009876-50-1"}
              </p>
              <p>
                Atas Nama:{" "}
                {booking.paymentInfo?.atasNamaRekening ??
                  "Pemilik Homestay Cendana Sawahlunto"}
              </p>
              <p className="mt-1.5 font-semibold text-emerald-800">
                Nominal DP Wajib: {formatRupiah(booking.minimalDp)}
              </p>
            </div>
            {booking.paymentInfo?.qrisUrl && (
              <div className="shrink-0 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={booking.paymentInfo.qrisUrl}
                  alt="QRIS Statis Homestay Cendana"
                  className="mx-auto h-28 w-28 rounded-lg border border-slate-200 bg-white object-contain p-1.5"
                />
                <span className="mt-1 block text-[11px] font-medium text-slate-600">
                  Scan QRIS Statis
                </span>
              </div>
            )}
          </div>

          {success && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {canUploadDp ? (
            <form onSubmit={handleUpload} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="dp-metode"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Metode Pembayaran
                </label>
                <select
                  id="dp-metode"
                  value={metode}
                  onChange={(e) => setMetode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="QRIS">QRIS</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="dp-file"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Unggah Bukti Transfer (JPG, PNG, atau PDF · Maks. 2 MB)
                </label>
                <input
                  id="dp-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-700"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <Upload className="h-4 w-4" />
                {uploading ? "Mengunggah..." : "Kirim Bukti Pembayaran"}
              </button>
            </form>
          ) : (
            <p className="mt-4 text-xs text-slate-600">
              Status saat ini: <strong>{booking.statusReservasi}</strong>.{" "}
              {booking.statusReservasi === "MENUNGGU_VERIFIKASI"
                ? "Admin akan segera memverifikasi bukti pembayaran Anda."
                : ""}
            </p>
          )}
        </div>
      </div>

      {/* Form Pengajuan Pembatalan Tamu (FR-20) */}
      {booking.statusReservasi === "DIKONFIRMASI" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Ajukan Pembatalan Reservasi
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Hanya berlaku sebelum tanggal check-in. Persetujuan dan kebijakan
            pengembalian dana (refund) ditinjau oleh Admin Homestay Cendana.
          </p>

          {cancelMsg && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              {cancelMsg}
            </div>
          )}
          {cancelErr && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {cancelErr}
            </div>
          )}

          <form onSubmit={handleCancelRequest} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="tel"
                value={cancelWa}
                onChange={(e) => setCancelWa(e.target.value)}
                placeholder="Verifikasi No. WhatsApp"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                required
              />
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Alasan pembatalan (min. 5 karakter)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                required
              />
            </div>

            {booking.totalDibayar > 0 && (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-700">
                  Informasi Rekening Pengembalian DP
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={namaPemilikRekening}
                    onChange={(e) => setNamaPemilikRekening(e.target.value)}
                    placeholder="Nama Pemilik Rekening"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    required
                  />
                  <input
                    type="text"
                    value={namaBank}
                    onChange={(e) => setNamaBank(e.target.value)}
                    placeholder="Nama Bank / E-Wallet (BRI/BCA/DANA)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    required
                  />
                  <input
                    type="text"
                    value={nomorRekening}
                    onChange={(e) => setNomorRekening(e.target.value)}
                    placeholder="Nomor Rekening"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    required
                  />
                </div>
              </div>
            )}

            {confirmCancelStep ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                <span>
                  Konfirmasi Langkah 2: Yakin ingin mengajukan pembatalan untuk{" "}
                  <strong>{booking.kodePesanan}</strong>?
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => setConfirmCancelStep(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={cancelling}
                    className="rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                  >
                    {cancelling ? "Mengirim..." : "Ya, Ajukan Pembatalan"}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="submit"
                disabled={cancelling}
                className="rounded-lg border border-rose-700 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                Ajukan Pembatalan
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
