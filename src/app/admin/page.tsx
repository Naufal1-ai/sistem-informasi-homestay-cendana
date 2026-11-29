import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { LogoutButton } from "@/components/admin/LogoutButton";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Dasbor Admin — Homestay Cendana
            </h1>
            <p className="text-xs text-slate-500">
              Masuk sebagai {session.namaLengkap} (@{session.username})
            </p>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Autentikasi &amp; Proteksi Rute Aktif (Fase 1)
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Sesi Anda dilindungi cookie <code>HttpOnly</code> dengan batas
            inaktivitas 60 menit. Metrik dasbor, kalender okupansi, dan
            verifikasi pembayaran akan dibangun pada fase berikutnya sesuai{" "}
            <code>docs/plan.md</code>.
          </p>
        </div>
      </main>
    </div>
  );
}
