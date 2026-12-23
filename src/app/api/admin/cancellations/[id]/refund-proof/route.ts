import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { savePaymentProofFile, UploadValidationError } from "@/lib/upload";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const session = await verifySessionToken(
      cookieStore.get(SESSION_COOKIE_NAME)?.value
    );
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const idPembatalan = Number(id);
    if (!Number.isInteger(idPembatalan) || idPembatalan <= 0) {
      return NextResponse.json(
        { error: "ID pembatalan tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.pembatalan.findUnique({
      where: { idPembatalan },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Data pembatalan tidak ditemukan" },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas bukti refund wajib dipilih" },
        { status: 400 }
      );
    }

    const buktiRefund = await savePaymentProofFile(file);
    await prisma.pembatalan.update({
      where: { idPembatalan },
      data: { buktiRefund },
    });

    return NextResponse.json(
      { message: "Bukti refund berhasil diunggah", buktiRefund },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof UploadValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Upload refund proof error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah bukti refund" },
      { status: 500 }
    );
  }
}
