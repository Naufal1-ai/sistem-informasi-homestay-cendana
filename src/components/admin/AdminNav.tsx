"use client";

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
} from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";

interface AdminNavProps {
  namaLengkap: string;
  username: string;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dasbor", icon: LayoutDashboard },
  { href: "/admin/verifikasi-dp", label: "Verifikasi DP", icon: CheckSquare },
  { href: "/admin/kamar", label: "Kamar", icon: BedDouble },
  { href: "/admin/reservasi-manual", label: "Manual & Blokir", icon: CalendarPlus },
  { href: "/admin/pembatalan", label: "Pembatalan", icon: Ban },
  { href: "/admin/laporan", label: "Laporan", icon: FileBarChart },
  { href: "/admin/cms", label: "CMS Wisata", icon: Globe },
];

export function AdminNav({ namaLengkap, username }: AdminNavProps) {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Admin Homestay Cendana
          </h1>
          <p className="text-xs text-slate-500">
            {namaLengkap} (@{username})
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
