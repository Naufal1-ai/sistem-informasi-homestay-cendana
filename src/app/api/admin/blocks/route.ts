import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import {
  BlockConflictError,
  BlockValidationError,
  createRoomBlock,
  listRoomBlocks,
} from "@/services/block";

const createBlockSchema = z.object({
  idKamar: z.coerce.number().int().positive(),
  tanggalMulai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tanggalSelesai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  alasan: z.string().trim().min(3, "Alasan blokir minimal 3 karakter").max(255),
});

export async function GET() {
  try {
    const blocks = await listRoomBlocks();
    return NextResponse.json({ blocks });
  } catch (error) {
    console.error("List blocks error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar blokir tanggal" },
      { status: 500 }
    );
  }
}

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
    const parsed = createBlockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data blokir tidak valid" },
        { status: 400 }
      );
    }

    const block = await createRoomBlock({
      ...parsed.data,
      idAdmin: session.idAdmin,
    });

    return NextResponse.json(
      { message: "Tanggal kamar berhasil diblokir", block },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof BlockConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof BlockValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Create block error:", error);
    return NextResponse.json(
      { error: "Gagal memblokir tanggal kamar" },
      { status: 500 }
    );
  }
}
