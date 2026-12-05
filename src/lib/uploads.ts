import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { detectFileType, MAX_UPLOAD_BYTES } from "./file-type";

export class UploadError extends Error {}

// Outside public/ on purpose: files are only served through an authorized route.
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function savePrescriptionFile(file: File) {
  if (file.size === 0) throw new Error("Choose a file to upload.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File must be 5 MB or smaller.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = detectFileType(bytes);
  if (!type) throw new Error("Upload a JPG, PNG or PDF file.");
  const fileName = `${randomUUID()}.${type.extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, fileName), bytes);
  return { fileName, mimeType: type.mimeType };
}

export const readPrescriptionFile = (fileName: string) =>
  readFile(path.join(UPLOAD_DIR, path.basename(fileName)));

const PRODUCT_DIR = path.join(UPLOAD_DIR, "products");

export async function saveProductImage(file: File) {
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("Image must be 5 MB or smaller.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = detectFileType(bytes);
  if (!type?.mimeType.startsWith("image/")) throw new UploadError("Product photo must be a JPG or PNG.");
  const fileName = `${randomUUID()}.${type.extension}`;
  await mkdir(PRODUCT_DIR, { recursive: true });
  await writeFile(path.join(PRODUCT_DIR, fileName), bytes);
  return fileName;
}

export const readProductImage = (fileName: string) => readFile(path.join(PRODUCT_DIR, path.basename(fileName)));
