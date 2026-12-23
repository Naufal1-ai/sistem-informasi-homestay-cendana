"use client";

import { useState } from "react";
import { Search, RefreshCw } from "lucide-react";

export interface NotificationLogItem {
  idNotifikasi: number;
  kodePesanan: string | null;
  channel: string;
  penerima: string;
  jenis: string;
  pesan: string;
  statusKirim: string;
  waktuKirim: string;
}

const STATUS_CLASSES: Record<string, string> = {
  SENT: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-rose-100 text-rose-800",
  SIMULATED: "bg-amber-100 text-amber-800",
};

export function AdminNotificationsClient({
  initialItems,
}: {
  initialItems: NotificationLogItem[];
}) {
  const [items, setItems] = useState<NotificationLogItem[]>(initialItems);
  const [q, setQ] = useState("");
  const [channel, setChannel] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(false);

  async function applyFilter(next?: {
    q?: string;
    channel?: string;
    status?: string;
  }) {
    setLoading(true);
    try {
      const sp = new URLSearchParams({
        q: next?.q ?? q,
        channel: next?.channel ?? channel,
        status: next?.status ?? status,
      });
      const res = await fetch(`/api/admin/notifications?${sp.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as { items: NotificationLogItem[] };
        setItems(json.items);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Riwayat Log Notifikasi WhatsApp &amp; Email
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pantau status pengiriman pesan WhatsApp (Fonnte) dan Email (SMTP).
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => applyFilter()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Muat Ulang
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              const val = e.target.value;
              setQ(val);
              void applyFilter({ q: val });
            }}
            placeholder="Cari kode pesanan, nomor WA, atau email..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900"
          />
        </div>
        <select
          value={channel}
          onChange={(e) => {
            const val = e.target.value;
            setChannel(val);
            void applyFilter({ channel: val });
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
        >
          <option value="ALL">Semua Channel</option>
          <option value="WHATSAPP">WHATSAPP</option>
          <option value="EMAIL">EMAIL</option>
        </select>
        <select
          value={status}
          onChange={(e) => {
            const val = e.target.value;
            setStatus(val);
            void applyFilter({ status: val });
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
        >
          <option value="ALL">Semua Status</option>
          <option value="SENT">SENT</option>
          <option value="FAILED">FAILED</option>
          <option value="SIMULATED">SIMULATED</option>
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3">Waktu (WIB)</th>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Penerima</th>
                <th className="px-4 py-3">Jenis Event</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Belum ada catatan log notifikasi yang cocok.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.idNotifikasi} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {new Intl.DateTimeFormat("id-ID", {
                        timeZone: "Asia/Jakarta",
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(item.waktuKirim))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                      {item.kodePesanan ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.channel === "EMAIL"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {item.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.penerima}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{item.jenis}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_CLASSES[item.statusKirim] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.statusKirim}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <div
            key={item.idNotifikasi}
            className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-slate-900">
                {item.kodePesanan ?? "Sistem"}
              </strong>
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  STATUS_CLASSES[item.statusKirim] ??
                  "bg-slate-100 text-slate-700"
                }`}
              >
                {item.statusKirim}
              </span>
            </div>
            <p className="mt-1 text-slate-500">
              {item.channel} · {item.penerima}
            </p>
            <p className="mt-1 font-medium text-slate-700">{item.jenis}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
