export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const SIGNATURES = [
  { mimeType: "image/jpeg", extension: "jpg", magic: [0xff, 0xd8, 0xff] },
  { mimeType: "image/png", extension: "png", magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mimeType: "application/pdf", extension: "pdf", magic: [0x25, 0x50, 0x44, 0x46, 0x2d] },
];

/** Checks the file's leading bytes. The browser-supplied MIME type is not trusted. */
export function detectFileType(bytes: Uint8Array) {
  return SIGNATURES.find(({ magic }) => magic.every((byte, i) => bytes[i] === byte)) ?? null;
}
