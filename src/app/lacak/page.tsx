import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { TrackBookingClient } from "@/components/public/TrackBookingClient";

export const dynamic = "force-dynamic";

export default async function TrackBookingPage() {
  const homestay = await prisma.homestay.findFirst();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Lacak Status Reservasi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Masukkan Kode Pesanan dan Nomor WhatsApp Anda untuk memantau status
            verifikasi DP atau sisa tagihan.
          </p>
        </div>

        <TrackBookingClient />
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
