import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  diffNights,
  isRoomAvailable,
  parseDateOnly,
} from "@/services/availability";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idKamar = Number(id);
    if (!Number.isInteger(idKamar) || idKamar <= 0) {
      return NextResponse.json(
        { error: "ID kamar tidak valid" },
        { status: 400 }
      );
    }

    const room = await prisma.kamar.findFirst({
      where: { idKamar, statusAktif: true },
      include: {
        fasilitas: { include: { fasilitas: true } },
        foto: { orderBy: { urutan: "asc" } },
      },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Kamar tidak ditemukan" },
        { status: 404 }
      );
    }

    const checkInStr = req.nextUrl.searchParams.get("checkIn");
    const checkOutStr = req.nextUrl.searchParams.get("checkOut");
    let available: boolean | null = null;
    let nights: number | null = null;

    if (checkInStr && checkOutStr) {
      const checkIn = parseDateOnly(checkInStr);
      const checkOut = parseDateOnly(checkOutStr);
      const d = diffNights(checkIn, checkOut);
      if (d > 0) {
        nights = d;
        available = await isRoomAvailable(idKamar, checkIn, checkOut);
      }
    }

    return NextResponse.json({
      room: {
        idKamar: room.idKamar,
        namaKamar: room.namaKamar,
        tipe: room.tipe,
        kapasitas: room.kapasitas,
        harga: Number(room.harga),
        deskripsi: room.deskripsi,
        fasilitas: room.fasilitas.map((kf) => ({
          idFasilitas: kf.fasilitas.idFasilitas,
          namaFasilitas: kf.fasilitas.namaFasilitas,
          ikon: kf.fasilitas.ikon,
        })),
        foto: room.foto.map((f) => ({
          idFoto: f.idFoto,
          url: f.url,
          keterangan: f.keterangan,
        })),
      },
      available,
      nights,
    });
  } catch (error) {
    console.error("Room detail error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail kamar" },
      { status: 500 }
    );
  }
}
