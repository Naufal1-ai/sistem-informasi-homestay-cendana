"use client";

import { useState } from "react";
import type { RoomSummary } from "@/services/availability";
import { AvailabilitySearchBar } from "@/components/public/AvailabilitySearchBar";
import { RoomCard } from "@/components/public/RoomCard";

interface RoomCatalogClientProps {
  initialRooms: RoomSummary[];
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
}

export function RoomCatalogClient({
  initialRooms,
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
}: RoomCatalogClientProps) {
  const [rooms, setRooms] = useState<RoomSummary[]>(initialRooms);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [selectedTipe, setSelectedTipe] = useState<string>("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(params: {
    checkIn: string;
    checkOut: string;
    guests: number;
  }) {
    setLoading(true);
    setError("");
    setCheckIn(params.checkIn);
    setCheckOut(params.checkOut);
    setGuests(params.guests);

    try {
      const qs = new URLSearchParams({
        checkIn: params.checkIn,
        checkOut: params.checkOut,
        guests: String(params.guests),
        ...(selectedTipe !== "ALL" ? { tipe: selectedTipe } : {}),
      });
      const res = await fetch(`/api/public/rooms/availability?${qs.toString()}`);
      const data = (await res.json()) as {
        rooms?: RoomSummary[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Gagal memeriksa ketersediaan kamar");
        return;
      }
      setRooms(data.rooms ?? []);
    } catch {
      setError("Terjadi gangguan koneksi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const filteredRooms =
    selectedTipe === "ALL"
      ? rooms
      : rooms.filter((r) => r.tipe.toLowerCase() === selectedTipe.toLowerCase());

  return (
    <div className="space-y-6">
      <AvailabilitySearchBar
        initialCheckIn={checkIn}
        initialCheckOut={checkOut}
        initialGuests={guests}
        onSearch={handleSearch}
      />

      {/* Filter Tipe Kamar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["ALL", "AC", "Non-AC"].map((tipe) => (
            <button
              key={tipe}
              type="button"
              onClick={() => setSelectedTipe(tipe)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedTipe === tipe
                  ? "bg-emerald-700 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tipe === "ALL" ? "Semua Tipe" : `Tipe ${tipe}`}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-600">
          Menampilkan <span className="font-bold">{filteredRooms.length}</span>{" "}
          kamar tersedia
          {checkIn && checkOut ? ` (${checkIn} s/d ${checkOut})` : ""}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Memeriksa ketersediaan kamar...
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Tidak ada kamar tersedia untuk kriteria yang dipilih.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Coba ubah tanggal check-in/out atau kurangi filter jumlah tamu.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.idKamar}
              room={room}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
            />
          ))}
        </div>
      )}
    </div>
  );
}
