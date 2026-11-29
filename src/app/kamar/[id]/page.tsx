import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Clock,
  Users,
  AlertCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  diffNights,
  isRoomAvailable,
  parseDateOnly,
} from "@/services/availability";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { formatRupiah } from "@/components/public/RoomCard";

export const dynamic = "force-dynamic";

interface RoomDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}

export default async function RoomDetailPage({
  params,
  searchParams,
}: RoomDetailPageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const idKamar = Number(id);

  if (!Number.isInteger(idKamar) || idKamar <= 0) {
    notFound();
  }

  const [homestay, room] = await Promise.all([
    prisma.homestay.findFirst(),
    prisma.kamar.findFirst({
      where: { idKamar, statusAktif: true },
      include: {
        fasilitas: { include: { fasilitas: true } },
        foto: { orderBy: { urutan: "asc" } },
      },
    }),
  ]);

  if (!room) {
    notFound();
  }

  const checkInStr = sp.checkIn;
  const checkOutStr = sp.checkOut;
  const guests = sp.guests ? Number(sp.guests) : 2;
  let available: boolean | null = null;
  let nights: number | null = null;

  if (checkInStr && checkOutStr) {
    const ci = parseDateOnly(checkInStr);
    const co = parseDateOnly(checkOutStr);
    const d = diffNights(ci, co);
    if (d > 0) {
      nights = d;
      available = await isRoomAvailable(idKamar, ci, co);
    }
  }

  const harga = Number(room.harga);
  const bookingQuery = new URLSearchParams({
    roomId: String(room.idKamar),
    ...(checkInStr ? { checkIn: checkInStr } : {}),
    ...(checkOutStr ? { checkOut: checkOutStr } : {}),
    ...(Number.isFinite(guests) ? { guests: String(guests) } : {}),
  });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Link
          href="/kamar"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Kamar
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-80">
              {room.foto[0]?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={room.foto[0].url}
                  alt={room.namaKamar}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <BedDouble className="h-12 w-12" />
                  <span className="mt-2 text-xs">{room.namaKamar}</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Tipe {room.tipe}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                  <Users className="h-4 w-4" />
                  Kapasitas Maksimal {room.kapasitas} Tamu
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                {room.namaKamar}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {room.deskripsi}
              </p>

              <h2 className="mt-6 text-sm font-bold text-slate-900">
                Fasilitas Kamar
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {room.fasilitas.map((kf) => (
                  <div
                    key={kf.fasilitas.idFasilitas}
                    className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{kf.fasilitas.namaFasilitas}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Ringkasan & Pesan */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Tarif per malam</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {formatRupiah(harga)}
            </p>

            {available !== null && nights !== null && (
              <div
                className={`mt-4 rounded-lg border p-3 text-xs ${
                  available
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {available ? (
                  <>
                    <p className="font-semibold">
                      Tersedia untuk {nights} malam ({checkInStr} s/d{" "}
                      {checkOutStr})
                    </p>
                    <p className="mt-1">
                      Estimasi Total: <strong>{formatRupiah(harga * nights)}</strong>
                    </p>
                  </>
                ) : (
                  <p className="flex items-center gap-1.5 font-semibold">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    Tidak tersedia pada tanggal {checkInStr} s/d {checkOutStr}.
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-700" />
                Check-in {homestay?.jamCheckIn ?? "14:00"} WIB · Check-out{" "}
                {homestay?.jamCheckOut ?? "12:00"} WIB
              </p>
              <p>
                Pembayaran DP dikunci sementara selama <strong>5 jam</strong>{" "}
                setelah formulir dikirim.
              </p>
            </div>

            {available === false ? (
              <Link
                href="/kamar"
                className="mt-5 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Pilih Tanggal Lain
              </Link>
            ) : (
              <Link
                href={`/reservasi/baru?${bookingQuery.toString()}`}
                className="mt-5 block w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Pesan Kamar Ini
              </Link>
            )}
          </aside>
        </div>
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
