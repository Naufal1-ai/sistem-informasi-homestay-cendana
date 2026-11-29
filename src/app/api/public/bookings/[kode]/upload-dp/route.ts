import { NextRequest, NextResponse } from "next/server";
import { savePaymentProofFile, UploadValidationError } from "@/lib/upload";
import {
  BookingValidationError,
  submitDpPaymentProof,
} from "@/services/booking";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ kode: string }> }
) {
  try {
    const { kode } = await context.params;
    const formData = await req.formData();
    const file = formData.get("file");
    const metode = String(formData.get("metode") || "Transfer Bank");
    const jumlahRaw = formData.get("jumlah");
    const jumlah = jumlahRaw ? Number(jumlahRaw) : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas bukti transfer wajib diunggah" },
        { status: 400 }
      );
    }

    const buktiPath = await savePaymentProofFile(file);

    const result = await submitDpPaymentProof({
      kodePesanan: kode,
      metode,
      jumlah,
      buktiPath,
    });

    return NextResponse.json({
      message:
        "Bukti pembayaran berhasil diunggah. Menunggu verifikasi Admin.",
      statusReservasi: result.statusReservasi,
      buktiPath,
    });
  } catch (error) {
    if (
      error instanceof UploadValidationError ||
      error instanceof BookingValidationError
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Upload DP error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah bukti pembayaran" },
      { status: 500 }
    );
  }
}
