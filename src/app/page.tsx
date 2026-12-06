import Link from "next/link";
import {
  MapPin,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowRight,
  Navigation,
  Wifi,
  Car,
  Snowflake,
  ExternalLink,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAvailableRooms } from "@/services/availability";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { AvailabilitySearchBar } from "@/components/public/AvailabilitySearchBar";
import { RoomCard } from "@/components/public/RoomCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [homestay, rooms, destinasi] = await Promise.all([
    prisma.homestay.findFirst({
      include: {
        foto: { orderBy: [{ urutan: "asc" }, { idFoto: "asc" }] },
      },
    }),
    getAvailableRooms({}),
    prisma.destinasiWisata.findMany({
      orderBy: { jarakDariHomestay: "asc" },
      take: 4,
      include: {
        foto: { orderBy: [{ urutan: "asc" }, { idFoto: "asc" }] },
      },
    }),
  ]);

  const homestayName = homestay?.nama ?? "Homestay Cendana";
  const homestayAddress = homestay?.alamat ?? "Kota Sawahlunto, Sumatera Barat";
  const homestayMapsHref =
    homestay?.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${homestayName} ${homestayAddress}`
    )}`;
  const heroPhoto = homestay?.foto?.[0]?.url ?? null;
  const galleryPhotos = homestay?.foto ?? [];
  const mapsEmbedQuery = encodeURIComponent(`${homestayName} ${homestayAddress}`);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section (Informational Above-the-Fold + Search Bar) */}
        <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 px-4 pb-12 pt-10 text-white sm:px-6 sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/70 px-3 py-1 text-xs font-medium text-emerald-100 ring-1 ring-emerald-700/60">
                  <MapPin className="h-3.5 w-3.5" />
                  {homestayAddress}
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  {homestayName} Sawahlunto
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                  {homestay?.deskripsi ??
                    "Penginapan nyaman, bersih, dan strategis di Kota Tambang Warisan Dunia UNESCO Sawahlunto dengan pemesanan online cepat tanpa perlu membuat akun."}
                </p>

                <div className="mt-5 flex flex-wrap gap-2 text-xs text-emerald-100">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                    <Wifi className="h-3.5 w-3.5 text-emerald-300" />
                    WiFi Gratis
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                    <Snowflake className="h-3.5 w-3.5 text-emerald-300" />
                    Kamar AC &amp; Non-AC
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                    <Car className="h-3.5 w-3.5 text-emerald-300" />
                    Parkir Luas
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="#kamar-tersedia"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50"
                  >
                    Lihat Pilihan Kamar
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href={homestayMapsHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-800/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800/70"
                  >
                    <Navigation className="h-4 w-4 text-emerald-300" />
                    Petunjuk Arah (Maps)
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                {heroPhoto ? (
                  <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heroPhoto}
                      alt={homestayName}
                      className="h-64 w-full object-cover sm:h-72"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      Info Penginapan
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-white">
                      Kenyamanan Keluarga di Pusat Kota Sawahlunto
                    </h2>
                    <dl className="mt-4 space-y-2.5 text-xs text-emerald-100">
                      <div className="flex justify-between border-b border-white/10 pb-2">
                        <dt className="text-emerald-200/80">Check-In</dt>
                        <dd className="font-semibold">
                          Mulai {homestay?.jamCheckIn ?? "14:00"} WIB
                        </dd>
                      </div>
                      <div className="flex justify-between border-b border-white/10 pb-2">
                        <dt className="text-emerald-200/80">Check-Out</dt>
                        <dd className="font-semibold">
                          Maksimal {homestay?.jamCheckOut ?? "12:00"} WIB
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-emerald-200/80">Kamar Aktif</dt>
                        <dd className="font-semibold">
                          {rooms.length} unit siap huni
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8">
              <AvailabilitySearchBar />
            </div>
          </div>
        </section>

        {/* Galeri Foto Homestay (jika diunggah di CMS) */}
        {galleryPhotos.length > 1 && (
          <section className="border-b border-slate-200 bg-white px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-6xl">
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Galeri {homestayName}
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {galleryPhotos.slice(0, 4).map((foto) => (
                  <div
                    key={foto.idFoto}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={foto.url}
                      alt={foto.keterangan ?? homestayName}
                      className="h-36 w-full object-cover sm:h-40"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Keunggulan Layanan */}
        <section className="border-b border-slate-200 bg-white px-4 py-10 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Pesan Tanpa Akun (Guest Checkout)
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Isi data diri singkat dan dapatkan Kode Pesanan unik untuk
                  melacak status reservasi kapan saja.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Kunci Kamar Otomatis 5 Jam
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Kamar Anda aman dikunci selama 5 jam sementara menyelesaikan
                  pembayaran DP agar tidak diserobot tamu lain.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Ketersediaan Real-Time Anti Bentrok
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Jadwal kamar langsung tervalidasi terhadap seluruh pemesanan
                  aktif dan jadwal pemeliharaan kamar.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pilihan Kamar */}
        <section id="kamar-tersedia" className="px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  Pilihan Kamar Tersedia
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Tersedia kamar AC dan Non-AC sesuai kebutuhan menginap Anda.
                </p>
              </div>
              <Link
                href="/kamar"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Lihat Semua
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {rooms.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Belum ada kamar aktif yang tersedia saat ini.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rooms.map((room) => (
                  <RoomCard key={room.idKamar} room={room} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Destinasi Wisata Sawahlunto */}
        {destinasi.length > 0 && (
          <section className="border-t border-slate-200 bg-white px-4 py-12 sm:px-6">
            <div className="mx-auto max-w-6xl">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Destinasi Wisata Sekitar Sawahlunto
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Rekomendasi tempat wisata bersejarah dan alam di sekitar{" "}
                {homestayName} beserta jarak dan rute Google Maps.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {destinasi.map((d) => {
                  const destMapsHref =
                    d.mapsUrl ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${d.namaDestinasi} ${d.lokasi} Sawahlunto`
                    )}`;
                  const destPhoto = d.foto?.[0]?.url ?? null;

                  return (
                    <div
                      key={d.idDestinasi}
                      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      {destPhoto && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={destPhoto}
                          alt={d.namaDestinasi}
                          className="h-36 w-full object-cover"
                        />
                      )}
                      <div className="flex flex-1 flex-col p-4">
                        <span className="inline-block w-fit rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          {Number(d.jarakDariHomestay)} km dari homestay
                        </span>
                        <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                          {d.namaDestinasi}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {d.lokasi}
                        </p>
                        <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
                          {d.deskripsi}
                        </p>
                        <a
                          href={destMapsHref}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          Petunjuk Arah Google Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Lokasi & Petunjuk Arah Homestay */}
        <section className="border-t border-slate-200 bg-slate-50 px-4 py-12 sm:px-6">
          <div className="mx-auto grid max-w-6xl items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <h2 className="text-xl font-bold text-slate-900">
                Lokasi &amp; Petunjuk Arah
              </h2>
              <p className="text-sm text-slate-600">{homestayAddress}</p>
              <p className="text-xs text-slate-500">
                Gunakan Google Maps untuk melihat rute tercepat, jarak tempuh,
                dan akses menuju {homestayName}.
              </p>
              <a
                href={homestayMapsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Navigation className="h-4 w-4" />
                Buka di Google Maps
              </a>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
              <iframe
                title={`Peta Lokasi ${homestayName}`}
                src={`https://maps.google.com/maps?q=${mapsEmbedQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer
        nama={homestay?.nama}
        alamat={homestay?.alamat}
        noWhatsapp={homestay?.noWhatsapp}
        jamCheckIn={homestay?.jamCheckIn}
        jamCheckOut={homestay?.jamCheckOut}
      />
    </div>
  );
}
