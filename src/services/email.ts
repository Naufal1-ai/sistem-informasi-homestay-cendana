import net from "node:net";
import tls from "node:tls";
import { prisma } from "@/lib/prisma";

interface SendEmailParams {
  idReservasi?: number;
  penerima: string;
  jenis: string;
  subject: string;
  pesan: string;
  html?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildDefaultHtml(subject: string, pesan: string): string {
  const safeSubject = escapeHtml(subject);
  const safeBody = escapeHtml(pesan).replaceAll("\n", "<br />");
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3005";

  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8" /></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
  <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
    <div style="background:#0f766e; color:#ffffff; padding:18px 24px;">
      <div style="font-size:12px; letter-spacing:0.08em; text-transform:uppercase; opacity:0.9;">Homestay Cendana Sawahlunto</div>
      <div style="font-size:18px; font-weight:700; margin-top:4px;">${safeSubject}</div>
    </div>
    <div style="padding:24px; font-size:14px; line-height:1.6; color:#334155;">
      <p style="margin:0 0 16px 0;">${safeBody}</p>
      <a href="${appUrl}/lacak" style="display:inline-block; background:#0f766e; color:#ffffff; text-decoration:none; padding:10px 18px; border-radius:8px; font-weight:600; font-size:13px;">Lacak Status Reservasi</a>
    </div>
    <div style="padding:14px 24px; background:#f1f5f9; font-size:12px; color:#64748b;">
      Email ini dikirim otomatis oleh Sistem Informasi Homestay Cendana Kota Sawahlunto.
    </div>
  </div>
</body>
</html>`;
}

function readSmtpResponse(socket: net.Socket | tls.TLSSocket): Promise<string> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n").filter(Boolean);
      const last = lines[lines.length - 1];
      if (last && /^\d{3}\s/.test(last)) {
        cleanup();
        resolve(buffer);
      }
    };
    const onErr = (err: Error) => {
      cleanup();
      reject(err);
    };
    const onTimeout = () => {
      cleanup();
      reject(new Error("SMTP socket timeout"));
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onErr);
      socket.off("timeout", onTimeout);
    };
    socket.on("data", onData);
    socket.on("error", onErr);
    socket.on("timeout", onTimeout);
  });
}

async function sendSmtpCommand(
  socket: net.Socket | tls.TLSSocket,
  command: string,
  expectedPrefix: string
): Promise<string> {
  socket.write(`${command}\r\n`);
  const res = await readSmtpResponse(socket);
  if (!res.startsWith(expectedPrefix)) {
    throw new Error(`SMTP unexpected response for "${command.split(" ")[0]}": ${res.trim()}`);
  }
  return res;
}

async function sendViaSmtp(opts: {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  let socket: net.Socket | tls.TLSSocket = opts.secure
    ? tls.connect({ host: opts.host, port: opts.port, servername: opts.host })
    : net.createConnection({ host: opts.host, port: opts.port });

  socket.setTimeout(8000);

  try {
    const greeting = await readSmtpResponse(socket);
    if (!greeting.startsWith("220")) {
      throw new Error(`SMTP greeting failed: ${greeting.trim()}`);
    }

    await sendSmtpCommand(socket, "EHLO homestaycendana.local", "250");

    if (!opts.secure) {
      await sendSmtpCommand(socket, "STARTTLS", "220");
      socket = tls.connect({
        socket,
        servername: opts.host,
      });
      socket.setTimeout(8000);
      await sendSmtpCommand(socket, "EHLO homestaycendana.local", "250");
    }

    await sendSmtpCommand(socket, "AUTH LOGIN", "334");
    await sendSmtpCommand(
      socket,
      Buffer.from(opts.user).toString("base64"),
      "334"
    );
    await sendSmtpCommand(
      socket,
      Buffer.from(opts.pass).toString("base64"),
      "235"
    );

    const fromAddr = opts.from.match(/<([^>]+)>/)?.[1] ?? opts.from;
    await sendSmtpCommand(socket, `MAIL FROM:<${fromAddr}>`, "250");
    await sendSmtpCommand(socket, `RCPT TO:<${opts.to}>`, "250");
    await sendSmtpCommand(socket, "DATA", "354");

    const mime = [
      `From: ${opts.from}`,
      `To: ${opts.to}`,
      `Subject: =?UTF-8?B?${Buffer.from(opts.subject).toString("base64")}?=`,
      "MIME-Version: 1.0",
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(opts.html).toString("base64"),
      ".",
    ].join("\r\n");

    await sendSmtpCommand(socket, mime, "250");
    socket.write("QUIT\r\n");
  } finally {
    socket.destroy();
  }
}

/**
 * Asynchronous, non-blocking Email notification sender (NFR-18).
 * Never throws so database transactions are never rolled back on SMTP failure.
 */
export async function sendEmailNotification(
  params: SendEmailParams
): Promise<void> {
  const target = params.penerima.trim();
  if (!target || !target.includes("@")) return;

  let statusKirim = "SIMULATED";

  try {
    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT || "587");
    const secure = process.env.SMTP_SECURE === "true";
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS?.trim();
    const from =
      process.env.EMAIL_FROM?.trim() ||
      (user
        ? `Homestay Cendana <${user}>`
        : "Homestay Cendana <no-reply@homestaycendana.id>");

    const html = params.html ?? buildDefaultHtml(params.subject, params.pesan);

    if (host && user && pass) {
      await sendViaSmtp({
        host,
        port,
        secure,
        user,
        pass,
        from,
        to: target,
        subject: params.subject,
        html,
      });
      statusKirim = "SENT";
    }
  } catch (err) {
    console.warn("Email SMTP unreachable (non-blocking):", err);
    statusKirim = "FAILED";
  }

  try {
    await prisma.notifikasi.create({
      data: {
        idReservasi: params.idReservasi ?? null,
        channel: "EMAIL",
        penerima: target.slice(0, 120),
        jenis: params.jenis,
        pesan: `[${params.subject}] ${params.pesan}`,
        statusKirim,
      },
    });
  } catch (dbErr) {
    console.error("Failed to log email notification:", dbErr);
  }
}

export function triggerAsyncEmailNotification(params: SendEmailParams): void {
  void sendEmailNotification(params);
}

export async function getAdminNotificationEmail(): Promise<string> {
  const envEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (envEmail) return envEmail;

  const homestay = await prisma.homestay.findFirst({
    select: { email: true },
  });
  return homestay?.email ?? "naufal030406@gmail.com";
}
