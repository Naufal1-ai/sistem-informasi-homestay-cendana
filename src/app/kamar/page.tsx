import { prisma } from "@/lib/prisma";
import {
  diffNights,
  getAvailableRooms,
  parseDateOnly,
} from "@/services/availability";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { RoomCatalogClient } from "@/components/public/RoomCatalogClient";

export const dynamic = "force-dynamic";

interface KamarPageProps {
  searchParams: Promise<{
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}

export default async function KamarCatalogPage({ searchParams }: KamarPageProps) {
  const sp = await searchParams;
  const checkInStr = sp.checkIn;
  const checkOutStr = sp.checkOut;
  const guests = sp.guests ? Number(sp.guests) : 2;

  let checkInDate: Date | undefined;
  let checkOutDate: Date | undefined;

  if (checkInStr && checkOutStr) {
    const ci = parseDateOnly(checkInStr);
    const co = parseDateOnly(checkOutStr);
    if (diffNights(ci, co) > 0) {
      checkInDate = ci;
      checkOutDate = co;
    }
  }

  const [homestay, rooms] = await Promise.all([
    prisma.homestay.findFirst(),
    getAvailableRooms({
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: Number.isFinite(guests) ? guests : undefined,
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Katalog &amp; Ketersediaan Kamar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih tanggal menginap untuk melihat kamar yang tersedia secara
            real-time.
          </p>
        </div>

        <RoomCatalogClient
          initialRooms={rooms}
          initialCheckIn={checkInDate ? checkInStr : undefined}
          initialCheckOut={checkOutDate ? checkOutStr : undefined}
          initialGuests={Number.isFinite(guests) ? guests : 2}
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
