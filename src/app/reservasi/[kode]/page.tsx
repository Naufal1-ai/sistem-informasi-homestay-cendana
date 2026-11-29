import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getBookingDetailByCode } from "@/services/booking";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { BookingDetailClient } from "@/components/public/BookingDetailClient";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = await params;
  const [homestay, booking] = await Promise.all([
    prisma.homestay.findFirst(),
    getBookingDetailByCode(kode),
  ]);

  if (!booking) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Link
          href="/lacak"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Ke Halaman Lacak Pesanan
        </Link>

        <div className="mt-4">
          <BookingDetailClient booking={booking} />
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
