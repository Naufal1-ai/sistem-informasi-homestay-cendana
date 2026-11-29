"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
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
  statusPembatalan: string;
  catatanAdmin: string | null;
  waktuPengajuan: string;
}

export function AdminCancellationsClient({
  initialItems,
}: {
  initialItems: CancellationItem[];
}) {
  const [items, setItems] = useState<CancellationItem[]>(initialItems);
  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  async function reload() {
    const res = await fetch("/api/admin/cancellations");
    if (res.ok) {
      const json = (await res.json()) as { items: CancellationItem[] };
      setItems(json.items);
    }
  }

  async function handleDecide(
    idPembatalan: number,
    action: "APPROVE" | "REJECT"
  ) {
    setMessage("");
    setError("");
    const catatanAdmin = reasons[idPembatalan] ?? "";

    if (action === "REJECT" && catatanAdmin.trim().length < 3) {
      setError("Alasan penolakan wajib diisi minimal 3 karakter.");
      return;
    }

    setBusyId(idPembatalan);
    try {
      const res = await fetch(
        `/api/admin/cancellations/${idPembatalan}/decide`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, catatanAdmin }),
        }
      );
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal memproses keputusan.");
        return;
      }
      setMessage(json.message ?? "Keputusan tersimpan.");
      await reload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Kelola Pengajuan Pembatalan
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Tinjau permohonan pembatalan dari tamu sebelum tanggal check-in.
          Persetujuan akan otomatis melepas kunci kamar.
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
          {items.map((item) => (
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
                  <strong>Dana Masuk:</strong> {formatRupiah(item.totalDibayar)}
                </p>
              </div>

              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                <strong>Alasan Tamu:</strong> {item.alasan}
              </div>

              {item.statusPembatalan === "DIAJUKAN" ? (
                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end">
                  <div className="flex-1">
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
                      placeholder="Catatan keputusan atau info refund manual..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.idPembatalan}
                      onClick={() => handleDecide(item.idPembatalan, "REJECT")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <XCircle className="h-4 w-4" />
                      Tolak Batal
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.idPembatalan}
                      onClick={() => handleDecide(item.idPembatalan, "APPROVE")}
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
          ))}
        </div>
      )}
    </div>
  );
}
