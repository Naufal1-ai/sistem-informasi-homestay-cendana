import { prisma } from "@/lib/prisma";
import { normalizeWhatsappNumber } from "@/lib/enums";

export async function getCmsData() {
  const [homestay, destinasi] = await Promise.all([
    prisma.homestay.findFirst({
      include: {
        foto: { orderBy: [{ urutan: "asc" }, { idFoto: "asc" }] },
      },
    }),
    prisma.destinasiWisata.findMany({
      orderBy: { jarakDariHomestay: "asc" },
      include: {
        foto: { orderBy: [{ urutan: "asc" }, { idFoto: "asc" }] },
      },
    }),
  ]);

  return {
    homestay,
    destinasi: destinasi.map((d) => ({
      idDestinasi: d.idDestinasi,
      namaDestinasi: d.namaDestinasi,
      deskripsi: d.deskripsi,
      lokasi: d.lokasi,
      mapsUrl: d.mapsUrl,
      jarakDariHomestay: Number(d.jarakDariHomestay),
      foto: d.foto,
    })),
  };
}

export async function updateHomestayProfile(input: {
  nama: string;
  alamat: string;
  deskripsi: string;
  noWhatsapp: string;
  email: string;
  mapsUrl?: string | null;
  namaBank?: string | null;
  noRekening?: string | null;
  atasNamaRekening?: string | null;
  jamCheckIn: string;
  jamCheckOut: string;
}) {
  const existing = await prisma.homestay.findFirst();
  const normalizedWa = normalizeWhatsappNumber(input.noWhatsapp);
  const cleanMapsUrl = input.mapsUrl?.trim() ? input.mapsUrl.trim() : null;
  const cleanBank = input.namaBank?.trim() ? input.namaBank.trim() : null;
  const cleanRek = input.noRekening?.trim() ? input.noRekening.trim() : null;
  const cleanAtasNama = input.atasNamaRekening?.trim()
    ? input.atasNamaRekening.trim()
    : null;

  if (!existing) {
    return prisma.homestay.create({
      data: {
        nama: input.nama.trim(),
        alamat: input.alamat.trim(),
        deskripsi: input.deskripsi.trim(),
        noWhatsapp: normalizedWa,
        email: input.email.trim(),
        mapsUrl: cleanMapsUrl,
        namaBank: cleanBank,
        noRekening: cleanRek,
        atasNamaRekening: cleanAtasNama,
        jamCheckIn: input.jamCheckIn.trim(),
        jamCheckOut: input.jamCheckOut.trim(),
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
      mapsUrl: cleanMapsUrl,
      namaBank: cleanBank,
      noRekening: cleanRek,
      atasNamaRekening: cleanAtasNama,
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
  mapsUrl?: string | null;
  jarakDariHomestay: number;
}) {
  return prisma.destinasiWisata.create({
    data: {
      idAdmin: input.idAdmin,
      namaDestinasi: input.namaDestinasi.trim(),
      deskripsi: input.deskripsi.trim(),
      lokasi: input.lokasi.trim(),
      mapsUrl: input.mapsUrl?.trim() ? input.mapsUrl.trim() : null,
      jarakDariHomestay: input.jarakDariHomestay,
    },
  });
}

export async function deleteDestination(idDestinasi: number) {
  await prisma.foto.deleteMany({ where: { idDestinasi } });
  return prisma.destinasiWisata.delete({
    where: { idDestinasi },
  });
}
