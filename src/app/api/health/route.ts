import { db } from "@/lib/db";
import { isDemo } from "@/lib/demo/mode";

export const dynamic = "force-dynamic";

export async function GET() {
  if (isDemo) return Response.json({ status: "preview, no database" });
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "database unavailable" }, { status: 503 });
  }
}
