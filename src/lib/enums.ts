export const ACTIVE_RESERVATION_STATUSES = [
  "MENUNGGU_DP",
  "MENUNGGU_VERIFIKASI",
  "DIKONFIRMASI",
  "CHECK_IN",
  "DIAJUKAN_BATAL",
] as const;

export const DP_HOLD_HOURS = 5;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
] as const;

/**
 * Normalizes Indonesian phone numbers to international format 628xxxxxxxxxx (NFR-07).
 */
export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}
