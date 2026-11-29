import Link from "next/link";
import { Users, BedDouble, CheckCircle2 } from "lucide-react";
import type { RoomSummary } from "@/services/availability";

interface RoomCardProps {
  room: RoomSummary;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function RoomCard({ room, checkIn, checkOut, guests }: RoomCardProps) {
  const detailQuery = new URLSearchParams();
  if (checkIn) detailQuery.set("checkIn", checkIn);
  if (checkOut) detailQuery.set("checkOut", checkOut);
  if (guests) detailQuery.set("guests", String(guests));
  const queryStr = detailQuery.toString();
  const detailHref = `/kamar/${room.idKamar}${queryStr ? `?${queryStr}` : ""}`;

  const bookingQuery = new URLSearchParams({
    roomId: String(room.idKamar),
    ...(checkIn ? { checkIn } : {}),
    ...(checkOut ? { checkOut } : {}),
    ...(guests ? { guests: String(guests) } : {}),
  });

  const coverPhoto = room.foto[0]?.url;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative flex h-48 items-center justify-center bg-slate-100">
        {coverPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverPhoto}
            alt={room.namaKamar}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <BedDouble className="h-10 w-10" />
            <span className="mt-1 text-xs">Foto {room.namaKamar}</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
          {room.tipe}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            {room.namaKamar}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            <Users className="h-3.5 w-3.5" />
            Maks {room.kapasitas}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {room.deskripsi}
        </p>

        {room.fasilitas.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {room.fasilitas.slice(0, 4).map((f) => (
              <span
                key={f.idFasilitas}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="h-3 w-3" />
                {f.namaFasilitas}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto border-t border-slate-100 pt-4">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-lg font-bold text-slate-900">
                {formatRupiah(room.harga)}
              </span>
              <span className="text-xs text-slate-500"> / malam</span>
            </div>
            {room.estimasiTotal !== undefined && room.nights && (
              <span className="text-xs font-medium text-emerald-700">
                Total {room.nights} malam: {formatRupiah(room.estimasiTotal)}
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href={detailHref}
              className="rounded-lg border border-slate-300 px-3 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Lihat Detail
            </Link>
            <Link
              href={`/reservasi/baru?${bookingQuery.toString()}`}
              className="rounded-lg bg-emerald-700 px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-emerald-800"
            >
              Pesan Sekarang
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
