import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { getCmsData } from "@/services/cms";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminCmsClient } from "@/components/admin/AdminCmsClient";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage() {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  if (!session) redirect("/login");

  const { homestay, destinasi } = await getCmsData();
  const profile = homestay ?? {
    nama: "Homestay Cendana",
    alamat: "Kota Sawahlunto, Sumatera Barat",
    deskripsi: "Penginapan nyaman di Kota Sawahlunto.",
    noWhatsapp: "6281234567890",
    email: "info@homestaycendana.id",
    mapsUrl: "",
    namaBank: "Bank Nagari / BRI",
    noRekening: "1234-01-009876-50-1",
    atasNamaRekening: "Pemilik Homestay Cendana Sawahlunto",
    qrisUrl: null,
    jamCheckIn: "14:00",
    jamCheckOut: "12:00",
    foto: [],
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav
        namaLengkap={session.namaLengkap}
        username={session.username}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <AdminCmsClient
          initialProfile={profile}
          initialDestinations={destinasi}
        />
      </main>
    </div>
  );
}
