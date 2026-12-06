import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  diffNights,
  getAvailableRooms,
  getTodayWibDate,
  parseDateOnly,
} from "@/services/availability";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const querySchema = z.object({
  checkIn: z.string().regex(dateRegex, "Format tanggal check-in tidak valid").optional(),
  checkOut: z.string().regex(dateRegex, "Format tanggal check-out tidak valid").optional(),
  guests: z.coerce.number().int().min(1).max(20).optional(),
  tipe: z.string().trim().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const parsed = querySchema.safeParse({
      checkIn: sp.get("checkIn") || undefined,
      checkOut: sp.get("checkOut") || undefined,
      guests: sp.get("guests") || undefined,
      tipe: sp.get("tipe") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter pencarian tidak valid" },
        { status: 400 }
      );
    }

    const { checkIn, checkOut, guests, tipe } = parsed.data;

    let checkInDate: Date | undefined;
    let checkOutDate: Date | undefined;
    let nights: number | undefined;

    if (checkIn || checkOut) {
      if (!checkIn || !checkOut) {
        return NextResponse.json(
          { error: "Tanggal check-in dan check-out harus diisi keduanya" },
          { status: 400 }
        );
      }
      checkInDate = parseDateOnly(checkIn);
      checkOutDate = parseDateOnly(checkOut);
      nights = diffNights(checkInDate, checkOutDate);

      if (checkInDate < getTodayWibDate()) {
        return NextResponse.json(
          { error: "Tanggal check-in tidak boleh sebelum hari ini" },
          { status: 400 }
        );
      }

      if (nights <= 0) {
        return NextResponse.json(
          { error: "Tanggal check-out harus lebih besar dari tanggal check-in" },
          { status: 400 }
        );
      }
    }

    const rooms = await getAvailableRooms({
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      tipe,
    });

    return NextResponse.json({
      rooms,
      nights: nights ?? null,
      checkIn: checkIn ?? null,
      checkOut: checkOut ?? null,
      total: rooms.length,
    });
  } catch (error) {
    console.error("Availability check error:", error);
    return NextResponse.json(
      { error: "Gagal memeriksa ketersediaan kamar" },
      { status: 500 }
    );
  }
}
