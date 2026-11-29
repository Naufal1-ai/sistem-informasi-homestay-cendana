import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  BookingConflictError,
  BookingValidationError,
  createReservationWithLock,
} from "@/services/booking";

const createBookingSchema = z.object({
  idKamar: z.coerce.number().int().positive(),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  jumlahTamu: z.coerce.number().int().min(1).max(20),
  namaLengkap: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(150),
  noWhatsapp: z.string().trim().min(8, "Nomor WhatsApp tidak valid").max(20),
  email: z.string().trim().email("Format email tidak valid").optional().or(z.literal("")),
  catatan: z.string().trim().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data formulir tidak valid",
        },
        { status: 400 }
      );
    }

    const { reservasi, nights, minimalDp } = await createReservationWithLock({
      ...parsed.data,
      sumberReservasi: "ONLINE",
    });

    return NextResponse.json(
      {
        message: "Reservasi berhasil dibuat. Kamar dikunci selama 5 jam.",
        kodePesanan: reservasi.kodePesanan,
        statusReservasi: reservasi.statusReservasi,
        batasBayarDp: reservasi.batasBayarDp.toISOString(),
        totalHarga: Number(reservasi.totalHarga),
        minimalDp,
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
    console.error("Create booking error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat reservasi" },
      { status: 500 }
    );
  }
}
