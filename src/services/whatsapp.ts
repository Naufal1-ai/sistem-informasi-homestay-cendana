import { prisma } from "@/lib/prisma";
import { normalizeWhatsappNumber } from "@/lib/enums";

interface SendWaParams {
  idReservasi?: number;
  penerima: string;
  jenis: string;
  pesan: string;
}

/**
 * Asynchronous, non-blocking WhatsApp notification sender (NFR-18).
 * Never throws so database transactions are never rolled back on gateway failure.
 */
export async function sendWhatsAppNotification(
  params: SendWaParams
): Promise<void> {
  const target = normalizeWhatsappNumber(params.penerima);
  let statusKirim = "SIMULATED";

  try {
    const apiUrl = process.env.WHATSAPP_API_URL?.trim();
    const apiToken = process.env.WHATSAPP_API_TOKEN?.trim();

    if (apiUrl && apiToken) {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: apiToken,
        },
        body: JSON.stringify({
          target,
          message: params.pesan,
        }),
        signal: AbortSignal.timeout(5000),
      });

      statusKirim = res.ok ? "SENT" : "FAILED";
    }
  } catch (err) {
    console.warn("WhatsApp Gateway unreachable (non-blocking):", err);
    statusKirim = "FAILED";
  }

  try {
    await prisma.notifikasi.create({
      data: {
        idReservasi: params.idReservasi ?? null,
        penerima: target,
        jenis: params.jenis,
        pesan: params.pesan,
        statusKirim,
      },
    });
  } catch (dbErr) {
    console.error("Failed to log notification:", dbErr);
  }
}

export function triggerAsyncNotification(params: SendWaParams): void {
  void sendWhatsAppNotification(params);
}

export async function getAdminWhatsapp(): Promise<string> {
  const homestay = await prisma.homestay.findFirst({
    select: { noWhatsapp: true },
  });
  return homestay?.noWhatsapp ?? "6281234567890";
}
