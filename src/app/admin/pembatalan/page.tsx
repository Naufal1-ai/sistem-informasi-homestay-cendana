import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { listAdminCancellations } from "@/services/cancellation";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminCancellationsClient } from "@/components/admin/AdminCancellationsClient";

export const dynamic = "force-dynamic";

export default async function AdminCancellationsPage() {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  if (!session) redirect("/login");

  const initialItems = await listAdminCancellations();

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav
        namaLengkap={session.namaLengkap}
        username={session.username}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <AdminCancellationsClient initialItems={initialItems} />
      </main>
    </div>
  );
}
