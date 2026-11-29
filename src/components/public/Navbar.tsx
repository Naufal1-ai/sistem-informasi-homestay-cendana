"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Home } from "lucide-react";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <Home className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold leading-tight text-slate-900">
              Homestay Cendana
            </span>
            <span className="block text-[11px] font-medium text-emerald-700">
              Kota Sawahlunto
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/" className="hover:text-emerald-700">
            Beranda
          </Link>
          <Link href="/kamar" className="hover:text-emerald-700">
            Katalog Kamar
          </Link>
          <Link href="/lacak" className="hover:text-emerald-700">
            Lacak Pesanan
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-slate-700 transition hover:border-emerald-700 hover:text-emerald-700"
          >
            Login Admin
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <nav className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2 hover:bg-slate-50"
            >
              Beranda
            </Link>
            <Link
              href="/kamar"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2 hover:bg-slate-50"
            >
              Katalog Kamar
            </Link>
            <Link
              href="/lacak"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2 hover:bg-slate-50"
            >
              Lacak Pesanan
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-md border border-slate-200 px-3 py-2 text-center hover:bg-slate-50"
            >
              Login Admin
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
