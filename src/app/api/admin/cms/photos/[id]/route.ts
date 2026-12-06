import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUploadsDir } from "@/lib/upload";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idFoto = Number(id);
    if (!Number.isInteger(idFoto) || idFoto <= 0) {
      return NextResponse.json(
        { error: "ID foto tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.foto.findUnique({ where: { idFoto } });
    if (!existing) {
      return NextResponse.json(
        { error: "Foto tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.foto.delete({ where: { idFoto } });

    if (existing.url.startsWith("/api/uploads/")) {
      const filePath = path.join(
        getUploadsDir(),
        path.basename(existing.url)
      );
      await fs.unlink(filePath).catch(() => {});
    }

    return NextResponse.json({ message: "Foto berhasil dihapus" });
  } catch (error) {
    console.error("Delete CMS photo error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus foto" },
      { status: 500 }
    );
  }
}
