"use client";

import { FormEvent, useState } from "react";
import {
  Plus,
  Edit3,
  Power,
  CheckCircle2,
  AlertCircle,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { formatRupiah } from "@/components/public/RoomCard";

export interface RoomPhotoItem {
  idFoto: number;
  url: string;
  keterangan: string | null;
}

export interface AdminRoomItem {
  idKamar: number;
  namaKamar: string;
  tipe: string;
  kapasitas: number;
  harga: number;
  deskripsi: string;
  statusAktif: boolean;
  totalReservasi: number;
  fasilitasIds: number[];
  fasilitasNames: string[];
  foto?: RoomPhotoItem[];
}

export interface FacilityItem {
  idFasilitas: number;
  namaFasilitas: string;
  ikon: string;
}

export function AdminRoomsClient({
  initialRooms,
  facilities,
}: {
  initialRooms: AdminRoomItem[];
  facilities: FacilityItem[];
}) {
  const [rooms, setRooms] = useState<AdminRoomItem[]>(initialRooms);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [namaKamar, setNamaKamar] = useState("");
  const [tipe, setTipe] = useState("AC");
  const [kapasitas, setKapasitas] = useState(2);
  const [harga, setHarga] = useState(250000);
  const [deskripsi, setDeskripsi] = useState("");
  const [selectedFasilitas, setSelectedFasilitas] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function reloadRooms() {
    const res = await fetch("/api/admin/rooms");
    if (res.ok) {
      const json = (await res.json()) as { rooms: AdminRoomItem[] };
      setRooms(json.rooms);
    }
  }

  function resetForm() {
    setEditingId(null);
    setNamaKamar("");
    setTipe("AC");
    setKapasitas(2);
    setHarga(250000);
    setDeskripsi("");
    setSelectedFasilitas([]);
  }

  function startEdit(r: AdminRoomItem) {
    setEditingId(r.idKamar);
    setNamaKamar(r.namaKamar);
    setTipe(r.tipe);
    setKapasitas(r.kapasitas);
    setHarga(r.harga);
    setDeskripsi(r.deskripsi);
    setSelectedFasilitas(r.fasilitasIds);
    setMessage("");
    setError("");
  }

  function toggleFacility(id: number) {
    setSelectedFasilitas((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);

    try {
      const url = editingId
        ? `/api/admin/rooms/${editingId}`
        : "/api/admin/rooms";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaKamar,
          tipe,
          kapasitas,
          harga,
          deskripsi,
          fasilitasIds: selectedFasilitas,
        }),
      });

      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal menyimpan data kamar.");
        return;
      }

      setMessage(json.message ?? "Data kamar tersimpan.");
      resetForm();
      await reloadRooms();
    } finally {
      setBusy(false);
    }
  }

  async function handleUploadRoomPhoto(
    idKamar: number,
    file: File | undefined
  ) {
    if (!file) return;
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target", "kamar");
      fd.append("idKamar", String(idKamar));

      const res = await fetch("/api/admin/cms/photos", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal mengunggah foto kamar.");
        return;
      }
      setMessage(json.message ?? "Foto kamar berhasil diunggah.");
      await reloadRooms();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteRoomPhoto(idFoto: number) {
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/cms/photos/${idFoto}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal menghapus foto kamar.");
        return;
      }
      setMessage(json.message ?? "Foto kamar dihapus.");
      await reloadRooms();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActive(room: AdminRoomItem) {
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/rooms/${room.idKamar}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusAktif: !room.statusAktif }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal mengubah status kamar.");
        return;
      }
      setMessage(
        room.statusAktif
          ? `${room.namaKamar} dinonaktifkan (soft delete). Riwayat transaksi tetap aman.`
          : `${room.namaKamar} diaktifkan kembali.`
      );
      await reloadRooms();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Manajemen Data Kamar
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Tambah, ubah, atau nonaktifkan kamar (soft delete) tanpa menghapus
          riwayat transaksi.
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form Tambah / Edit Kamar */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Plus className="h-4 w-4 text-emerald-700" />
            {editingId ? "Edit Data Kamar" : "Tambah Kamar Baru"}
          </h3>

          <div>
            <label
              htmlFor="room-name"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Nama Kamar
            </label>
            <input
              id="room-name"
              type="text"
              value={namaKamar}
              onChange={(e) => setNamaKamar(e.target.value)}
              placeholder="Contoh: Kamar Cendana Family 03"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="room-type"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Tipe
              </label>
              <select
                id="room-type"
                value={tipe}
                onChange={(e) => setTipe(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="AC">AC</option>
                <option value="Non-AC">Non-AC</option>
                <option value="Family">Family</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="room-cap"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Kapasitas
              </label>
              <input
                id="room-cap"
                type="number"
                min={1}
                max={20}
                value={kapasitas}
                onChange={(e) => setKapasitas(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="room-price"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Harga per Malam (Rp)
            </label>
            <input
              id="room-price"
              type="number"
              min={50000}
              step={5000}
              value={harga}
              onChange={(e) => setHarga(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900"
              required
            />
          </div>

          <div>
            <label
              htmlFor="room-desc"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Deskripsi Kamar
            </label>
            <textarea
              id="room-desc"
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan fasilitas dan keunggulan kamar..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Fasilitas Kamar
            </span>
            <div className="flex flex-wrap gap-2">
              {facilities.map((f) => {
                const checked = selectedFasilitas.includes(f.idFasilitas);
                return (
                  <button
                    key={f.idFasilitas}
                    type="button"
                    onClick={() => toggleFacility(f.idFasilitas)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      checked
                        ? "bg-emerald-700 text-white"
                        : "border border-slate-300 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {f.namaFasilitas}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {editingId ? "Simpan Perubahan" : "Tambah Kamar"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* Tabel Daftar Kamar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2.5">Nama Kamar</th>
                  <th className="px-3 py-2.5">Tipe &amp; Kapasitas</th>
                  <th className="px-3 py-2.5">Tarif / Malam</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rooms.map((r) => (
                  <tr key={r.idKamar}>
                    <td className="px-3 py-3">
                      <div className="font-bold text-slate-900">
                        {r.namaKamar}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {r.fasilitasNames.join(", ") || "Tanpa fasilitas"}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {(r.foto ?? []).map((f) => (
                          <div
                            key={f.idFoto}
                            className="relative h-10 w-14 overflow-hidden rounded border border-slate-200 bg-slate-100"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={f.url}
                              alt={r.namaKamar}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteRoomPhoto(f.idFoto)}
                              className="absolute right-0.5 top-0.5 rounded bg-white/90 p-0.5 text-rose-700 hover:bg-rose-50"
                              title="Hapus foto kamar"
                            >
                              <Trash2 className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        ))}
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-dashed border-emerald-600 bg-emerald-50/50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50">
                          <ImagePlus className="h-3 w-3" />
                          Foto
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/jpg"
                            disabled={busy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              void handleUploadRoomPhoto(r.idKamar, file);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {r.tipe} · Maks {r.kapasitas} org
                    </td>
                    <td className="px-3 py-3 font-semibold tabular-nums text-slate-900">
                      {formatRupiah(r.harga)}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          r.statusAktif
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {r.statusAktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(r)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleActive(r)}
                          className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                            r.statusAktif
                              ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {r.statusAktif ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
