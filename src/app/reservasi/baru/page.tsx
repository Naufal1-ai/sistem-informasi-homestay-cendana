import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAvailableRooms } from "@/services/availability";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { BookingFormClient } from "@/components/public/BookingFormClient";

export const dynamic = "force-dynamic";

interface NewBookingPageProps {
  searchParams: Promise<{
    roomId?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}

export default async function NewBookingPage({
  searchParams,
}: NewBookingPageProps) {
  const sp = await searchParams;
  const [homestay, rooms] = await Promise.all([
    prisma.homestay.findFirst(),
    getAvailableRooms({}),
  ]);

  const initialRoomId = sp.roomId ? Number(sp.roomId) : undefined;
  const initialGuests = sp.guests ? Number(sp.guests) : 2;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Link
          href="/kamar"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Kamar
        </Link>

        <div className="mt-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Buat Reservasi Online
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tanpa perlu membuat akun. Lengkapi identitas Anda untuk mengunci
            kamar.
          </p>
        </div>

        <BookingFormClient
          rooms={rooms}
          initialRoomId={
            initialRoomId && Number.isFinite(initialRoomId)
              ? initialRoomId
              : undefined
          }
          initialCheckIn={sp.checkIn}
          initialCheckOut={sp.checkOut}
          initialGuests={Number.isFinite(initialGuests) ? initialGuests : 2}
        />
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
