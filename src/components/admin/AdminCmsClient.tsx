"use client";

import { FormEvent, useState } from "react";
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ImagePlus,
  ExternalLink,
} from "lucide-react";

interface FotoItem {
  idFoto: number;
  url: string;
  keterangan: string | null;
}

interface HomestayProfile {
  nama: string;
  alamat: string;
  deskripsi: string;
  noWhatsapp: string;
  email: string;
  mapsUrl?: string | null;
  namaBank?: string | null;
  noRekening?: string | null;
  atasNamaRekening?: string | null;
  qrisUrl?: string | null;
  jamCheckIn: string;
  jamCheckOut: string;
  foto?: FotoItem[];
}

interface DestinasiItem {
  idDestinasi: number;
  namaDestinasi: string;
  deskripsi: string;
  lokasi: string;
  mapsUrl?: string | null;
  jarakDariHomestay: number;
  foto?: FotoItem[];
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
  const [dMapsUrl, setDMapsUrl] = useState("");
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

  async function handleUploadPhoto(
    target: "homestay" | "destinasi" | "qris",
    file: File | undefined,
    idDestinasi?: number
  ) {
    if (!file) return;
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target", target);
      if (idDestinasi) fd.append("idDestinasi", String(idDestinasi));

      const res = await fetch("/api/admin/cms/photos", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal mengunggah foto.");
        return;
      }
      setMessage(json.message ?? "Foto berhasil diunggah.");
      await reloadCms();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePhoto(idFoto: number) {
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/cms/photos/${idFoto}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Gagal menghapus foto.");
        return;
      }
      setMessage(json.message ?? "Foto dihapus.");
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
          mapsUrl: dMapsUrl,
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
      setDMapsUrl("");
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

  const homestayPhotos = profile.foto ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          CMS Profil Homestay &amp; Destinasi Wisata
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Kelola profil, galeri foto, tautan Google Maps, serta destinasi wisata
          Kota Sawahlunto yang tampil di beranda publik.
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
        {/* Profil & Galeri Homestay */}
        <div className="space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-bold text-slate-900">
              Profil, Lokasi &amp; Kontak Homestay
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

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                Tautan Google Maps Homestay
              </label>
              <input
                type="url"
                value={profile.mapsUrl ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, mapsUrl: e.target.value }))
                }
                placeholder="https://maps.google.com/?q=Homestay+Cendana+Sawahlunto"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              {profile.mapsUrl && (
                <a
                  href={profile.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                >
                  Pratinjau di Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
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

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-900">
                Pengaturan Rekening Bank &amp; QRIS Statis (FR-13)
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Bank
                  </label>
                  <input
                    type="text"
                    value={profile.namaBank ?? ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, namaBank: e.target.value }))
                    }
                    placeholder="Bank Nagari / BRI"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nomor Rekening
                  </label>
                  <input
                    type="text"
                    value={profile.noRekening ?? ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, noRekening: e.target.value }))
                    }
                    placeholder="1234-01-009876-50-1"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Atas Nama Rekening
                </label>
                <input
                  type="text"
                  value={profile.atasNamaRekening ?? ""}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      atasNamaRekening: e.target.value,
                    }))
                  }
                  placeholder="Pemilik Homestay Cendana Sawahlunto"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {profile.qrisUrl ? (
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={profile.qrisUrl}
                      alt="QRIS Statis Homestay Cendana"
                      className="h-16 w-16 rounded border border-slate-300 bg-white object-contain p-1"
                    />
                    <span className="text-xs font-medium text-emerald-700">
                      QRIS aktif
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">
                    Belum ada gambar QRIS statis.
                  </span>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-700 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {profile.qrisUrl ? "Ganti Gambar QRIS" : "Unggah Gambar QRIS"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    disabled={busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      void handleUploadPhoto("qris", f);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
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

          {/* Galeri Foto Homestay */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Galeri Foto Homestay ({homestayPhotos.length})
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                <ImagePlus className="h-3.5 w-3.5" />
                Unggah Foto
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    void handleUploadPhoto("homestay", f);
                  }}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-xs text-slate-500">
              Format JPG/JPEG/PNG maksimal 2 MB. Foto pertama tampil sebagai foto
              utama pada halaman depan.
            </p>
            {homestayPhotos.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                Belum ada foto galeri homestay.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {homestayPhotos.map((f) => (
                  <div
                    key={f.idFoto}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={f.url}
                      alt={f.keterangan ?? "Foto Homestay Cendana"}
                      className="h-28 w-full object-cover"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeletePhoto(f.idFoto)}
                      className="absolute right-1.5 top-1.5 rounded-md bg-white/90 p-1 text-rose-700 shadow hover:bg-rose-50"
                      title="Hapus foto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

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
                Tautan Google Maps (Opsional)
              </label>
              <input
                type="url"
                value={dMapsUrl}
                onChange={(e) => setDMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=Danau+Biru+Sawahlunto"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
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
            <ul className="space-y-3 text-xs">
              {destinations.map((d) => {
                const mapsHref =
                  d.mapsUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${d.namaDestinasi} ${d.lokasi} Sawahlunto`
                  )}`;
                return (
                  <li
                    key={d.idDestinasi}
                    className="space-y-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">
                          {d.namaDestinasi} ({d.jarakDariHomestay} km)
                        </p>
                        <p className="text-slate-500">{d.lokasi}</p>
                        <p className="mt-1 text-slate-600">{d.deskripsi}</p>
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                        >
                          <MapPin className="h-3 w-3" />
                          Buka di Google Maps
                        </a>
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
                    </div>

                    {/* Foto Destinasi */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2">
                      {(d.foto ?? []).map((f) => (
                        <div
                          key={f.idFoto}
                          className="relative h-14 w-20 overflow-hidden rounded border border-slate-200 bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={f.url}
                            alt={d.namaDestinasi}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeletePhoto(f.idFoto)}
                            className="absolute right-0.5 top-0.5 rounded bg-white/90 p-0.5 text-rose-700 hover:bg-rose-50"
                            title="Hapus foto"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-dashed border-emerald-600 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50">
                        <ImagePlus className="h-3.5 w-3.5" />
                        Foto Wisata
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg"
                          disabled={busy}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = "";
                            void handleUploadPhoto("destinasi", f, d.idDestinasi);
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
