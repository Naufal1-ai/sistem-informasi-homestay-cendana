import net from "node:net";
import tls from "node:tls";
import { prisma } from "@/lib/prisma";

interface EmailDetailRow {
  label: string;
  value: string;
}

interface SendEmailParams {
  idReservasi?: number;
  penerima: string;
  jenis: string;
  subject: string;
  pesan: string;
  greeting?: string;
  badgeText?: string;
  badgeTone?: "success" | "warning" | "danger" | "info";
  details?: EmailDetailRow[];
  html?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const BADGE_STYLES: Record<
  NonNullable<SendEmailParams["badgeTone"]>,
  { bg: string; border: string; color: string; icon: string }
> = {
  success: { bg: "#ecfdf5", border: "#6ee7b7", color: "#065f46", icon: "✓" },
  warning: { bg: "#fffbeb", border: "#fcd34d", color: "#92400e", icon: "⏳" },
  danger: { bg: "#fef2f2", border: "#fca5a5", color: "#991b1b", icon: "✕" },
  info: { bg: "#f0f9ff", border: "#7dd3fc", color: "#075985", icon: "ℹ" },
};

function inferBadge(jenis: string): {
  text: string;
  tone: NonNullable<SendEmailParams["badgeTone"]>;
} {
  if (jenis.includes("APPROVED")) {
    return { text: "Pembayaran DP Dikonfirmasi!", tone: "success" };
  }
  if (jenis.includes("REJECTED") || jenis.includes("CANCEL")) {
    return { text: "Pemberitahuan Pembatalan / Penolakan", tone: "danger" };
  }
  if (jenis.includes("UPLOADED")) {
    return { text: "Bukti Transfer Diterima", tone: "info" };
  }
  return { text: "Reservasi Berhasil Dibuat", tone: "warning" };
}

function buildDefaultHtml(params: SendEmailParams): string {
  const safeSubject = escapeHtml(params.subject);
  const safeBody = escapeHtml(params.pesan).replaceAll("\n", "<br />");
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3005";
  const inferred = inferBadge(params.jenis);
  const tone = params.badgeTone ?? inferred.tone;
  const badgeText = escapeHtml(params.badgeText ?? inferred.text);
  const style = BADGE_STYLES[tone];
  const greeting = escapeHtml(params.greeting ?? "Terima kasih.");
  const timestamp = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

  const detailsHtml =
    params.details && params.details.length > 0
      ? `<table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:13px;">
          ${params.details
            .map(
              (row) => `<tr>
                <td style="padding:8px 0; border-bottom:1px solid #e2e8f0; color:#64748b;">${escapeHtml(row.label)}</td>
                <td style="padding:8px 0; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:600; color:#0f172a;">${escapeHtml(row.value)}</td>
              </tr>`
            )
            .join("")}
        </table>`
      : "";

  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8" /></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
  <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; overflow:hidden; box-shadow:0 2px 8px rgba(15,23,42,0.04);">
    <div style="padding:20px 24px 0 24px;">
      <div style="font-size:13px; font-weight:700; color:#0f766e; letter-spacing:0.03em;">Homestay Cendana Sawahlunto</div>
      <div style="margin-top:14px; background:${style.bg}; border:1px solid ${style.border}; color:${style.color}; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:600;">
        ${style.icon}&nbsp; ${badgeText}
      </div>
    </div>
    <div style="padding:20px 24px 24px 24px; font-size:14px; line-height:1.6; color:#334155;">
      <h2 style="margin:0 0 8px 0; font-size:20px; color:#0f172a;">${greeting}</h2>
      <div style="font-size:12px; font-weight:600; color:#64748b; margin-bottom:12px;">${safeSubject}</div>
      <p style="margin:0 0 16px 0;">${safeBody}</p>
      ${detailsHtml}
      <div style="border-top:1px solid #e2e8f0; padding-top:12px; margin-top:12px; font-size:12px; color:#64748b; display:flex; justify-content:space-between;">
        <span>Waktu notifikasi: ${timestamp} WIB</span>
      </div>
      <div style="margin-top:18px;">
        <a href="${appUrl}/lacak" style="display:inline-block; background:#0f766e; color:#ffffff; text-decoration:none; padding:10px 18px; border-radius:8px; font-weight:600; font-size:13px;">Lacak Status Reservasi</a>
      </div>
    </div>
    <div style="padding:14px 24px; background:#f1f5f9; font-size:12px; color:#64748b;">
      Ada pertanyaan? Hubungi admin melalui halaman pelacakan atau WhatsApp resmi Homestay Cendana.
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

    const html = params.html ?? buildDefaultHtml(params);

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
