"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Users, Search } from "lucide-react";

interface AvailabilitySearchBarProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  onSearch?: (params: {
    checkIn: string;
    checkOut: string;
    guests: number;
  }) => void;
}

function getDefaultDates() {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  return { today: fmt(today), tomorrow: fmt(tomorrow) };
}

export function AvailabilitySearchBar({
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
  onSearch,
}: AvailabilitySearchBarProps) {
  const router = useRouter();
  const defaults = getDefaultDates();

  const [checkIn, setCheckIn] = useState(initialCheckIn ?? defaults.today);
  const [checkOut, setCheckOut] = useState(
    initialCheckOut ?? defaults.tomorrow
  );
  const [guests, setGuests] = useState(initialGuests);
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!checkIn || !checkOut) {
      setError("Pilih tanggal check-in dan check-out.");
      return;
    }
    if (checkIn < defaults.today) {
      setError("Tanggal check-in tidak boleh sebelum hari ini.");
      return;
    }
    if (checkOut <= checkIn) {
      setError("Tanggal check-out harus setelah check-in.");
      return;
    }

    if (onSearch) {
      onSearch({ checkIn, checkOut, guests });
    } else {
      const params = new URLSearchParams({
        checkIn,
        checkOut,
        guests: String(guests),
      });
      router.push(`/kamar?${params.toString()}`);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="search-checkin"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
          >
            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
            Check-In
          </label>
          <input
            id="search-checkin"
            type="date"
            value={checkIn}
            min={defaults.today}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            required
          />
        </div>

        <div>
          <label
            htmlFor="search-checkout"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
          >
            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
            Check-Out
          </label>
          <input
            id="search-checkout"
            type="date"
            value={checkOut}
            min={checkIn || defaults.tomorrow}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            required
          />
        </div>

        <div>
          <label
            htmlFor="search-guests"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
          >
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            Jumlah Tamu
          </label>
          <select
            id="search-guests"
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} Orang
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Search className="h-4 w-4" />
            Cek Ketersediaan
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-2.5 text-xs font-medium text-red-600">{error}</p>
      )}
    </form>
  );
}
