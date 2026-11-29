import Link from "next/link";
import { MapPin, ShieldCheck, Clock, Sparkles, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAvailableRooms } from "@/services/availability";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { AvailabilitySearchBar } from "@/components/public/AvailabilitySearchBar";
import { RoomCard } from "@/components/public/RoomCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [homestay, rooms, destinasi] = await Promise.all([
    prisma.homestay.findFirst(),
    getAvailableRooms({}),
    prisma.destinasiWisata.findMany({
      orderBy: { jarakDariHomestay: "asc" },
      take: 4,
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 px-4 py-14 text-white sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/60 px-3 py-1 text-xs font-medium text-emerald-100">
                <MapPin className="h-3.5 w-3.5" />
                {homestay?.alamat ?? "Kota Sawahlunto, Sumatera Barat"}
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {homestay?.nama ?? "Homestay Cendana"} Sawahlunto
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-emerald-100 sm:text-base">
                {homestay?.deskripsi ??
                  "Penginapan nyaman dan strategis di Kota Tambang Warisan Dunia UNESCO Sawahlunto dengan pemesanan online cepat tanpa perlu membuat akun."}
              </p>
            </div>

            <div className="mt-8">
              <AvailabilitySearchBar />
            </div>
          </div>
        </section>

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
        <section className="px-4 py-12 sm:px-6">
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
                Rekomendasi tempat wisata bersejarah dan alam di sekitar Homestay
                Cendana.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {destinasi.map((d) => (
                  <div
                    key={d.idDestinasi}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {Number(d.jarakDariHomestay)} km dari homestay
                    </span>
                    <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                      {d.namaDestinasi}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{d.lokasi}</p>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {d.deskripsi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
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
