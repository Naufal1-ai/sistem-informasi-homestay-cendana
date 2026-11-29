import Link from "next/link";
import { MapPin, Phone, Clock } from "lucide-react";

interface FooterProps {
  nama?: string;
  alamat?: string;
  noWhatsapp?: string;
  jamCheckIn?: string;
  jamCheckOut?: string;
}

export function Footer({
  nama = "Homestay Cendana",
  alamat = "Kota Sawahlunto, Sumatera Barat",
  noWhatsapp = "6281234567890",
  jamCheckIn = "14:00",
  jamCheckOut = "12:00",
}: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <h3 className="text-base font-bold text-white">{nama}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Penginapan nyaman dan strategis di kawasan Kota Tambang Warisan
            Dunia UNESCO Sawahlunto.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h4 className="font-semibold text-white">Informasi &amp; Kontak</h4>
          <p className="flex items-start gap-2 text-slate-400">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{alamat}</span>
          </p>
          <p className="flex items-center gap-2 text-slate-400">
            <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>+{noWhatsapp}</span>
          </p>
          <p className="flex items-center gap-2 text-slate-400">
            <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Check-in {jamCheckIn} WIB · Check-out {jamCheckOut} WIB
            </span>
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h4 className="font-semibold text-white">Tautan Cepat</h4>
          <ul className="space-y-1.5 text-slate-400">
            <li>
              <Link href="/kamar" className="hover:text-white">
                Cari Ketersediaan Kamar
              </Link>
            </li>
            <li>
              <Link href="/lacak" className="hover:text-white">
                Lacak Status Reservasi
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Portal Admin
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} {nama} Kota Sawahlunto.
      </div>
    </footer>
  );
}
