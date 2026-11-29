import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { getPendingDpVerifications } from "@/services/payment";
import { AdminNav } from "@/components/admin/AdminNav";
import { VerifyDpClient } from "@/components/admin/VerifyDpClient";

export const dynamic = "force-dynamic";

export default async function VerifyDpPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/login");
  }

  const initialItems = await getPendingDpVerifications();

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav
        namaLengkap={session.namaLengkap}
        username={session.username}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <VerifyDpClient initialItems={initialItems} />
      </main>
    </div>
  );
}
