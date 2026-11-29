import { NextRequest, NextResponse } from "next/server";
import { deleteDestination } from "@/services/cms";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idDestinasi = Number(id);
    if (!Number.isInteger(idDestinasi) || idDestinasi <= 0) {
      return NextResponse.json(
        { error: "ID destinasi tidak valid" },
        { status: 400 }
      );
    }

    await deleteDestination(idDestinasi);
    return NextResponse.json({ message: "Destinasi wisata berhasil dihapus" });
  } catch (error) {
    console.error("Delete destination error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus destinasi wisata" },
      { status: 500 }
    );
  }
}
