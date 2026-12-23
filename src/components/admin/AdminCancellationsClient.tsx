"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  ImagePlus,
  ExternalLink,
} from "lucide-react";
import { formatRupiah } from "@/components/public/RoomCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface CancellationItem {
  idPembatalan: number;
  idReservasi: number;
  kodePesanan: string;
  namaTamu: string;
  noWhatsapp: string;
  namaKamar: string;
  tanggalCheckIn: string;
  tanggalCheckOut: string;
  totalDibayar: number;
  alasan: string;
  rekeningRefund: string | null;
  nominalRefund: number;
  statusRefund: string | null;
  buktiRefund?: string | null;
  statusPembatalan: string;
  catatanAdmin: string | null;
  waktuPengajuan: string;
}

type RefundStatusOption =
  | "SUDAH_DIKEMBALIKAN"
  | "MENUNGGU_REFUND"
  | "TIDAK_PERLU_REFUND";

export function AdminCancellationsClient({
  initialItems,
}: {
  initialItems: CancellationItem[];
}) {
  const [items, setItems] = useState<CancellationItem[]>(initialItems);
  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [refundStatuses, setRefundStatuses] = useState<
    Record<number, RefundStatusOption>
  >({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    item: CancellationItem;
    action: "APPROVE" | "REJECT";
  } | null>(null);

  async function reload() {
    const res = await fetch("/api/admin/cancellations");
    if (res.ok) {
      const json = (await res.json()) as { items: CancellationItem[] };
      setItems(json.items);
    }
  }

  function requestConfirmation(
    item: CancellationItem,
    action: "APPROVE" | "REJECT"
  ) {
    setMessage("");
    setError("");
    const catatanAdmin = reasons[item.idPembatalan] ?? "";
    if (action === "REJECT" && catatanAdmin.trim().length < 3) {
      setError("Alasan penolakan wajib diisi minimal 3 karakter.");
      return;
    }
    setPendingConfirm({ item, action });
  }

  async function handleUploadRefundProof(
    idPembatalan: number,
    file: File | undefined
  ) {
    if (!file) return;
    setMessage("");
    setError("");
    setBusyId(idPembatalan);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(
        `/api/admin/cancellations/${idPembatalan}/refund-proof`,
        {
          method: "POST",
          body: fd,
        }
      );
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal mengunggah bukti refund.");
        return;
      }
      setMessage(json.message ?? "Bukti refund berhasil diunggah.");
      await reload();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDecide(
    item: CancellationItem,
    action: "APPROVE" | "REJECT"
  ) {
    setMessage("");
    setError("");
    const catatanAdmin = reasons[item.idPembatalan] ?? "";
    const statusRefund =
      refundStatuses[item.idPembatalan] ??
      (item.totalDibayar > 0 ? "SUDAH_DIKEMBALIKAN" : "TIDAK_PERLU_REFUND");

    setBusyId(item.idPembatalan);
    try {
      const res = await fetch(
        `/api/admin/cancellations/${item.idPembatalan}/decide`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, catatanAdmin, statusRefund }),
        }
      );
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal memproses keputusan.");
        return;
      }
      setMessage(json.message ?? "Keputusan tersimpan.");
      setPendingConfirm(null);
      await reload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Kelola Pengajuan Pembatalan &amp; Refund DP
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Tinjau permohonan pembatalan dari tamu sebelum tanggal check-in,
          verifikasi pengembalian DP (refund), dan konfirmasi dalam 2 langkah.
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
          Belum ada pengajuan pembatalan dari tamu.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const selectedRefund =
              refundStatuses[item.idPembatalan] ??
              (item.totalDibayar > 0
                ? "SUDAH_DIKEMBALIKAN"
                : "TIDAK_PERLU_REFUND");

            return (
              <div
                key={item.idPembatalan}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-base font-bold text-slate-900">
                      {item.kodePesanan}
                    </span>{" "}
                    <span className="text-sm text-slate-600">
                      — {item.namaTamu} (+{item.noWhatsapp})
                    </span>
                  </div>
                  <StatusBadge
                    status={
                      item.statusPembatalan === "DIAJUKAN"
                        ? "DIAJUKAN_BATAL"
                        : item.statusPembatalan === "DISETUJUI"
                          ? "DIBATALKAN"
                          : "DIKONFIRMASI"
                    }
                  />
                </div>

                <div className="mt-3 grid gap-2 text-xs text-slate-700 sm:grid-cols-3">
                  <p>
                    <strong>Kamar:</strong> {item.namaKamar}
                  </p>
                  <p>
                    <strong>Tanggal:</strong> {item.tanggalCheckIn} s/d{" "}
                    {item.tanggalCheckOut}
                  </p>
                  <p className="tabular-nums">
                    <strong>Dana Masuk / DP:</strong>{" "}
                    {formatRupiah(item.totalDibayar)}
                  </p>
                </div>

                <div className="mt-3 space-y-1.5 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                  <p>
                    <strong>Alasan Tamu:</strong> {item.alasan}
                  </p>
                  {item.rekeningRefund && (
                    <p>
                      <strong>Rekening Refund Tamu:</strong>{" "}
                      {item.rekeningRefund}
                    </p>
                  )}
                  {item.statusRefund && (
                    <p>
                      <strong>Status Refund:</strong> {item.statusRefund}
                    </p>
                  )}
                  {item.buktiRefund && (
                    <p className="pt-1">
                      <a
                        href={item.buktiRefund}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                      >
                        Lihat Bukti Transfer Refund
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </p>
                  )}
                </div>

                {item.statusPembatalan === "DIAJUKAN" ? (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs">
                      <span className="text-slate-600">
                        Bukti Foto Transfer Refund{" "}
                        <span className="text-slate-400">(Opsional)</span>
                      </span>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-emerald-700 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {item.buktiRefund
                          ? "Ganti Bukti Refund"
                          : "Unggah Bukti Refund"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,application/pdf"
                          disabled={busyId === item.idPembatalan}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            void handleUploadRefundProof(
                              item.idPembatalan,
                              file
                            );
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Status Pengembalian DP (jika disetujui)
                        </label>
                        <select
                          value={selectedRefund}
                          onChange={(e) =>
                            setRefundStatuses((prev) => ({
                              ...prev,
                              [item.idPembatalan]: e.target
                                .value as RefundStatusOption,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                        >
                          <option value="SUDAH_DIKEMBALIKAN">
                            Sudah Ditransfer Kembali (Refund Selesai)
                          </option>
                          <option value="MENUNGGU_REFUND">
                            Menunggu Proses Refund
                          </option>
                          <option value="TIDAK_PERLU_REFUND">
                            Tidak Perlu Refund / Hangus
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Catatan Admin (wajib jika menolak)
                        </label>
                        <input
                          type="text"
                          value={reasons[item.idPembatalan] ?? ""}
                          onChange={(e) =>
                            setReasons((prev) => ({
                              ...prev,
                              [item.idPembatalan]: e.target.value,
                            }))
                          }
                          placeholder="Catatan keputusan atau bukti transfer refund..."
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        disabled={busyId === item.idPembatalan}
                        onClick={() => requestConfirmation(item, "REJECT")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <XCircle className="h-4 w-4" />
                        Tolak Batal
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.idPembatalan}
                        onClick={() => requestConfirmation(item, "APPROVE")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Setujui &amp; Lepas Kamar
                      </button>
                    </div>
                  </div>
                ) : (
                  item.catatanAdmin && (
                    <p className="mt-3 text-xs text-slate-500">
                      Catatan Keputusan: {item.catatanAdmin}
                    </p>
                  )
                )}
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
                ? "Konfirmasi 2 Langkah: Setujui Pembatalan"
                : "Konfirmasi 2 Langkah: Tolak Pembatalan"}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {pendingConfirm.action === "APPROVE"
                ? `Pesanan ${pendingConfirm.item.kodePesanan} (${pendingConfirm.item.namaTamu}) akan dibatalkan dan jadwal kamar dilepas. Dana masuk: ${formatRupiah(pendingConfirm.item.totalDibayar)}.`
                : `Pengajuan pembatalan ${pendingConfirm.item.kodePesanan} akan ditolak dan reservasi tetap aktif (DIKONFIRMASI).`}
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={busyId === pendingConfirm.item.idPembatalan}
                onClick={() => setPendingConfirm(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busyId === pendingConfirm.item.idPembatalan}
                onClick={() =>
                  handleDecide(pendingConfirm.item, pendingConfirm.action)
                }
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                  pendingConfirm.action === "APPROVE"
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : "bg-rose-700 hover:bg-rose-800"
                }`}
              >
                {busyId === pendingConfirm.item.idPembatalan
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
