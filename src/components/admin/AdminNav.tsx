"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  BedDouble,
  CalendarPlus,
  Ban,
  FileBarChart,
  Globe,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";

interface AdminNavProps {
  namaLengkap: string;
  username: string;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dasbor", icon: LayoutDashboard },
  { href: "/admin/verifikasi-dp", label: "Verifikasi DP", icon: CheckSquare },
  { href: "/admin/kamar", label: "Kelola Kamar", icon: BedDouble },
  {
    href: "/admin/reservasi-manual",
    label: "Manual & Blokir",
    icon: CalendarPlus,
  },
  { href: "/admin/pembatalan", label: "Pembatalan", icon: Ban },
  { href: "/admin/laporan", label: "Laporan", icon: FileBarChart },
  { href: "/admin/cms", label: "CMS & Wisata", icon: Globe },
  { href: "/admin/notifikasi", label: "Log Notifikasi", icon: Bell },
];

export function AdminNav({ namaLengkap, username }: AdminNavProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinks = (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setDrawerOpen(false)}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
              active
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Left Fixed Sidebar */}
      <aside className="hidden print:hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h1 className="text-base font-bold text-slate-900">
            Admin Homestay Cendana
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">Sawahlunto</p>
        </div>

        {navLinks}

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <p className="truncate text-xs font-semibold text-slate-900">
              {namaLengkap}
            </p>
            <p className="truncate text-[11px] text-slate-500">@{username}</p>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile Top Bar + Drawer */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white print:hidden lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold text-slate-900">
              Admin Homestay Cendana
            </h1>
          </div>
          <LogoutButton />
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex print:hidden lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Admin Homestay Cendana
                </p>
                <p className="text-[11px] text-slate-500">
                  {namaLengkap} (@{username})
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {navLinks}
          </aside>
        </div>
      )}
    </>
  );
}
