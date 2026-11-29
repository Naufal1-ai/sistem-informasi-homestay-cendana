"use client";

import { FormEvent, useState } from "react";
import { CalendarPlus, Lock, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import type { AdminRoomItem } from "@/components/admin/AdminRoomsClient";

export interface BlockItem {
  idBlokir: number;
  idKamar: number;
  namaKamar: string;
  tipeKamar: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  alasan: string;
  dibuatOleh: string;
}

export function ManualAndBlockClient({
  rooms,
  initialBlocks,
}: {
  rooms: AdminRoomItem[];
  initialBlocks: BlockItem[];
}) {
  const activeRooms = rooms.filter((r) => r.statusAktif);
  const [blocks, setBlocks] = useState<BlockItem[]>(initialBlocks);

  // Manual Booking state
  const [mRoom, setMRoom] = useState<number>(activeRooms[0]?.idKamar ?? 0);
  const [mCheckIn, setMCheckIn] = useState("");
  const [mCheckOut, setMCheckOut] = useState("");
  const [mGuests, setMGuests] = useState(2);
  const [mNama, setMNama] = useState("");
  const [mWa, setMWa] = useState("");
  const [mSumber, setMSumber] = useState("WHATSAPP");
  const [mStatus, setMStatus] = useState("DIKONFIRMASI");
  const [mCatatan, setMCatatan] = useState("");

  // Block Dates state
  const [bRoom, setBRoom] = useState<number>(activeRooms[0]?.idKamar ?? 0);
  const [bStart, setBStart] = useState("");
  const [bEnd, setBEnd] = useState("");
  const [bAlasan, setBAlasan] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function reloadBlocks() {
    const res = await fetch("/api/admin/blocks");
    if (res.ok) {
      const json = (await res.json()) as { blocks: BlockItem[] };
      setBlocks(json.blocks);
    }
  }

  async function handleManualBooking(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/manual-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idKamar: mRoom,
          checkIn: mCheckIn,
          checkOut: mCheckOut,
          jumlahTamu: mGuests,
          namaLengkap: mNama,
          noWhatsapp: mWa,
          sumberReservasi: mSumber,
          statusAwal: mStatus,
          catatan: mCatatan,
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal membuat reservasi manual.");
        return;
      }
      setMessage(json.message ?? "Reservasi manual berhasil disimpan.");
      setMNama("");
      setMWa("");
      setMCatatan("");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateBlock(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idKamar: bRoom,
          tanggalMulai: bStart,
          tanggalSelesai: bEnd,
          alasan: bAlasan,
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal memblokir tanggal.");
        return;
      }
      setMessage(json.message ?? "Tanggal kamar berhasil diblokir.");
      setBAlasan("");
      await reloadBlocks();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteBlock(idBlokir: number) {
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/blocks/${idBlokir}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal membuka blokir.");
        return;
      }
      setMessage(json.message ?? "Blokir tanggal dibuka kembali.");
      await reloadBlocks();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Reservasi Manual &amp; Blokir Tanggal Kamar
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Input pesanan dari WhatsApp/OTA/Walk-in atau blokir tanggal
          pemeliharaan dengan validasi anti bentrok jadwal.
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Reservasi Manual (FR-22) */}
        <form
          onSubmit={handleManualBooking}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarPlus className="h-5 w-5 text-emerald-700" />
            Input Reservasi Manual (WA / OTA / Walk-in)
          </h3>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kamar
            </label>
            <select
              value={mRoom}
              onChange={(e) => setMRoom(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              required
            >
              {activeRooms.map((r) => (
                <option key={r.idKamar} value={r.idKamar}>
                  {r.namaKamar} ({r.tipe})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Check-In
              </label>
              <input
                type="date"
                value={mCheckIn}
                onChange={(e) => setMCheckIn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Check-Out
              </label>
              <input
                type="date"
                value={mCheckOut}
                onChange={(e) => setMCheckOut(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tamu
              </label>
              <input
                type="number"
                min={1}
                value={mGuests}
                onChange={(e) => setMGuests(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap Tamu
              </label>
              <input
                type="text"
                value={mNama}
                onChange={(e) => setMNama(e.target.value)}
                placeholder="Nama pemesan"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nomor WhatsApp
              </label>
              <input
                type="tel"
                value={mWa}
                onChange={(e) => setMWa(e.target.value)}
                placeholder="081234567890"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Saluran Sumber
              </label>
              <select
                value={mSumber}
                onChange={(e) => setMSumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="WHATSAPP">WhatsApp</option>
                <option value="WALK_IN">Walk-In</option>
                <option value="TELEPON">Telepon</option>
                <option value="TRAVELOKA">Traveloka</option>
                <option value="TIKET_COM">Tiket.com</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Status Awal
              </label>
              <select
                value={mStatus}
                onChange={(e) => setMStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="DIKONFIRMASI">Dikonfirmasi (Langsung Kunci)</option>
                <option value="MENUNGGU_DP">Menunggu DP (5 Jam)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Catatan
            </label>
            <input
              type="text"
              value={mCatatan}
              onChange={(e) => setMCatatan(e.target.value)}
              placeholder="Catatan tambahan (opsional)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            Simpan Reservasi Manual
          </button>
        </form>

        {/* Form Blokir Tanggal (FR-23, FR-24) */}
        <div className="space-y-6">
          <form
            onSubmit={handleCreateBlock}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Lock className="h-5 w-5 text-rose-700" />
              Blokir Tanggal Kamar (Maintenance / Pribadi)
            </h3>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pilih Kamar
              </label>
              <select
                value={bRoom}
                onChange={(e) => setBRoom(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                required
              >
                {activeRooms.map((r) => (
                  <option key={r.idKamar} value={r.idKamar}>
                    {r.namaKamar} ({r.tipe})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={bStart}
                  onChange={(e) => setBStart(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={bEnd}
                  onChange={(e) => setBEnd(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Alasan Blokir
              </label>
              <input
                type="text"
                value={bAlasan}
                onChange={(e) => setBAlasan(e.target.value)}
                placeholder="Misal: Perbaikan AC / pengecatan kamar"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg border border-rose-700 bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
            >
              Blokir Tanggal Kamar
            </button>
          </form>

          {/* Daftar Blokir Aktif */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-900">
              Daftar Blokir Tanggal Aktif
            </h3>
            {blocks.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada blokir tanggal kamar.
              </p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {blocks.map((bl) => (
                  <li
                    key={bl.idBlokir}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {bl.namaKamar} ({bl.tanggalMulai} s/d{" "}
                        {bl.tanggalSelesai})
                      </p>
                      <p className="text-slate-600">{bl.alasan}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteBlock(bl.idBlokir)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Buka
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
