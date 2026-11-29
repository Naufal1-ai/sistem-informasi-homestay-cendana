import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [homestay, destinasi, fasilitas] = await Promise.all([
      prisma.homestay.findFirst({
        include: {
          foto: { orderBy: { urutan: "asc" } },
        },
      }),
      prisma.destinasiWisata.findMany({
        include: {
          foto: { orderBy: { urutan: "asc" } },
        },
        orderBy: { jarakDariHomestay: "asc" },
      }),
      prisma.fasilitas.findMany({
        orderBy: { idFasilitas: "asc" },
      }),
    ]);

    return NextResponse.json({
      homestay,
      destinasi: destinasi.map((d) => ({
        ...d,
        jarakDariHomestay: Number(d.jarakDariHomestay),
      })),
      fasilitas,
    });
  } catch (error) {
    console.error("Error fetching homestay info:", error);
    return NextResponse.json(
      { error: "Gagal memuat informasi homestay" },
      { status: 500 }
    );
  }
}
