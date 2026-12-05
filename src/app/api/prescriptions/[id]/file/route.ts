import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { readPrescriptionFile } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const prescription = await db.prescription.findUnique({ where: { id } });
  // Same 404 for missing and forbidden, so ids cannot be probed.
  if (!prescription || (prescription.userId !== user.id && user.role !== "ADMIN")) {
    return new Response("Not found", { status: 404 });
  }
  const bytes = await readPrescriptionFile(prescription.fileName);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": prescription.mimeType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
