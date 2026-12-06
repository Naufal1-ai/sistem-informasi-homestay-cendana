import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { ALLOWED_UPLOAD_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/lib/enums";

export class UploadValidationError extends Error {}

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "application/pdf": ".pdf",
};

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".pdf"]);

export function getUploadsDir(): string {
  return path.join(process.cwd(), "storage", "uploads");
}

export async function savePaymentProofFile(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new UploadValidationError("Berkas bukti transfer wajib diunggah");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError(
      "Ukuran berkas maksimal adalah 2 MB"
    );
  }

  const mime = file.type.toLowerCase();
  const origExt = path.extname(file.name).toLowerCase();

  const isAllowedMime = (
    ALLOWED_UPLOAD_MIME_TYPES as readonly string[]
  ).includes(mime);
  const isAllowedExt = ALLOWED_EXTENSIONS.has(origExt);

  if (!isAllowedMime || !isAllowedExt) {
    throw new UploadValidationError(
      "Format berkas tidak valid. Hanya diperbolehkan JPG, JPEG, PNG, atau PDF"
    );
  }

  const safeExt = EXTENSION_BY_MIME[mime] ?? ".bin";
  const randomName = `${crypto.randomUUID()}${safeExt}`;
  const uploadsDir = getUploadsDir();
  await fs.mkdir(uploadsDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  const targetPath = path.join(uploadsDir, randomName);
  await fs.writeFile(targetPath, buffer);

  return `/api/uploads/${randomName}`;
}

const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png"]);
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);

export async function saveImageFile(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new UploadValidationError("Berkas gambar wajib dipilih");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError("Ukuran gambar maksimal adalah 2 MB");
  }
  const mime = file.type.toLowerCase();
  const origExt = path.extname(file.name).toLowerCase();
  if (!IMAGE_MIME_TYPES.has(mime) || !IMAGE_EXTENSIONS.has(origExt)) {
    throw new UploadValidationError(
      "Format gambar tidak valid. Hanya diperbolehkan JPG, JPEG, atau PNG"
    );
  }
  const safeExt = EXTENSION_BY_MIME[mime] ?? ".jpg";
  const randomName = `${crypto.randomUUID()}${safeExt}`;
  const uploadsDir = getUploadsDir();
  await fs.mkdir(uploadsDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadsDir, randomName), buffer);
  return `/api/uploads/${randomName}`;
}
