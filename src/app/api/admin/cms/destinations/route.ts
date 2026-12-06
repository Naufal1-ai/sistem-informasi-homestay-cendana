import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { createDestination } from "@/services/cms";

const destSchema = z.object({
  namaDestinasi: z.string().trim().min(2).max(150),
  deskripsi: z.string().trim().min(5),
  lokasi: z.string().trim().min(3).max(255),
  mapsUrl: z.string().trim().max(500).optional().nullable(),
  jarakDariHomestay: z.coerce.number().min(0).max(500),
});

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = await verifySessionToken(
      cookieStore.get(SESSION_COOKIE_NAME)?.value
    );
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = destSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data destinasi tidak valid" },
        { status: 400 }
      );
    }

    const destination = await createDestination({
      ...parsed.data,
      idAdmin: session.idAdmin,
    });

    return NextResponse.json(
      { message: "Destinasi wisata berhasil ditambahkan", destination },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create destination error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan destinasi wisata" },
      { status: 500 }
    );
  }
}
