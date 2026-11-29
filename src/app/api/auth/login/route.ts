import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/session";
import {
  checkLoginRateLimit,
  recordLoginFailure,
  resetLoginRateLimit,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Username atau kata sandi salah" },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    const rateKey = `${getClientIp(req)}:${username.toLowerCase()}`;
    const rateCheck = checkLoginRateLimit(rateKey);

    if (!rateCheck.allowed) {
      const minutes = Math.ceil(rateCheck.retryAfterSeconds / 60);
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login gagal. Silakan coba lagi dalam ${minutes} menit.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const admin = await prisma.admin.findUnique({
      where: { username },
      select: {
        idAdmin: true,
        username: true,
        namaLengkap: true,
        passwordHash: true,
      },
    });

    const isPasswordValid = admin
      ? await verifyPassword(password, admin.passwordHash)
      : false;

    if (!admin || !isPasswordValid) {
      const failure = recordLoginFailure(rateKey);
      if (failure.locked) {
        return NextResponse.json(
          {
            error:
              "Terlalu banyak percobaan login gagal (5x). Akun diblokir sementara selama 5 menit.",
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: "Username atau kata sandi salah" },
        { status: 401 }
      );
    }

    resetLoginRateLimit(rateKey);

    const token = await createSessionToken({
      idAdmin: admin.idAdmin,
      username: admin.username,
      namaLengkap: admin.namaLengkap,
    });

    const response = NextResponse.json({
      message: "Login berhasil",
      admin: {
        idAdmin: admin.idAdmin,
        username: admin.username,
        namaLengkap: admin.namaLengkap,
      },
    });

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      getSessionCookieOptions(undefined, isHttps)
    );

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
