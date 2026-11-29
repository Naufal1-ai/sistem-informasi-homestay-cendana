import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  PaymentActionError,
  updateReservationStayStatus,
} from "@/services/payment";

const statusSchema = z.object({
  status: z.enum(["CHECK_IN", "SELESAI"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idReservasi = Number(id);
    if (!Number.isInteger(idReservasi) || idReservasi <= 0) {
      return NextResponse.json(
        { error: "ID reservasi tidak valid" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status tujuan tidak valid" },
        { status: 400 }
      );
    }

    const result = await updateReservationStayStatus({
      idReservasi,
      nextStatus: parsed.data.status,
    });

    return NextResponse.json({
      message: `Status reservasi diperbarui ke ${result.statusReservasi}`,
      ...result,
    });
  } catch (error) {
    if (error instanceof PaymentActionError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Status update error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status reservasi" },
      { status: 500 }
    );
  }
}
