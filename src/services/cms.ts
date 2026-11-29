import { prisma } from "@/lib/prisma";
import { normalizeWhatsappNumber } from "@/lib/enums";

export async function getCmsData() {
  const [homestay, destinasi] = await Promise.all([
    prisma.homestay.findFirst(),
    prisma.destinasiWisata.findMany({
      orderBy: { jarakDariHomestay: "asc" },
    }),
  ]);

  return {
    homestay,
    destinasi: destinasi.map((d) => ({
      idDestinasi: d.idDestinasi,
      namaDestinasi: d.namaDestinasi,
      deskripsi: d.deskripsi,
      lokasi: d.lokasi,
      jarakDariHomestay: Number(d.jarakDariHomestay),
    })),
  };
}

export async function updateHomestayProfile(input: {
  nama: string;
  alamat: string;
  deskripsi: string;
  noWhatsapp: string;
  email: string;
  jamCheckIn: string;
  jamCheckOut: string;
}) {
  const existing = await prisma.homestay.findFirst();
  const normalizedWa = normalizeWhatsappNumber(input.noWhatsapp);

  if (!existing) {
    return prisma.homestay.create({
      data: {
        ...input,
        noWhatsapp: normalizedWa,
      },
    });
  }

  return prisma.homestay.update({
    where: { idHomestay: existing.idHomestay },
    data: {
      nama: input.nama.trim(),
      alamat: input.alamat.trim(),
      deskripsi: input.deskripsi.trim(),
      noWhatsapp: normalizedWa,
      email: input.email.trim(),
      jamCheckIn: input.jamCheckIn.trim(),
      jamCheckOut: input.jamCheckOut.trim(),
    },
  });
}

export async function createDestination(input: {
  idAdmin: number;
  namaDestinasi: string;
  deskripsi: string;
  lokasi: string;
  jarakDariHomestay: number;
}) {
  return prisma.destinasiWisata.create({
    data: {
      idAdmin: input.idAdmin,
      namaDestinasi: input.namaDestinasi.trim(),
      deskripsi: input.deskripsi.trim(),
      lokasi: input.lokasi.trim(),
      jarakDariHomestay: input.jarakDariHomestay,
    },
  });
}

export async function deleteDestination(idDestinasi: number) {
  return prisma.destinasiWisata.delete({
    where: { idDestinasi },
  });
}
