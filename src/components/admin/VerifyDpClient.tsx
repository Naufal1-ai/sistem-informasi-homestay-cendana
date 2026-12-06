"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, AlertCircle, FileText } from "lucide-react";
import { formatRupiah } from "@/components/public/RoomCard";

export interface PendingDpItem {
  idReservasi: number;
  kodePesanan: string;
  tanggalCheckIn: string;
  tanggalCheckOut: string;
  totalHarga: number;
  totalDibayar: number;
  sisaTagihan: number;
  statusReservasi: string;
  tamu: { namaLengkap: string; noWhatsapp: string };
  kamar: { namaKamar: string; tipe: string };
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
}

export function VerifyDpClient({
  initialItems,
}: {
  initialItems: PendingDpItem[];
}) {
  const [items, setItems] = useState<PendingDpItem[]>(initialItems);
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>(
    {}
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    idPembayaran: number;
    kodePesanan: string;
    namaTamu: string;
    jumlah: number;
    action: "APPROVE" | "REJECT";
  } | null>(null);

  async function reloadQueue() {
    const res = await fetch("/api/admin/payments/pending");
    if (res.ok) {
      const json = (await res.json()) as { items: PendingDpItem[] };
      setItems(json.items);
    }
  }

  function requestConfirmation(
    item: PendingDpItem,
    idPembayaran: number,
    jumlah: number,
    action: "APPROVE" | "REJECT"
  ) {
    setError("");
    setMessage("");
    const catatanAdmin = rejectReasons[idPembayaran] ?? "";
    if (action === "REJECT" && catatanAdmin.trim().length < 3) {
      setError("Alasan penolakan wajib diisi minimal 3 karakter.");
      return;
    }
    setPendingConfirm({
      idPembayaran,
      kodePesanan: item.kodePesanan,
      namaTamu: item.tamu.namaLengkap,
      jumlah,
      action,
    });
  }

  async function handleAction(
    idPembayaran: number,
    action: "APPROVE" | "REJECT"
  ) {
    setError("");
    setMessage("");
    const catatanAdmin = rejectReasons[idPembayaran] ?? "";

    setBusyId(idPembayaran);
    try {
      const res = await fetch(`/api/admin/payments/${idPembayaran}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, catatanAdmin }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal memproses verifikasi.");
        return;
      }
      setMessage(json.message ?? "Verifikasi berhasil.");
      setPendingConfirm(null);
      await reloadQueue();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Verifikasi Pembayaran DP
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Periksa bukti transfer DP dari tamu dan cocokkan dengan mutasi
          rekening sebelum mengonfirmasi reservasi.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Tidak ada pembayaran DP yang menunggu verifikasi saat ini.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const pendingPayment = item.pembayaran.find(
              (p) => p.statusPembayaran === "MENUNGGU_VERIFIKASI"
            );
            if (!pendingPayment) return null;
            const isPdf = pendingPayment.buktiBayar
              ?.toLowerCase()
              .endsWith(".pdf");

            return (
              <div
                key={item.idReservasi}
                className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2"
              >
                {/* Pratinjau Bukti Bayar */}
                <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {pendingPayment.buktiBayar ? (
                    isPdf ? (
                      <a
                        href={pendingPayment.buktiBayar}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-sm"
                      >
                        <FileText className="h-5 w-5" />
                        Buka Dokumen Bukti Transfer (PDF)
                      </a>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={pendingPayment.buktiBayar}
                        alt={`Bukti DP ${item.kodePesanan}`}
                        className="max-h-72 rounded-lg object-contain"
                      />
                    )
                  ) : (
                    <span className="text-xs text-slate-400">
                      Tidak ada lampiran bukti.
                    </span>
                  )}
                </div>

                {/* Detail & Aksi */}
                <div className="flex flex-col justify-between space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-slate-900">
                        {item.kodePesanan}
                      </span>
                      <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-800">
                        {pendingPayment.metode}
                      </span>
                    </div>
                    <p className="text-slate-700">
                      <strong>Tamu:</strong> {item.tamu.namaLengkap} (+
                      {item.tamu.noWhatsapp})
                    </p>
                    <p className="text-slate-700">
                      <strong>Kamar:</strong> {item.kamar.namaKamar} (
                      {item.tanggalCheckIn} s/d {item.tanggalCheckOut})
                    </p>
                    <p className="text-slate-700">
                      <strong>Total Tagihan:</strong>{" "}
                      {formatRupiah(item.totalHarga)} ·{" "}
                      <strong>Nominal DP Dibayar:</strong>{" "}
                      <span className="text-emerald-700 font-bold">
                        {formatRupiah(pendingPayment.jumlah)}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div>
                      <label
                        htmlFor={`reject-${pendingPayment.idPembayaran}`}
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        Alasan Penolakan (wajib jika menolak bukti)
                      </label>
                      <input
                        id={`reject-${pendingPayment.idPembayaran}`}
                        type="text"
                        value={rejectReasons[pendingPayment.idPembayaran] ?? ""}
                        onChange={(e) =>
                          setRejectReasons((prev) => ({
                            ...prev,
                            [pendingPayment.idPembayaran]: e.target.value,
                          }))
                        }
                        placeholder="Misal: Foto buram / nominal transfer tidak sesuai"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={busyId === pendingPayment.idPembayaran}
                        onClick={() =>
                          requestConfirmation(
                            item,
                            pendingPayment.idPembayaran,
                            pendingPayment.jumlah,
                            "REJECT"
                          )
                        }
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Tolak DP
                      </button>
                      <button
                        type="button"
                        disabled={busyId === pendingPayment.idPembayaran}
                        onClick={() =>
                          requestConfirmation(
                            item,
                            pendingPayment.idPembayaran,
                            pendingPayment.jumlah,
                            "APPROVE"
                          )
                        }
                        className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Konfirmasi DP Valid
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Konfirmasi 2 Langkah */}
      {pendingConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              {pendingConfirm.action === "APPROVE"
                ? "Konfirmasi 2 Langkah: Terima Pembayaran DP"
                : "Konfirmasi 2 Langkah: Tolak Bukti DP"}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {pendingConfirm.action === "APPROVE"
                ? `Pastikan dana sebesar ${formatRupiah(pendingConfirm.jumlah)} untuk pesanan ${pendingConfirm.kodePesanan} (${pendingConfirm.namaTamu}) sudah masuk ke mutasi rekening.`
                : `Pesanan ${pendingConfirm.kodePesanan} (${pendingConfirm.namaTamu}) akan dikembalikan ke status DP_DITOLAK dan tamu diminta mengunggah ulang bukti.`}
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={busyId === pendingConfirm.idPembayaran}
                onClick={() => setPendingConfirm(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busyId === pendingConfirm.idPembayaran}
                onClick={() =>
                  handleAction(
                    pendingConfirm.idPembayaran,
                    pendingConfirm.action
                  )
                }
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                  pendingConfirm.action === "APPROVE"
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : "bg-rose-700 hover:bg-rose-800"
                }`}
              >
                {busyId === pendingConfirm.idPembayaran
                  ? "Memproses..."
                  : "Ya, Lanjutkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
