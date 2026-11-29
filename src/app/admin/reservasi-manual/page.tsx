import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { listAdminRooms } from "@/services/room";
import { listRoomBlocks } from "@/services/block";
import { AdminNav } from "@/components/admin/AdminNav";
import { ManualAndBlockClient } from "@/components/admin/ManualAndBlockClient";

export const dynamic = "force-dynamic";

export default async function ManualAndBlockPage() {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  if (!session) redirect("/login");

  const [{ rooms }, blocks] = await Promise.all([
    listAdminRooms(),
    listRoomBlocks(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav
        namaLengkap={session.namaLengkap}
        username={session.username}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <ManualAndBlockClient rooms={rooms} initialBlocks={blocks} />
      </main>
    </div>
  );
}
