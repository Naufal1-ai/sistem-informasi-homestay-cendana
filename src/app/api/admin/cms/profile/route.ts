import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCmsData, updateHomestayProfile } from "@/services/cms";

const profileSchema = z.object({
  nama: z.string().trim().min(2).max(100),
  alamat: z.string().trim().min(5),
  deskripsi: z.string().trim().min(10),
  noWhatsapp: z.string().trim().min(8).max(20),
  email: z.string().trim().email().max(100),
  mapsUrl: z.string().trim().max(500).optional().nullable(),
  namaBank: z.string().trim().max(100).optional().nullable(),
  noRekening: z.string().trim().max(100).optional().nullable(),
  atasNamaRekening: z.string().trim().max(150).optional().nullable(),
  jamCheckIn: z.string().trim().min(3).max(10),
  jamCheckOut: z.string().trim().min(3).max(10),
});

export async function GET() {
  try {
    const data = await getCmsData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("CMS get error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data CMS" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data profil tidak valid" },
        { status: 400 }
      );
    }

    const homestay = await updateHomestayProfile(parsed.data);
    return NextResponse.json({
      message: "Profil Homestay berhasil diperbarui",
      homestay,
    });
  } catch (error) {
    console.error("CMS update error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui profil Homestay" },
      { status: 500 }
    );
  }
}
