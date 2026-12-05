import { db } from "@/lib/db";
import { readProductImage } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const product = await db.product.findFirst({ where: { imageFile: name }, select: { imageFile: true } });
  if (!product) return new Response("Not found", { status: 404 });
  const bytes = await readProductImage(name);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": name.endsWith(".png") ? "image/png" : "image/jpeg",
      // File names are random and never reused.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
