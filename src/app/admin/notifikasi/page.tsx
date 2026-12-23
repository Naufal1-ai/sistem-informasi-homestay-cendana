import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminNotificationsClient } from "@/components/admin/AdminNotificationsClient";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  if (!session) redirect("/login");

  const logs = await prisma.notifikasi.findMany({
    include: {
      reservasi: { select: { kodePesanan: true } },
    },
    orderBy: { waktuKirim: "desc" },
    take: 100,
  });

  const initialItems = logs.map((n) => ({
    idNotifikasi: n.idNotifikasi,
    kodePesanan: n.reservasi?.kodePesanan ?? null,
    channel: n.channel,
    penerima: n.penerima,
    jenis: n.jenis,
    pesan: n.pesan,
    statusKirim: n.statusKirim,
    waktuKirim: n.waktuKirim.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav
        namaLengkap={session.namaLengkap}
        username={session.username}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <AdminNotificationsClient initialItems={initialItems} />
      </main>
    </div>
  );
}
