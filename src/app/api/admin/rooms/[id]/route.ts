import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { RoomActionError, updateAdminRoom } from "@/services/room";

const updateRoomSchema = z.object({
  namaKamar: z.string().trim().min(2).max(100).optional(),
  tipe: z.string().trim().min(2).max(50).optional(),
  kapasitas: z.coerce.number().int().min(1).max(20).optional(),
  harga: z.coerce.number().positive().optional(),
  deskripsi: z.string().trim().min(5).optional(),
  statusAktif: z.boolean().optional(),
  fasilitasIds: z.array(z.coerce.number().int().positive()).optional(),
});

export async function PATCH(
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

    const body = await req.json();
    const parsed = updateRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data pembaruan kamar tidak valid" },
        { status: 400 }
      );
    }

    const room = await updateAdminRoom(idKamar, parsed.data);
    return NextResponse.json({
      message: "Data kamar berhasil diperbarui",
      room,
    });
  } catch (error) {
    if (error instanceof RoomActionError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("Update room error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui kamar" },
      { status: 500 }
    );
  }
}
