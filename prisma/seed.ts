import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin12345", 10);

  const admin = await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      namaLengkap: "Pemilik Homestay Cendana",
      username: "admin",
      passwordHash,
    },
  });

  let homestay = await prisma.homestay.findFirst();
  if (!homestay) {
    homestay = await prisma.homestay.create({
      data: {
        nama: "Homestay Cendana",
        alamat: "Kota Sawahlunto, Sumatera Barat",
        deskripsi:
          "Penginapan nyaman dan strategis di Kota Tambang Warisan Dunia UNESCO Sawahlunto dengan pilihan kamar AC dan Non-AC.",
        noWhatsapp: "6281234567890",
        email: "info@homestaycendana.id",
        jamCheckIn: "14:00",
        jamCheckOut: "12:00",
      },
    });
  }

  const fasilitasData = [
    { namaFasilitas: "AC", ikon: "snowflake" },
    { namaFasilitas: "WiFi Gratis", ikon: "wifi" },
    { namaFasilitas: "Kamar Mandi Dalam", ikon: "bath" },
    { namaFasilitas: "TV", ikon: "tv" },
    { namaFasilitas: "Parkir Luas", ikon: "car" },
  ];

  const existingFasilitas = await prisma.fasilitas.findMany();
  if (existingFasilitas.length === 0) {
    await prisma.fasilitas.createMany({ data: fasilitasData });
  }

  const existingKamar = await prisma.kamar.findMany();
  if (existingKamar.length === 0) {
    const allFasilitas = await prisma.fasilitas.findMany();
    const ac = allFasilitas.find((f) => f.namaFasilitas === "AC");
    const wifi = allFasilitas.find((f) => f.namaFasilitas === "WiFi Gratis");
    const km = allFasilitas.find((f) => f.namaFasilitas === "Kamar Mandi Dalam");

    await prisma.kamar.create({
      data: {
        idHomestay: homestay.idHomestay,
        namaKamar: "Kamar Cendana Deluxe 01",
        tipe: "AC",
        kapasitas: 2,
        harga: 250000,
        deskripsi: "Kamar nyaman ber-AC dengan tempat tidur Queen size dan kamar mandi dalam.",
        statusAktif: true,
        fasilitas: {
          create: [ac, wifi, km]
            .filter((f): f is NonNullable<typeof f> => Boolean(f))
            .map((f) => ({ idFasilitas: f.idFasilitas })),
        },
      },
    });

    await prisma.kamar.create({
      data: {
        idHomestay: homestay.idHomestay,
        namaKamar: "Kamar Cendana Standar 02",
        tipe: "Non-AC",
        kapasitas: 2,
        harga: 175000,
        deskripsi: "Kamar sejuk udara pegunungan Sawahlunto, kipas angin, WiFi, dan kamar mandi dalam.",
        statusAktif: true,
        fasilitas: {
          create: [wifi, km]
            .filter((f): f is NonNullable<typeof f> => Boolean(f))
            .map((f) => ({ idFasilitas: f.idFasilitas })),
        },
      },
    });
  }

  const existingDestinasi = await prisma.destinasiWisata.findMany();
  if (existingDestinasi.length === 0) {
    await prisma.destinasiWisata.createMany({
      data: [
        {
          idAdmin: admin.idAdmin,
          namaDestinasi: "Museum Tambang Batubara Ombilin",
          deskripsi: "Situs warisan dunia UNESCO dan sejarah tambang batubara tertua di Asia Tenggara.",
          lokasi: "Pusat Kota Sawahlunto",
          jarakDariHomestay: 1.2,
        },
        {
          idAdmin: admin.idAdmin,
          namaDestinasi: "Puncak Cemara Sawahlunto",
          deskripsi: "Panorama indah lembah Kota Sawahlunto dari ketinggian dengan udara sejuk.",
          lokasi: "Kubang Sirakuk, Sawahlunto",
          jarakDariHomestay: 2.8,
        },
      ],
    });
  }

  console.log("Seed Homestay Cendana selesai.");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
