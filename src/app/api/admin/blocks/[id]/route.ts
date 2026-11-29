import { NextRequest, NextResponse } from "next/server";
import { deleteRoomBlock } from "@/services/block";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idBlokir = Number(id);
    if (!Number.isInteger(idBlokir) || idBlokir <= 0) {
      return NextResponse.json(
        { error: "ID blokir tidak valid" },
        { status: 400 }
      );
    }

    await deleteRoomBlock(idBlokir);
    return NextResponse.json({ message: "Blokir tanggal berhasil dihapus" });
  } catch (error) {
    console.error("Delete block error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus blokir tanggal" },
      { status: 500 }
    );
  }
}
