"use client";

import { FormEvent, useState } from "react";
import { Save, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";

interface HomestayProfile {
  nama: string;
  alamat: string;
  deskripsi: string;
  noWhatsapp: string;
  email: string;
  jamCheckIn: string;
  jamCheckOut: string;
}

interface DestinasiItem {
  idDestinasi: number;
  namaDestinasi: string;
  deskripsi: string;
  lokasi: string;
  jarakDariHomestay: number;
}

export function AdminCmsClient({
  initialProfile,
  initialDestinations,
}: {
  initialProfile: HomestayProfile;
  initialDestinations: DestinasiItem[];
}) {
  const [profile, setProfile] = useState<HomestayProfile>(initialProfile);
  const [destinations, setDestinations] =
    useState<DestinasiItem[]>(initialDestinations);

  const [dNama, setDNama] = useState("");
  const [dLokasi, setDLokasi] = useState("");
  const [dJarak, setDJarak] = useState(1.5);
  const [dDeskripsi, setDDeskripsi] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function reloadCms() {
    const res = await fetch("/api/admin/cms/profile");
    if (res.ok) {
      const json = (await res.json()) as {
        homestay?: HomestayProfile;
        destinasi?: DestinasiItem[];
      };
      if (json.homestay) setProfile(json.homestay);
      if (json.destinasi) setDestinations(json.destinasi);
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/cms/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal memperbarui profil.");
        return;
      }
      setMessage(json.message ?? "Profil berhasil diperbarui.");
      await reloadCms();
    } finally {
      setBusy(false);
    }
  }

  async function handleAddDestination(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/cms/destinations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaDestinasi: dNama,
          lokasi: dLokasi,
          jarakDariHomestay: dJarak,
          deskripsi: dDeskripsi,
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal menambah destinasi.");
        return;
      }
      setMessage(json.message ?? "Destinasi wisata ditambahkan.");
      setDNama("");
      setDLokasi("");
      setDDeskripsi("");
      await reloadCms();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteDestination(id: number) {
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/cms/destinations/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal menghapus destinasi.");
        return;
      }
      setMessage(json.message ?? "Destinasi dihapus.");
      await reloadCms();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          CMS Profil Homestay &amp; Destinasi Wisata
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Kelola informasi profil Homestay Cendana dan rekomendasi wisata Kota
          Sawahlunto yang tampil di beranda publik.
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
        {/* Profil Homestay */}
        <form
          onSubmit={handleSaveProfile}
          className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-base font-bold text-slate-900">
            Profil &amp; Kontak Homestay
          </h3>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Homestay
            </label>
            <input
              type="text"
              value={profile.nama}
              onChange={(e) =>
                setProfile((p) => ({ ...p, nama: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Alamat Lengkap
            </label>
            <input
              type="text"
              value={profile.alamat}
              onChange={(e) =>
                setProfile((p) => ({ ...p, alamat: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Resmi
              </label>
              <input
                type="text"
                value={profile.noWhatsapp}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, noWhatsapp: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jam Check-In (WIB)
              </label>
              <input
                type="text"
                value={profile.jamCheckIn}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, jamCheckIn: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jam Check-Out (WIB)
              </label>
              <input
                type="text"
                value={profile.jamCheckOut}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, jamCheckOut: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Deskripsi Singkat
            </label>
            <textarea
              rows={3}
              value={profile.deskripsi}
              onChange={(e) =>
                setProfile((p) => ({ ...p, deskripsi: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Simpan Profil Homestay
          </button>
        </form>

        {/* Destinasi Wisata */}
        <div className="space-y-6">
          <form
            onSubmit={handleAddDestination}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Plus className="h-4 w-4 text-emerald-700" />
              Tambah Destinasi Wisata Sawahlunto
            </h3>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Destinasi
              </label>
              <input
                type="text"
                value={dNama}
                onChange={(e) => setDNama(e.target.value)}
                placeholder="Misal: Danau Biru Sawahlunto"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Lokasi
                </label>
                <input
                  type="text"
                  value={dLokasi}
                  onChange={(e) => setDLokasi(e.target.value)}
                  placeholder="Kecamatan / Area"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Jarak (km)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={dJarak}
                  onChange={(e) => setDJarak(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Deskripsi
              </label>
              <textarea
                rows={2}
                value={dDeskripsi}
                onChange={(e) => setDDeskripsi(e.target.value)}
                placeholder="Daya tarik wisata..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                required
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              Tambah Destinasi
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-900">
              Daftar Destinasi Wisata ({destinations.length})
            </h3>
            <ul className="space-y-2.5 text-xs">
              {destinations.map((d) => (
                <li
                  key={d.idDestinasi}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {d.namaDestinasi} ({d.jarakDariHomestay} km)
                    </p>
                    <p className="text-slate-500">{d.lokasi}</p>
                    <p className="mt-1 text-slate-600">{d.deskripsi}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDeleteDestination(d.idDestinasi)}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
