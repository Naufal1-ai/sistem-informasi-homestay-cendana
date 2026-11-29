import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import {
  BookingConflictError,
  BookingValidationError,
  createReservationWithLock,
} from "@/services/booking";

const manualBookingSchema = z.object({
  idKamar: z.coerce.number().int().positive(),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  jumlahTamu: z.coerce.number().int().min(1).max(20),
  namaLengkap: z.string().trim().min(2).max(150),
  noWhatsapp: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  catatan: z.string().trim().max(500).optional(),
  sumberReservasi: z.enum([
    "WHATSAPP",
    "WALK_IN",
    "TELEPON",
    "TRAVELOKA",
    "TIKET_COM",
  ]),
  statusAwal: z.enum(["MENUNGGU_DP", "DIKONFIRMASI"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = await verifySessionToken(
      cookieStore.get(SESSION_COOKIE_NAME)?.value
    );
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = manualBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data reservasi tidak valid" },
        { status: 400 }
      );
    }

    const { reservasi, nights } = await createReservationWithLock({
      ...parsed.data,
      idAdmin: session.idAdmin,
    });

    return NextResponse.json(
      {
        message: `Reservasi manual (${reservasi.kodePesanan}) berhasil dibuat.`,
        kodePesanan: reservasi.kodePesanan,
        statusReservasi: reservasi.statusReservasi,
        nights,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof BookingConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof BookingValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Manual booking error:", error);
    return NextResponse.json(
      { error: "Gagal membuat reservasi manual" },
      { status: 500 }
    );
  }
}
