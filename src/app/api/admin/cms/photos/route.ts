import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { saveImageFile, UploadValidationError } from "@/lib/upload";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const target = String(formData.get("target") || "");
    const keteranganRaw = formData.get("keterangan");
    const keterangan =
      typeof keteranganRaw === "string" && keteranganRaw.trim()
        ? keteranganRaw.trim().slice(0, 255)
        : null;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas gambar wajib dipilih" },
        { status: 400 }
      );
    }

    if (
      target !== "homestay" &&
      target !== "destinasi" &&
      target !== "kamar" &&
      target !== "qris"
    ) {
      return NextResponse.json(
        { error: "Target foto tidak valid" },
        { status: 400 }
      );
    }

    if (target === "qris") {
      const homestay = await prisma.homestay.findFirst();
      if (!homestay) {
        return NextResponse.json(
          { error: "Profil homestay belum tersedia" },
          { status: 400 }
        );
      }
      const qrisUrl = await saveImageFile(file);
      await prisma.homestay.update({
        where: { idHomestay: homestay.idHomestay },
        data: { qrisUrl },
      });
      return NextResponse.json(
        { message: "Gambar QRIS statis berhasil diunggah", qrisUrl },
        { status: 201 }
      );
    }

    let idHomestay: number | null = null;
    let idDestinasi: number | null = null;
    let idKamar: number | null = null;

    if (target === "homestay") {
      const homestay = await prisma.homestay.findFirst();
      if (!homestay) {
        return NextResponse.json(
          { error: "Profil homestay belum tersedia" },
          { status: 400 }
        );
      }
      idHomestay = homestay.idHomestay;
    } else if (target === "destinasi") {
      const idNum = Number(formData.get("idDestinasi"));
      if (!Number.isInteger(idNum) || idNum <= 0) {
        return NextResponse.json(
          { error: "ID destinasi tidak valid" },
          { status: 400 }
        );
      }
      idDestinasi = idNum;
    } else {
      const idNum = Number(formData.get("idKamar"));
      if (!Number.isInteger(idNum) || idNum <= 0) {
        return NextResponse.json(
          { error: "ID kamar tidak valid" },
          { status: 400 }
        );
      }
      idKamar = idNum;
    }

    const url = await saveImageFile(file);
    const foto = await prisma.foto.create({
      data: {
        idHomestay,
        idDestinasi,
        idKamar,
        url,
        keterangan,
      },
    });

    return NextResponse.json(
      { message: "Foto berhasil diunggah", foto },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof UploadValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Upload CMS photo error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah foto" },
      { status: 500 }
    );
  }
}
