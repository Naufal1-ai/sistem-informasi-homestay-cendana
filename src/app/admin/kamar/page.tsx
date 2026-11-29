import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { listAdminRooms } from "@/services/room";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminRoomsClient } from "@/components/admin/AdminRoomsClient";

export const dynamic = "force-dynamic";

export default async function AdminRoomsPage() {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  if (!session) redirect("/login");

  const { rooms, facilities } = await listAdminRooms();

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav
        namaLengkap={session.namaLengkap}
        username={session.username}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <AdminRoomsClient initialRooms={rooms} facilities={facilities} />
      </main>
    </div>
  );
}
