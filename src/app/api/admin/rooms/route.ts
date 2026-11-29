import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminRoom,
  listAdminRooms,
  RoomActionError,
} from "@/services/room";

const createRoomSchema = z.object({
  namaKamar: z.string().trim().min(2).max(100),
  tipe: z.string().trim().min(2).max(50),
  kapasitas: z.coerce.number().int().min(1).max(20),
  harga: z.coerce.number().positive(),
  deskripsi: z.string().trim().min(5),
  fasilitasIds: z.array(z.coerce.number().int().positive()).optional(),
});

export async function GET() {
  try {
    const data = await listAdminRooms();
    return NextResponse.json(data);
  } catch (error) {
    console.error("List admin rooms error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar kamar" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kamar tidak valid" },
        { status: 400 }
      );
    }

    const room = await createAdminRoom(parsed.data);
    return NextResponse.json(
      { message: "Kamar berhasil ditambahkan", room },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof RoomActionError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Create admin room error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan kamar" },
      { status: 500 }
    );
  }
}
