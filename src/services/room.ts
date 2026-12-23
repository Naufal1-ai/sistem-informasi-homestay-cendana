import { prisma } from "@/lib/prisma";

export class RoomActionError extends Error {}

export async function listAdminRooms() {
  const [rooms, allFacilities] = await Promise.all([
    prisma.kamar.findMany({
      include: {
        fasilitas: { include: { fasilitas: true } },
        foto: { orderBy: [{ urutan: "asc" }, { idFoto: "asc" }] },
        _count: { select: { reservasi: true } },
      },
      orderBy: { idKamar: "asc" },
    }),
    prisma.fasilitas.findMany({ orderBy: { idFasilitas: "asc" } }),
  ]);

  return {
    rooms: rooms.map((r) => ({
      idKamar: r.idKamar,
      namaKamar: r.namaKamar,
      tipe: r.tipe,
      kapasitas: r.kapasitas,
      harga: Number(r.harga),
      deskripsi: r.deskripsi,
      statusAktif: r.statusAktif,
      totalReservasi: r._count.reservasi,
      fasilitasIds: r.fasilitas.map((f) => f.idFasilitas),
      fasilitasNames: r.fasilitas.map((f) => f.fasilitas.namaFasilitas),
      foto: r.foto.map((f) => ({
        idFoto: f.idFoto,
        url: f.url,
        keterangan: f.keterangan,
      })),
    })),
    facilities: allFacilities,
  };
}

export async function createAdminRoom(input: {
  namaKamar: string;
  tipe: string;
  kapasitas: number;
  harga: number;
  deskripsi: string;
  fasilitasIds?: number[];
}) {
  const homestay = await prisma.homestay.findFirst();
  if (!homestay) {
    throw new RoomActionError("Data profil homestay belum tersedia");
  }

  return prisma.kamar.create({
    data: {
      idHomestay: homestay.idHomestay,
      namaKamar: input.namaKamar.trim(),
      tipe: input.tipe.trim(),
      kapasitas: input.kapasitas,
      harga: input.harga,
      deskripsi: input.deskripsi.trim(),
      statusAktif: true,
      ...(input.fasilitasIds && input.fasilitasIds.length > 0
        ? {
            fasilitas: {
              create: input.fasilitasIds.map((idFasilitas) => ({
                idFasilitas,
              })),
            },
          }
        : {}),
    },
  });
}

export async function updateAdminRoom(
  idKamar: number,
  input: {
    namaKamar?: string;
    tipe?: string;
    kapasitas?: number;
    harga?: number;
    deskripsi?: string;
    statusAktif?: boolean;
    fasilitasIds?: number[];
  }
) {
  const existing = await prisma.kamar.findUnique({ where: { idKamar } });
  if (!existing) {
    throw new RoomActionError("Kamar tidak ditemukan");
  }

  return prisma.$transaction(async (tx) => {
    if (input.fasilitasIds !== undefined) {
      await tx.kamarFasilitas.deleteMany({ where: { idKamar } });
      if (input.fasilitasIds.length > 0) {
        await tx.kamarFasilitas.createMany({
          data: input.fasilitasIds.map((idFasilitas) => ({
            idKamar,
            idFasilitas,
          })),
        });
      }
    }

    return tx.kamar.update({
      where: { idKamar },
      data: {
        ...(input.namaKamar !== undefined
          ? { namaKamar: input.namaKamar.trim() }
          : {}),
        ...(input.tipe !== undefined ? { tipe: input.tipe.trim() } : {}),
        ...(input.kapasitas !== undefined ? { kapasitas: input.kapasitas } : {}),
        ...(input.harga !== undefined ? { harga: input.harga } : {}),
        ...(input.deskripsi !== undefined
          ? { deskripsi: input.deskripsi.trim() }
          : {}),
        ...(input.statusAktif !== undefined
          ? { statusAktif: input.statusAktif }
          : {}),
      },
    });
  });
}
