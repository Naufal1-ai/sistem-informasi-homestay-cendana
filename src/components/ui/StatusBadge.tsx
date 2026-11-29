const STATUS_STYLES: Record<string, string> = {
  MENUNGGU_DP: "bg-amber-100 text-amber-800 border-amber-200",
  MENUNGGU_VERIFIKASI: "bg-blue-100 text-blue-800 border-blue-200",
  DIKONFIRMASI: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CHECK_IN: "bg-teal-100 text-teal-800 border-teal-200",
  SELESAI: "bg-slate-200 text-slate-800 border-slate-300",
  DIBATALKAN: "bg-red-100 text-red-800 border-red-200",
  DP_DITOLAK: "bg-rose-100 text-rose-800 border-rose-200",
  DIAJUKAN_BATAL: "bg-orange-100 text-orange-800 border-orange-200",
};

const STATUS_LABELS: Record<string, string> = {
  MENUNGGU_DP: "Menunggu DP",
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  DIKONFIRMASI: "Dikonfirmasi",
  CHECK_IN: "Check-In",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
  DP_DITOLAK: "DP Ditolak",
  DIAJUKAN_BATAL: "Diajukan Batal",
};

export function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] ?? "bg-slate-100 text-slate-800 border-slate-200";
  const label = STATUS_LABELS[status] ?? status;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  );
}
